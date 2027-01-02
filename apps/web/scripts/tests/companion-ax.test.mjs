import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

import {
  ARCANEA_TEN_GATES,
  renderArcaneaLlmsTxt,
} from "../../lib/agent-companion/llms-manifest.ts";
import {
  buildDeterministicAguiEvents,
  computeArgsHash,
  computeEnvelopeHash,
  evaluateLiveExecutionGate,
  formatSseEvent,
  parseAguiRequestBody,
} from "../../lib/agent-companion/agui-runtime.ts";
import { validateLearningFeedback } from "../../lib/agent-companion/learning-feedback.ts";
import {
  COMPANION_FAQ_ITEMS,
  SUPPORTED_MCP_PROTOCOL_VERSIONS,
  buildCompanionJsonLd,
  getHarnessSnippets,
} from "../../lib/agent-companion/companion-data.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = resolve(__dirname, "../..");

test("llms.txt is enriched beyond 2.5 KB and stays 100% canon-accurate", () => {
  const txt = renderArcaneaLlmsTxt("https://www.arcanea.ai");
  assert.ok(
    Buffer.byteLength(txt, "utf8") > 4500,
    "llms.txt must materially exceed the old 2.5 KB stub",
  );

  // All Ten Gates, Guardians, and bonded Godbeasts from CANON_LOCKED.md
  assert.equal(ARCANEA_TEN_GATES.length, 10);
  for (const gate of ARCANEA_TEN_GATES) {
    assert.ok(txt.includes(gate.gate), `missing gate ${gate.gate}`);
    assert.ok(txt.includes(gate.guardian), `missing guardian ${gate.guardian}`);
    assert.ok(txt.includes(gate.godbeast), `missing godbeast ${gate.godbeast}`);
  }

  // Primordial Duality, Houses, Ranks, and Discovery links
  assert.ok(txt.includes("Lumina"));
  assert.ok(txt.includes("Nero is not evil"));
  assert.ok(txt.includes("Malachar"));
  assert.ok(txt.includes("House Synthesis"));
  assert.ok(txt.includes("Luminor (9-10 Gates open — rank, not an entity type)"));
  assert.ok(txt.includes("https://www.arcanea.ai/companion"));
  assert.ok(txt.includes("https://www.arcanea.ai/.well-known/mcp/server-card.json"));
  assert.ok(txt.includes("https://www.arcanea.ai/api/mcp"));
  assert.ok(txt.includes("https://www.arcanea.ai/academy"));
  assert.ok(txt.includes("https://www.arcanea.ai/library"));
  assert.ok(txt.includes("https://www.arcanea.ai/studio"));

  // Never leak Hz numbers in user-facing llms.txt or obsolete banned phrases
  assert.ok(!/\b(?:174|285|396|417|528|639|741|852|963|1111)\s*Hz\b/i.test(txt));
  assert.ok(!txt.includes("226 models"));
  assert.ok(!txt.includes("REPLACE_"));
});

test("server-card.json conforms to SEP-2127, aligns all 4 MCP protocol versions, and lists only live endpoints/tools", () => {
  const cardPath = resolve(
    WEB_ROOT,
    "public/.well-known/mcp/server-card.json",
  );
  const raw = readFileSync(cardPath, "utf8");
  assert.ok(!raw.includes("REPLACE_"));
  const card = JSON.parse(raw);

  assert.equal(
    card.$schema,
    "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
  );
  assert.match(card.name, /^[a-zA-Z0-9.-]+\/[a-zA-Z0-9._-]+$/);
  assert.equal(card.version, "0.1.0");
  assert.ok(card.title.length > 0 && card.title.length <= 100);
  assert.ok(card.description.length > 0 && card.description.length <= 100);
  assert.equal(card.websiteUrl, "https://www.arcanea.ai");

  // No legacy top-level tools/capabilities or planned world_write
  assert.equal("tools" in card, false);
  assert.equal("capabilities" in card, false);
  assert.ok(!raw.includes("world_write"));
  assert.ok(!raw.includes("world_read"));

  assert.ok(Array.isArray(card.remotes) && card.remotes.length === 2);
  const expectedVersions = [
    "2026-07-28",
    "2025-11-25",
    "2025-06-18",
    "2025-03-26",
  ];
  for (const remote of card.remotes) {
    assert.equal(remote.type, "streamable-http");
    assert.deepEqual(remote.supportedProtocolVersions, expectedVersions);
  }
  assert.equal(card.remotes[0].url, "https://www.arcanea.ai/api/mcp");
  assert.equal(card.remotes[0].authentication.required, true);
  assert.equal(
    card.remotes[1].url,
    "https://arcanea-reader.frankxai.workers.dev/mcp",
  );
  assert.equal(card.remotes[1].authentication.required, false);
  assert.deepEqual(card._meta["ai.arcanea/liveEndpoints"].hostedWorldContext.tools, [
    "arcanea_get_world_context",
  ]);
});

