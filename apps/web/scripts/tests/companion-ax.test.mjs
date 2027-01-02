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
  MCP_ENDPOINTS,
  SUPPORTED_MCP_PROTOCOL_VERSIONS,
  buildCompanionJsonLd,
  getHarnessSnippets,
} from "../../lib/agent-companion/companion-data.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = resolve(__dirname, "../..");

function extractMarkdownLinks(markdown) {
  const pathsByOrigin = new Map();
  for (const match of markdown.matchAll(/\]\((https:\/\/[^)\s]+)\)/g)) {
    const parsed = new URL(match[1]);
    if (!pathsByOrigin.has(parsed.origin)) {
      pathsByOrigin.set(parsed.origin, new Set());
    }
    pathsByOrigin.get(parsed.origin).add(parsed.pathname);
  }
  return pathsByOrigin;
}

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

  // Primordial Duality, Houses, Ranks
  assert.ok(txt.includes("Lumina"));
  assert.ok(txt.includes("Nero is not evil"));
  assert.ok(txt.includes("Malachar"));
  assert.ok(txt.includes("House Synthesis"));
  assert.ok(
    txt.includes("Luminor (9-10 Gates open — rank, not an entity type)"),
  );

  // Parse actual markdown URLs by exact origin + pathname (avoids substring checks)
  const linksByOrigin = extractMarkdownLinks(txt);
  const arcaneaPaths = linksByOrigin.get("https://www.arcanea.ai");
  assert.ok(arcaneaPaths, "expected links on canonical origin");
  for (const expectedPath of [
    "/companion",
    "/.well-known/mcp/server-card.json",
    "/api/mcp",
    "/academy",
    "/library",
    "/studio",
  ]) {
    assert.ok(
      arcaneaPaths.has(expectedPath),
      `missing canonical path ${expectedPath}`,
    );
  }

  // Never leak Hz numbers, obsolete banned claims, or unsupported 2026-07-28 claim
  assert.ok(
    !/\b(?:174|285|396|417|528|639|741|852|963|1111)\s*Hz\b/i.test(txt),
  );
  assert.ok(!txt.includes("226 models"));
  assert.ok(!txt.includes("2026-07-28"));
  assert.ok(!txt.includes("REPLACE_"));
});