test("AG-UI live gate fails closed unless BOTH provider credential and spend guard hook are present", async () => {
  // Default request stays sample
  const defaultGate = await evaluateLiveExecutionGate({
    env: {},
    requestLive: false,
    workflowId: "canon-check",
    threadId: "thread_1",
  });
  assert.equal(defaultGate.liveAllowed, false);
  assert.equal(defaultGate.mode, "sample");

  // Requesting live with no env vars fails closed
  const noEnvGate = await evaluateLiveExecutionGate({
    env: {},
    requestLive: true,
    workflowId: "canon-check",
    threadId: "thread_1",
  });
  assert.equal(noEnvGate.liveAllowed, false);
  assert.equal(noEnvGate.mode, "sample");

  // Provider env var WITHOUT spending guard fails closed
  const fakeProviderValue = ["provider", "placeholder", "token"].join("_");
  const missingGuard = await evaluateLiveExecutionGate({
    env: {
      ARCANEA_COMPANION_LIVE_ENABLED: "true",
      ARCANEA_COMPANION_PROVIDER_KEY: fakeProviderValue,
    },
    requestLive: true,
    workflowId: "canon-check",
    threadId: "thread_1",
  });
  assert.equal(missingGuard.liveAllowed, false);
  assert.equal(missingGuard.reason, "missing-spending-guard-hook-fail-closed");

  // Spending guard WITHOUT provider env var fails closed
  const missingKey = await evaluateLiveExecutionGate({
    env: { ARCANEA_COMPANION_LIVE_ENABLED: "true" },
    requestLive: true,
    workflowId: "canon-check",
    threadId: "thread_1",
    spendGuardHook: {
      async check() {
        return { allowed: true, reason: "ok" };
      },
    },
  });
  assert.equal(missingKey.liveAllowed, false);
  assert.equal(
    missingKey.reason,
    "missing-server-provider-credential-fail-closed",
  );

  // Denied spend guard fails closed
  const deniedGuard = await evaluateLiveExecutionGate({
    env: {
      ARCANEA_COMPANION_LIVE_ENABLED: "true",
      ARCANEA_COMPANION_PROVIDER_KEY: fakeProviderValue,
    },
    requestLive: true,
    workflowId: "canon-check",
    threadId: "thread_1",
    spendGuardHook: {
      async check() {
        return { allowed: false, reason: "daily-cap-reached" };
      },
    },
  });
  assert.equal(deniedGuard.liveAllowed, false);
  assert.equal(deniedGuard.reason, "spending-guard-denied:daily-cap-reached");
});

test("AG-UI deterministic stream emits valid SSE and 7-field atomic single-use HITL approval binding", () => {
  const parsed = parseAguiRequestBody({
    workflowId: "world-publish-gate",
    requestLive: true,
  });
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  const events = buildDeterministicAguiEvents({
    input: parsed.data,
    gate: {
      liveAllowed: false,
      mode: "sample",
      reason: "live-flag-disabled-fail-closed",
    },
    now: new Date("2027-01-02T08:00:00.000Z"),
  });

  assert.equal(events[0].type, "RUN_STARTED");
  assert.equal(events[1].type, "CUSTOM");
  assert.equal(events[1].name, "starlight.model");
  assert.equal(events[1].value.mode, "sample");

  const receiptEvent = events.find(
    (e) => e.type === "CUSTOM" && e.name === "starlight.receipt",
  );
  assert.ok(receiptEvent);
  assert.equal(receiptEvent.value.persisted, false);
  assert.ok(String(receiptEvent.value.receiptId).startsWith("sample_"));

  const finished = events[events.length - 1];
  assert.equal(finished.type, "RUN_FINISHED");
  assert.equal(finished.outcome.type, "interrupt");
  const binding = finished.outcome.interrupts[0];
  assert.equal(binding.singleUse, true);
  assert.equal(binding.actionIndex, 1);
  assert.equal(binding.toolName, "notify_world_collaborator");
  assert.ok(binding.runId.startsWith("sample_run_"));
  assert.ok(binding.toolCallId.startsWith("sample_call_share_"));
  assert.equal(binding.argsHash, computeArgsHash(binding.args));
  assert.ok(typeof binding.envelopeHash === "string" && binding.envelopeHash.length === 64);
  assert.ok(binding.decidedBy.length > 0);

  // Envelope hash mutates when any argument changes
  const alteredHash = computeEnvelopeHash([
    { toolName: "arcanea_export_world_markdown", argsHash: "a".repeat(64) },
    { toolName: "notify_world_collaborator", argsHash: "b".repeat(64) },
  ]);
  assert.notEqual(alteredHash, binding.envelopeHash);

  // SSE framing check
  const sse = formatSseEvent(events[0]);
  assert.ok(sse.startsWith("event: RUN_STARTED\ndata: "));
  assert.ok(sse.endsWith("\n\n"));
});

test("learning-feedback rejects synthetic credential-like strings without echoing them and returns persisted: false on clean input", () => {
  // Dynamically assembled synthetic tokens — zero literal secret strings in source
  const syntheticApiKey = ["sk", "test", "0123456789abcdef01234567"].join("-");
  const syntheticGithub = ["ghp", "abcdefghijklmnopqrstuvwxyz0123456789"].join(
    "_",
  );
  const syntheticBearer = [
    "Bearer",
    ["tok", "synthetic", "payload", "9876543210abcdef"].join("_"),
  ].join(" ");

  for (const leak of [syntheticApiKey, syntheticGithub, syntheticBearer]) {
    const rejected = validateLearningFeedback({
      workflowId: "canon-check",
      runId: "sample_run_123456",
      rating: "missed",
      scope: "run",
      reasons: ["canon-mismatch"],
      styleTarget: "canon",
      correction: `Do not leak ${leak} here`,
    });
    assert.equal(rejected.ok, false);
    assert.equal(rejected.persisted, false);
    assert.equal(rejected.status, 422);
    assert.equal(rejected.code, "SECRET_LIKE_INPUT_REJECTED");
    assert.ok(!JSON.stringify(rejected).includes(leak));
  }

  // Also ensure AG-UI prompt parser rejects credential-like text
  const rejectedPrompt = parseAguiRequestBody({
    workflowId: "canon-check",
    prompt: `Use key ${syntheticApiKey}`,
  });
  assert.equal(rejectedPrompt.ok, false);
  if (!rejectedPrompt.ok) {
    assert.equal(rejectedPrompt.status, 422);
    assert.equal(rejectedPrompt.code, "SECRET_LIKE_INPUT_REJECTED");
  }

  // Clean feedback returns 200 shape with persisted: false
  const accepted = validateLearningFeedback(
    {
      workflowId: "canon-check",
      runId: "sample_run_123456",
      rating: "worked",
      scope: "run",
      reasons: ["canon-mismatch"],
      styleTarget: "canon",
      correction: "Keep Luminor described as a 9-10 Gate rank, not a species.",
    },
    new Date("2027-01-02T08:00:00.000Z"),
  );
  assert.equal(accepted.ok, true);
  if (!accepted.ok) return;
  assert.equal(accepted.persisted, false);
  assert.equal(accepted.storageState, "preview-only");
  assert.ok(accepted.feedbackId.startsWith("preview_"));
});