test("server-card.json conforms to SEP-2127 with live schema URL and verified per-remote MCP versions", () => {
  const cardPath = resolve(
    WEB_ROOT,
    "public/.well-known/mcp/server-card.json",
  );
  const raw = readFileSync(cardPath, "utf8");
  assert.ok(!raw.includes("REPLACE_"));
  assert.ok(!raw.includes("2026-07-28"));
  const card = JSON.parse(raw);

  assert.equal(
    card.$schema,
    "https://raw.githubusercontent.com/modelcontextprotocol/ext-server-card/main/schema.json",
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

  // Remote 0: Hosted World Context Gateway (locked SDK 1.32.2 — 2025 versions only)
  assert.equal(card.remotes[0].type, "streamable-http");
  assert.equal(card.remotes[0].url, "https://www.arcanea.ai/api/mcp");
  assert.equal(card.remotes[0].authentication.required, true);
  assert.deepEqual(card.remotes[0].supportedProtocolVersions, [
    "2025-11-25",
    "2025-06-18",
    "2025-03-26",
  ]);

  // Remote 1: Public Canon Reader (negotiates 2025-06-18)
  assert.equal(card.remotes[1].type, "streamable-http");
  assert.equal(
    card.remotes[1].url,
    "https://arcanea-reader.frankxai.workers.dev/mcp",
  );
  assert.equal(card.remotes[1].authentication.required, false);
  assert.deepEqual(card.remotes[1].supportedProtocolVersions, ["2025-06-18"]);

  assert.deepEqual(
    card._meta["ai.arcanea/liveEndpoints"].hostedWorldContext.tools,
    ["arcanea_get_world_context"],
  );
});

test("AG-UI live gate fails closed unless BOTH provider credential and spend guard hook are present", async () => {
  const defaultGate = await evaluateLiveExecutionGate({
    env: {},
    requestLive: false,
    workflowId: "canon-check",
    threadId: "thread_1",
  });
  assert.equal(defaultGate.liveAllowed, false);
  assert.equal(defaultGate.mode, "sample");

  const noEnvGate = await evaluateLiveExecutionGate({
    env: {},
    requestLive: true,
    workflowId: "canon-check",
    threadId: "thread_1",
  });
  assert.equal(noEnvGate.liveAllowed, false);
  assert.equal(noEnvGate.mode, "sample");

  const placeholderProviderValue = ["provider", "placeholder", "value"].join(
    "_",
  );
  const missingGuard = await evaluateLiveExecutionGate({
    env: {
      ARCANEA_COMPANION_LIVE_ENABLED: "true",
      ARCANEA_COMPANION_PROVIDER_KEY: placeholderProviderValue,
    },
    requestLive: true,
    workflowId: "canon-check",
    threadId: "thread_1",
  });
  assert.equal(missingGuard.liveAllowed, false);
  assert.equal(missingGuard.reason, "missing-spending-guard-hook-fail-closed");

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

  const deniedGuard = await evaluateLiveExecutionGate({
    env: {
      ARCANEA_COMPANION_LIVE_ENABLED: "true",
      ARCANEA_COMPANION_PROVIDER_KEY: placeholderProviderValue,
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

test("AG-UI 1.0 streams use integer Unix-ms timestamps, include TOOL_CALL_RESULT.messageId, and mint fresh IDs per rerun", () => {
  const gate = {
    liveAllowed: false,
    mode: "sample",
    reason: "live-flag-disabled-fail-closed",
  };

  for (const workflowId of [
    "canon-check",
    "character-sheet",
    "world-publish-gate",
  ]) {
    const parsed = parseAguiRequestBody({ workflowId, requestLive: true });
    assert.equal(parsed.ok, true);
    if (!parsed.ok) continue;

    const events = buildDeterministicAguiEvents({
      input: parsed.data,
      gate,
      now: new Date("2027-01-02T08:00:00.000Z"),
    });

    // Every AG-UI event must have an integer Unix-ms timestamp
    for (const ev of events) {
      assert.equal(
        typeof ev.timestamp,
        "number",
        `timestamp on ${ev.type} must be a number`,
      );
      assert.ok(
        Number.isInteger(ev.timestamp) && ev.timestamp > 1_700_000_000_000,
        `timestamp on ${ev.type} must be epoch ms integer`,
      );
    }

    // Every TOOL_CALL_RESULT must include non-empty messageId per AG-UI 1.0 schema
    const toolResults = events.filter((e) => e.type === "TOOL_CALL_RESULT");
    assert.ok(toolResults.length >= 1);
    for (const tr of toolResults) {
      assert.equal(typeof tr.messageId, "string");
      assert.ok(tr.messageId.length > 0);
    }
  }

  // Identical reruns of world-publish-gate must mint fresh unique runId & approvalId
  const parsedShare = parseAguiRequestBody({
    workflowId: "world-publish-gate",
    requestLive: false,
  });
  assert.equal(parsedShare.ok, true);
  if (!parsedShare.ok) return;

  const run1 = buildDeterministicAguiEvents({
    input: parsedShare.data,
    gate,
    now: new Date("2027-01-02T08:00:00.000Z"),
  });
  const run2 = buildDeterministicAguiEvents({
    input: parsedShare.data,
    gate,
    now: new Date("2027-01-02T08:01:00.000Z"),
  });

  assert.equal(run1.length, 19);
  assert.notEqual(run1[0].runId, run2[0].runId);

  const binding1 = run1[run1.length - 1].outcome.interrupts[0];
  const binding2 = run2[run2.length - 1].outcome.interrupts[0];
  assert.notEqual(binding1.approvalId, binding2.approvalId);
  assert.notEqual(binding1.runId, binding2.runId);
  assert.equal(binding1.argsHash, computeArgsHash(binding1.args));
  assert.equal(binding1.argsHash, binding2.argsHash);
  assert.ok(
    typeof binding1.envelopeHash === "string" &&
      binding1.envelopeHash.length === 64,
  );

  // Envelope hash mutates when any argument changes
  const alteredHash = computeEnvelopeHash([
    { toolName: "arcanea_export_world_markdown", argsHash: "a".repeat(64) },
    { toolName: "notify_world_collaborator", argsHash: "b".repeat(64) },
  ]);
  assert.notEqual(alteredHash, binding1.envelopeHash);

  const sse = formatSseEvent(run1[0]);
  assert.ok(sse.startsWith("event: RUN_STARTED\ndata: "));
  assert.ok(sse.endsWith("\n\n"));
});

test("learning-feedback rejects synthetic credential-like strings, rejects invalid optional field types, and returns persisted: false", () => {
  // Dynamically assembled synthetic strings — zero literal secrets in source
  const sampleProviderToken = ["sk", "test", "0123456789abcdef01234567"].join(
    "-",
  );
  const sampleVcsToken = ["ghp", "abcdefghijklmnopqrstuvwxyz0123456789"].join(
    "_",
  );
  const sampleBearerHeader = [
    "Bearer",
    ["tok", "synthetic", "payload", "9876543210abcdef"].join("_"),
  ].join(" ");

  for (const leak of [
    sampleProviderToken,
    sampleVcsToken,
    sampleBearerHeader,
  ]) {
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

  // Strict type checks on optional fields (must reject 400 instead of defaulting)
  for (const invalidPatch of [
    { scope: 123 },
    { scope: null },
    { styleTarget: ["canon"] },
    { styleTarget: false },
    { correction: 42 },
    { correction: { text: "nope" } },
    { reasons: "canon-mismatch" },
  ]) {
    const res = validateLearningFeedback({
      workflowId: "canon-check",
      runId: "sample_run_123456",
      rating: "worked",
      ...invalidPatch,
    });
    assert.equal(res.ok, false);
    assert.equal(res.status, 400);
    assert.equal(res.code, "INVALID_FEEDBACK_PAYLOAD");
  }

  // Strict type checks on AG-UI optional fields too
  for (const badBody of [
    { workflowId: 123 },
    { workflowId: "nonexistent-workflow" },
    { prompt: 999 },
    { threadId: 42 },
    { requestLive: "true" },
  ]) {
    const parsed = parseAguiRequestBody(badBody);
    assert.equal(parsed.ok, false);
    if (!parsed.ok) assert.equal(parsed.status, 400);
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
    "2025-11-25",
    "2025-06-18",
    "2025-03-26",
  ]);
  assert.deepEqual(MCP_ENDPOINTS["hosted-gateway"].supportedProtocolVersions, [
    "2025-11-25",
    "2025-06-18",
    "2025-03-26",
  ]);
  assert.deepEqual(MCP_ENDPOINTS["public-reader"].supportedProtocolVersions, [
    "2025-06-18",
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

test("HTTP route handlers return controlled 400 on malformed UTF-8 and enforce fail-closed AG-UI & feedback contracts", async () => {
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

  // Malformed UTF-8 bytes must return clean HTTP 400 JSON (never unhandled 500)
  const invalidUtf8Bytes = new Uint8Array([0xff, 0xfe, 0xfd, 0x80]);

  const aguiBadUtf8 = await aguiRoute.POST(
    new Request("https://www.arcanea.ai/api/agent/agui", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: invalidUtf8Bytes,
    }),
  );
  assert.equal(aguiBadUtf8.status, 400);
  const aguiBadUtf8Json = await aguiBadUtf8.json();
  assert.equal(aguiBadUtf8Json.error.code, "INVALID_UTF8");

  const feedbackBadUtf8 = await feedbackRoute.POST(
    new Request("https://www.arcanea.ai/api/agent/learning-feedback", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: invalidUtf8Bytes,
    }),
  );
  assert.equal(feedbackBadUtf8.status, 400);
  const feedbackBadUtf8Json = await feedbackBadUtf8.json();
  assert.equal(feedbackBadUtf8Json.ok, false);
  assert.equal(feedbackBadUtf8Json.persisted, false);
  assert.equal(feedbackBadUtf8Json.code, "INVALID_UTF8");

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
  const sampleSecretText = ["sk", "proj", "abcdef1234567890abcdef12"].join("-");
  const badFeedbackRes = await feedbackRoute.POST(
    new Request("https://www.arcanea.ai/api/agent/learning-feedback", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        workflowId: "canon-check",
        runId: "sample_run_999",
        rating: "missed",
        scope: "run",
        correction: `Leaked ${sampleSecretText}`,
      }),
    }),
  );
  assert.equal(badFeedbackRes.status, 422);
  const badJson = await badFeedbackRes.json();
  assert.equal(badJson.ok, false);
  assert.equal(badJson.persisted, false);
  assert.equal(badJson.code, "SECRET_LIKE_INPUT_REJECTED");
  assert.ok(!JSON.stringify(badJson).includes(sampleSecretText));

  // POST /api/agent/learning-feedback returns 200 with persisted: false on clean input
  const okFeedbackRes = await feedbackRoute.POST(
    new Request("https://www.arcanea.ai/api/agent/learning-feedback", {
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
    }),
  );
  assert.equal(okFeedbackRes.status, 200);
  const okJson = await okFeedbackRes.json();
  assert.equal(okJson.ok, true);
  assert.equal(okJson.persisted, false);
  assert.equal(okJson.storageState, "preview-only");
});