test("companion JSON-LD includes SoftwareApplication + FAQPage matching visible FAQ and all 7 MCP harnesses", () => {
  const jsonLd = buildCompanionJsonLd();
  assert.equal(jsonLd["@context"], "https://schema.org");
  assert.equal(jsonLd["@graph"].length, 2);

  const appNode = jsonLd["@graph"][0];
  const faqNode = jsonLd["@graph"][1];
  assert.equal(appNode["@type"], "SoftwareApplication");
  assert.equal(appNode.url, "https://www.arcanea.ai/companion");
  assert.equal("offers" in appNode, false);

  assert.equal(faqNode["@type"], "FAQPage");
  assert.equal(faqNode.mainEntity.length, COMPANION_FAQ_ITEMS.length);
  for (let i = 0; i < COMPANION_FAQ_ITEMS.length; i += 1) {
    assert.equal(faqNode.mainEntity[i].name, COMPANION_FAQ_ITEMS[i].question);
    assert.equal(
      faqNode.mainEntity[i].acceptedAnswer.text,
      COMPANION_FAQ_ITEMS[i].answer,
    );
  }

  assert.deepEqual(SUPPORTED_MCP_PROTOCOL_VERSIONS, [
    "2026-07-28",
    "2025-11-25",
    "2025-06-18",
    "2025-03-26",
  ]);

  for (const mode of ["public-reader", "hosted-gateway"]) {
    const snippets = getHarnessSnippets(mode);
    assert.deepEqual(
      snippets.map((s) => s.id),
      [
        "claude-code",
        "codex",
        "opencode",
        "hermes",
        "cursor",
        "grok",
        "antigravity",
      ],
    );
  }
});

test("HTTP route handlers enforce fail-closed AG-UI SSE and learning-feedback 422/persisted:false", async () => {
  const aguiRoute = await import("../../app/api/agent/agui/route.ts");
  const feedbackRoute = await import(
    "../../app/api/agent/learning-feedback/route.ts"
  );

  // GET on both routes returns 405 with Allow: POST
  const aguiGet = aguiRoute.GET();
  assert.equal(aguiGet.status, 405);
  assert.equal(aguiGet.headers.get("allow"), "POST");

  const feedbackGet = feedbackRoute.GET();
  assert.equal(feedbackGet.status, 405);
  assert.equal(feedbackGet.headers.get("allow"), "POST");

  // POST /api/agent/agui stays sample fail-closed even with requestLive: true
  const aguiReq = new Request("https://www.arcanea.ai/api/agent/agui", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      workflowId: "world-publish-gate",
      requestLive: true,
    }),
  });
  const aguiRes = await aguiRoute.POST(aguiReq);
  assert.equal(aguiRes.status, 200);
  assert.equal(
    aguiRes.headers.get("content-type"),
    "text/event-stream; charset=utf-8",
  );
  assert.equal(aguiRes.headers.get("x-arcanea-execution-mode"), "sample");
  const sseBody = await aguiRes.text();
  assert.ok(sseBody.includes("event: RUN_STARTED"));
  assert.ok(sseBody.includes("starlight.model"));
  assert.ok(sseBody.includes("event: RUN_FINISHED"));
  assert.ok(sseBody.includes('"persisted":false'));

  // POST /api/agent/learning-feedback rejects dynamically assembled secret
  const syntheticSecret = ["sk", "proj", "abcdef1234567890abcdef12"].join("-");
  const badFeedbackReq = new Request(
    "https://www.arcanea.ai/api/agent/learning-feedback",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        workflowId: "canon-check",
        runId: "sample_run_999",
        rating: "missed",
        scope: "run",
        correction: `Leaked ${syntheticSecret}`,
      }),
    },
  );
  const badFeedbackRes = await feedbackRoute.POST(badFeedbackReq);
  assert.equal(badFeedbackRes.status, 422);
  const badJson = await badFeedbackRes.json();
  assert.equal(badJson.ok, false);
  assert.equal(badJson.persisted, false);
  assert.equal(badJson.code, "SECRET_LIKE_INPUT_REJECTED");
  assert.ok(!JSON.stringify(badJson).includes(syntheticSecret));

  // POST /api/agent/learning-feedback returns 200 with persisted: false on clean input
  const okFeedbackReq = new Request(
    "https://www.arcanea.ai/api/agent/learning-feedback",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        workflowId: "canon-check",
        runId: "sample_run_999",
        rating: "worked",
        scope: "run",
        reasons: ["canon-mismatch"],
        styleTarget: "canon",
        correction: "Clear citation of Lyssandria and Kaelith.",
      }),
    },
  );
  const okFeedbackRes = await feedbackRoute.POST(okFeedbackReq);
  assert.equal(okFeedbackRes.status, 200);
  const okJson = await okFeedbackRes.json();
  assert.equal(okJson.ok, true);
  assert.equal(okJson.persisted, false);
  assert.equal(okJson.storageState, "preview-only");
});
