import { createHash, randomUUID } from "node:crypto";
import { containsCredentialLikeText } from "./secrets";
import {
  COMPANION_WORKFLOWS,
  isCompanionWorkflowId,
  type AguiEvent,
  type ApprovalBinding,
  type CompanionWorkflowId,
  type CompanionWorkflowSummary,
  type RiskClass,
} from "./companion-types";

export {
  COMPANION_WORKFLOWS,
  isCompanionWorkflowId,
  type AguiEvent,
  type ApprovalBinding,
  type CompanionWorkflowId,
  type CompanionWorkflowSummary,
  type RiskClass,
};

export interface SpendGuardResult {
  readonly allowed: boolean;
  readonly reason: string;
}

export interface SpendGuardHook {
  check(context: {
    workflowId: CompanionWorkflowId;
    threadId: string;
  }): Promise<SpendGuardResult>;
}

export interface LiveGateEvaluation {
  readonly liveAllowed: boolean;
  readonly mode: "sample";
  readonly reason: string;
}

/** Deterministic canonical JSON serialization with sorted object keys. */
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(",")}]`;
  }
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  const pairs = keys
    .filter((key) => record[key] !== undefined)
    .map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`);
  return `{${pairs.join(",")}}`;
}

export function sha256Hex(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

export function computeArgsHash(args: Record<string, unknown>): string {
  return sha256Hex(canonicalJson(args));
}

export function computeEnvelopeHash(
  actions: ReadonlyArray<{ toolName: string; argsHash: string }>,
): string {
  return sha256Hex(
    canonicalJson(
      actions.map((action, index) => ({
        actionIndex: index,
        toolName: action.toolName,
        argsHash: action.argsHash,
      })),
    ),
  );
}

/**
 * Fail-closed live execution gate.
 * Live model calls stay OFF unless BOTH a server-side provider credential AND
 * an explicit server-side spending guard hook are configured and allow the run.
 * Even when both env vars exist, this surface stays on deterministic sample
 * fixtures until a verified live provider adapter is explicitly bound.
 */
export async function evaluateLiveExecutionGate(options: {
  env?: Readonly<Record<string, string | undefined>>;
  requestLive?: boolean;
  workflowId: CompanionWorkflowId;
  threadId: string;
  spendGuardHook?: SpendGuardHook | null;
}): Promise<LiveGateEvaluation> {
  const env = options.env ?? process.env;
  if (!options.requestLive) {
    return {
      liveAllowed: false,
      mode: "sample",
      reason: "default-deterministic-sample",
    };
  }

  const liveFlagEnabled = env.ARCANEA_COMPANION_LIVE_ENABLED === "true";
  const hasProviderKey = Boolean(
    env.ARCANEA_COMPANION_PROVIDER_KEY?.trim() ||
      env.ANTHROPIC_API_KEY?.trim() ||
      env.OPENAI_API_KEY?.trim() ||
      env.GOOGLE_GENERATIVE_AI_API_KEY?.trim(),
  );
  const hasSpendGuardConfig = Boolean(
    options.spendGuardHook || env.ARCANEA_COMPANION_SPEND_GUARD_URL?.trim(),
  );

  if (!liveFlagEnabled) {
    return {
      liveAllowed: false,
      mode: "sample",
      reason: "live-flag-disabled-fail-closed",
    };
  }
  if (!hasProviderKey) {
    return {
      liveAllowed: false,
      mode: "sample",
      reason: "missing-server-provider-credential-fail-closed",
    };
  }
  if (!hasSpendGuardConfig) {
    return {
      liveAllowed: false,
      mode: "sample",
      reason: "missing-spending-guard-hook-fail-closed",
    };
  }

  if (options.spendGuardHook) {
    try {
      const verdict = await options.spendGuardHook.check({
        workflowId: options.workflowId,
        threadId: options.threadId,
      });
      if (!verdict.allowed) {
        return {
          liveAllowed: false,
          mode: "sample",
          reason: `spending-guard-denied:${verdict.reason}`,
        };
      }
    } catch {
      return {
        liveAllowed: false,
        mode: "sample",
        reason: "spending-guard-error-fail-closed",
      };
    }
  }

  // No unguarded live upstream adapter is attached on the public preview route.
  return {
    liveAllowed: false,
    mode: "sample",
    reason: "live-adapter-not-attached-fail-closed",
  };
}

export interface AguiRequestInput {
  readonly workflowId: CompanionWorkflowId;
  readonly prompt: string;
  readonly threadId: string;
  readonly requestLive: boolean;
}

export type AguiParseResult =
  | { readonly ok: true; readonly data: AguiRequestInput }
  | {
      readonly ok: false;
      readonly status: number;
      readonly code: string;
      readonly message: string;
    };

export function parseAguiRequestBody(raw: unknown): AguiParseResult {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_REQUEST_BODY",
      message: "Request body must be a JSON object.",
    };
  }

  const record = raw as Record<string, unknown>;

  if (
    record.workflowId !== undefined &&
    !isCompanionWorkflowId(record.workflowId)
  ) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_WORKFLOW_ID",
      message:
        'workflowId must be "canon-check", "character-sheet", or "world-publish-gate".',
    };
  }

  if (record.prompt !== undefined && typeof record.prompt !== "string") {
    return {
      ok: false,
      status: 400,
      code: "INVALID_PROMPT",
      message: "prompt must be a string when provided.",
    };
  }

  if (
    record.threadId !== undefined &&
    (typeof record.threadId !== "string" ||
      !/^[a-zA-Z0-9_-]{4,64}$/.test(record.threadId))
  ) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_THREAD_ID",
      message: "threadId must be 4-64 alphanumeric, dash, or underscore characters.",
    };
  }

  if (
    record.requestLive !== undefined &&
    typeof record.requestLive !== "boolean"
  ) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_REQUEST_LIVE",
      message: "requestLive must be a boolean when provided.",
    };
  }

  const workflowId: CompanionWorkflowId =
    (record.workflowId as CompanionWorkflowId | undefined) ?? "canon-check";
  const workflow = COMPANION_WORKFLOWS.find((w) => w.id === workflowId)!;

  const rawPrompt =
    typeof record.prompt === "string" && record.prompt.trim().length > 0
      ? record.prompt.trim()
      : workflow.defaultPrompt;

  if (rawPrompt.length > 2000) {
    return {
      ok: false,
      status: 400,
      code: "PROMPT_TOO_LONG",
      message: "Prompt must be 2,000 characters or fewer.",
    };
  }

  if (containsCredentialLikeText(rawPrompt)) {
    return {
      ok: false,
      status: 422,
      code: "SECRET_LIKE_INPUT_REJECTED",
      message:
        "Prompt contains text that looks like a secret or API key and was rejected.",
    };
  }

  const rawThreadId =
    (record.threadId as string | undefined) ??
    `sample_thread_${workflowId.replace(/-/g, "_")}`;

  return {
    ok: true,
    data: {
      workflowId,
      prompt: rawPrompt,
      threadId: rawThreadId,
      requestLive: record.requestLive === true,
    },
  };
}

export function buildDeterministicAguiEvents(options: {
  input: AguiRequestInput;
  gate: LiveGateEvaluation;
  now?: Date;
}): AguiEvent[] {
  const { input, gate } = options;
  const now = options.now ?? new Date();
  const baseEpochMs = now.getTime();
  const ts = (offsetMs: number): number => Math.trunc(baseEpochMs + offsetMs);

  // Fresh unique preview nonce per run so identical reruns never reuse runId or approvalId.
  const runNonce = randomUUID().replace(/-/g, "").slice(0, 12);
  const workflowSlug = input.workflowId.replace(/-/g, "_");
  const runId = `sample_run_${workflowSlug}_${runNonce}`;
  const fixtureId = `arcanea_${workflowSlug}_v1`;
  const receiptId = `sample_rcpt_${runNonce}`;
  const messageId = `sample_msg_${runNonce}`;

  const events: AguiEvent[] = [
    {
      type: "RUN_STARTED",
      timestamp: ts(0),
      threadId: input.threadId,
      runId,
      protocolVersion: "1.0",
    },
    {
      type: "CUSTOM",
      timestamp: ts(20),
      name: "starlight.model",
      value: {
        mode: gate.mode,
        provider: "deterministic-fixture",
        model: "arcanea-companion-fixture-v1",
        fixtureId,
        liveRequested: input.requestLive,
        liveAllowed: gate.liveAllowed,
        failClosedReason: gate.reason,
      },
    },
  ];

  if (input.workflowId === "canon-check") {
    const toolCallId = `sample_call_lint_${runNonce}`;
    const toolResultMessageId = `sample_tool_msg_${runNonce}_0`;
    const args = {
      draftExcerpt: input.prompt.slice(0, 220),
      canonSource: ".arcanea/lore/CANON_LOCKED.md",
      checks: ["ten-gates", "guardians-godbeasts", "primordial-duality"],
    };
    const argsHash = computeArgsHash(args);

    events.push(
      {
        type: "STEP_STARTED",
        timestamp: ts(60),
        stepName: "Verify locked canon constraints",
      },
      {
        type: "TOOL_CALL_START",
        timestamp: ts(90),
        toolCallId,
        toolCallName: "arcanea_canon_lint",
        parentMessageId: messageId,
      },
      {
        type: "TOOL_CALL_ARGS",
        timestamp: ts(120),
        toolCallId,
        delta: canonicalJson(args),
      },
      {
        type: "TOOL_CALL_END",
        timestamp: ts(150),
        toolCallId,
        argsHash,
        riskClass: "read",
      },
      {
        type: "TOOL_CALL_RESULT",
        timestamp: ts(210),
        messageId: toolResultMessageId,
        toolCallId,
        role: "tool",
        content: JSON.stringify({
          status: "clear",
          checkedGates: ["Foundation (Lyssandria / Kaelith)"],
          checkedDuality: "Nero is Primordial Darkness (potential, not evil)",
          flags: [],
          sampleFixture: true,
        }),
      },
      {
        type: "STEP_FINISHED",
        timestamp: ts(240),
        stepName: "Verify locked canon constraints",
      },
      {
        type: "TEXT_MESSAGE_START",
        timestamp: ts(270),
        messageId,
        role: "assistant",
      },
      {
        type: "TEXT_MESSAGE_CONTENT",
        timestamp: ts(320),
        messageId,
        delta:
          "Canon check clear (deterministic sample preview). Foundation pairs Lyssandria with her bonded Godbeast Kaelith in the Earth domain, matching House Terra's focus on stability and growth. ",
      },
      {
        type: "TEXT_MESSAGE_CONTENT",
        timestamp: ts(380),
        messageId,
        delta:
          "Framing Nero as fertile potential aligns with the locked Primordial Duality: Nero is not evil, while Shadow is Malachar's perversion of Void without Spirit.",
      },
      {
        type: "TEXT_MESSAGE_END",
        timestamp: ts(420),
        messageId,
      },
      {
        type: "CUSTOM",
        timestamp: ts(450),
        name: "starlight.provenance",
        value: {
          claimId: "canon-locked-tier-1-2",
          sourceRef: ".arcanea/lore/CANON_LOCKED.md",
          retrievedAt: now.toISOString(),
          kind: "cited",
        },
      },
      {
        type: "CUSTOM",
        timestamp: ts(480),
        name: "starlight.effect",
        value: {
          toolCallId,
          target: "Read-only canon check (no external changes)",
          status: "none",
          reversible: true,
          riskClass: "read",
        },
      },
      {
        type: "CUSTOM",
        timestamp: ts(510),
        name: "starlight.receipt",
        value: {
          receiptId,
          persisted: false,
          mode: "sample",
          fixtureId,
          contentHash: sha256Hex(`${runId}:${argsHash}`),
        },
      },
      {
        type: "RUN_FINISHED",
        timestamp: ts(540),
        threadId: input.threadId,
        runId,
        outcome: { type: "success" },
      },
    );
    return events;
  }

  if (input.workflowId === "character-sheet") {
    const toolCallId = `sample_call_context_${runNonce}`;
    const toolResultMessageId = `sample_tool_msg_${runNonce}_0`;
    const args = {
      house: "House Aqualis",
      element: "Water",
      gatesOpen: 4,
      expectedRank: "Mage",
      primaryGate: "Flow",
    };
    const argsHash = computeArgsHash(args);

    events.push(
      {
        type: "STEP_STARTED",
        timestamp: ts(60),
        stepName: "Bind character traits to locked canon",
      },
      {
        type: "TOOL_CALL_START",
        timestamp: ts(90),
        toolCallId,
        toolCallName: "arcanea_get_world_context",
        parentMessageId: messageId,
      },
      {
        type: "TOOL_CALL_ARGS",
        timestamp: ts(120),
        toolCallId,
        delta: canonicalJson(args),
      },
      {
        type: "TOOL_CALL_END",
        timestamp: ts(150),
        toolCallId,
        argsHash,
        riskClass: "read",
      },
      {
        type: "TOOL_CALL_RESULT",
        timestamp: ts(210),
        messageId: toolResultMessageId,
        toolCallId,
        role: "tool",
        content: JSON.stringify({
          house: "House Aqualis",
          element: "Water (flow, healing, memory)",
          gate: "Flow",
          guardian: "Leyla",
          godbeast: "Veloura",
          rank: "Mage (3-4 Gates open)",
          wisdomAlignment: "Kardia (Flow — emotion, heart)",
          sampleFixture: true,
        }),
      },
      {
        type: "STEP_FINISHED",
        timestamp: ts(240),
        stepName: "Bind character traits to locked canon",
      },
      {
        type: "TEXT_MESSAGE_START",
        timestamp: ts(270),
        messageId,
        role: "assistant",
      },
      {
        type: "TEXT_MESSAGE_CONTENT",
        timestamp: ts(320),
        messageId,
        delta:
          "Character dossier drafted (deterministic sample preview). House Aqualis studies Water — flow, healing, and memory — with four open Gates placing the character at Mage rank (3-4 Gates). ",
      },
      {
        type: "TEXT_MESSAGE_CONTENT",
        timestamp: ts(380),
        messageId,
        delta:
          "Their primary discipline aligns with the Flow Gate under Leyla and Veloura, embodying the Kardia Wisdom without conflating Luminor rank (9-10 Gates) with an entity type.",
      },
      {
        type: "TEXT_MESSAGE_END",
        timestamp: ts(420),
        messageId,
      },
      {
        type: "CUSTOM",
        timestamp: ts(450),
        name: "starlight.provenance",
        value: {
          claimId: "canon-locked-tier-2-3-6",
          sourceRef: ".arcanea/lore/CANON_LOCKED.md",
          retrievedAt: now.toISOString(),
          kind: "cited",
        },
      },
      {
        type: "CUSTOM",
        timestamp: ts(480),
        name: "starlight.effect",
        value: {
          toolCallId,
          target: "Sample dossier draft (not saved to workspace)",
          status: "none",
          reversible: true,
          riskClass: "read",
        },
      },
      {
        type: "CUSTOM",
        timestamp: ts(510),
        name: "starlight.receipt",
        value: {
          receiptId,
          persisted: false,
          mode: "sample",
          fixtureId,
          contentHash: sha256Hex(`${runId}:${argsHash}`),
        },
      },
      {
        type: "RUN_FINISHED",
        timestamp: ts(540),
        threadId: input.threadId,
        runId,
        outcome: { type: "success" },
      },
    );
    return events;
  }

  // world-publish-gate: demonstrates envelope unwrapping + fresh unique preview approval binding
  const readToolCallId = `sample_call_export_${runNonce}`;
  const readToolResultMessageId = `sample_tool_msg_${runNonce}_0`;
  const sendToolCallId = `sample_call_share_${runNonce}`;
  const approvalId = `sample_appr_${randomUUID()}`;

  const readActionArgs = {
    worldSlug: "veldoria-notes",
    format: "markdown-json-bundle",
    includeLockedCanonRefs: true,
  };
  const sendActionArgs = {
    recipient: "collaborator@example.invalid",
    subject: "Veldoria world bible export (draft review)",
    artifactSlug: "veldoria-notes",
    channel: "email",
  };

  const readArgsHash = computeArgsHash(readActionArgs);
  const sendArgsHash = computeArgsHash(sendActionArgs);
  const envelopeHash = computeEnvelopeHash([
    { toolName: "arcanea_export_world_markdown", argsHash: readArgsHash },
    { toolName: "notify_world_collaborator", argsHash: sendArgsHash },
  ]);

  const approvalBinding: ApprovalBinding = {
    approvalId,
    status: "pending",
    runId,
    toolCallId: sendToolCallId,
    actionIndex: 1,
    toolName: "notify_world_collaborator",
    args: sendActionArgs,
    argsHash: sendArgsHash,
    envelopeHash,
    riskClass: "external-send",
    decidedBy: "Requires signed-in account owner (preview only)",
    singleUse: true,
    expiresAt: new Date(baseEpochMs + 5 * 60 * 1000).toISOString(),
    actionTitle: "Send world export review notice to 1 collaborator",
    riskSummary:
      "External send — preview only in sample mode. Production deployments enforce single-use server approval claims and fail closed on mismatch or expiry.",
    effectPreview:
      "No message is sent and no server approval record is stored in sample preview.",
  };

  events.push(
    {
      type: "STEP_STARTED",
      timestamp: ts(60),
      stepName: "Unwrap batch and isolate gated external action",
    },
    {
      type: "TOOL_CALL_START",
      timestamp: ts(90),
      toolCallId: readToolCallId,
      toolCallName: "arcanea_export_world_markdown",
      parentMessageId: messageId,
    },
    {
      type: "TOOL_CALL_ARGS",
      timestamp: ts(120),
      toolCallId: readToolCallId,
      delta: canonicalJson(readActionArgs),
    },
    {
      type: "TOOL_CALL_END",
      timestamp: ts(150),
      toolCallId: readToolCallId,
      actionIndex: 0,
      argsHash: readArgsHash,
      envelopeHash,
      riskClass: "read",
    },
    {
      type: "TOOL_CALL_RESULT",
      timestamp: ts(200),
      messageId: readToolResultMessageId,
      toolCallId: readToolCallId,
      role: "tool",
      content: JSON.stringify({
        status: "ready",
        format: "markdown-json-bundle",
        bytes: 4120,
        sampleFixture: true,
      }),
    },
    {
      type: "TOOL_CALL_START",
      timestamp: ts(240),
      toolCallId: sendToolCallId,
      toolCallName: "notify_world_collaborator",
      parentMessageId: messageId,
    },
    {
      type: "TOOL_CALL_ARGS",
      timestamp: ts(270),
      toolCallId: sendToolCallId,
      delta: canonicalJson(sendActionArgs),
    },
    {
      type: "TOOL_CALL_END",
      timestamp: ts(300),
      toolCallId: sendToolCallId,
      actionIndex: 1,
      argsHash: sendArgsHash,
      envelopeHash,
      riskClass: "external-send",
      approvalBinding,
    },
    {
      type: "STEP_FINISHED",
      timestamp: ts(330),
      stepName: "Unwrap batch and isolate gated external action",
    },
    {
      type: "TEXT_MESSAGE_START",
      timestamp: ts(360),
      messageId,
      role: "assistant",
    },
    {
      type: "TEXT_MESSAGE_CONTENT",
      timestamp: ts(410),
      messageId,
      delta:
        "Read-only export prepared (deterministic sample preview). Action index 1 (notify_world_collaborator) is classified as external-send, so the run paused and failed closed before dispatch. ",
    },
    {
      type: "TEXT_MESSAGE_CONTENT",
      timestamp: ts(460),
      messageId,
      delta:
        "This preview illustrates the seven-field approval schema (runId, toolCallId, actionIndex, toolName, argsHash, envelopeHash, and decidedBy) without storing or claiming a server approval.",
    },
    {
      type: "TEXT_MESSAGE_END",
      timestamp: ts(490),
      messageId,
    },
    {
      type: "CUSTOM",
      timestamp: ts(520),
      name: "starlight.provenance",
      value: {
        claimId: "hitl-atomic-single-use-binding",
        sourceRef: "agent-ui-kit/composio-hitl-and-learning-spec.md",
        retrievedAt: now.toISOString(),
        kind: "cited",
      },
    },
    {
      type: "CUSTOM",
      timestamp: ts(550),
      name: "starlight.effect",
      value: {
        toolCallId: sendToolCallId,
        target: "Collaborator email notice (not sent — sample preview)",
        status: "staged",
        reversible: true,
        riskClass: "external-send",
      },
    },
    {
      type: "CUSTOM",
      timestamp: ts(580),
      name: "starlight.receipt",
      value: {
        receiptId,
        persisted: false,
        mode: "sample",
        fixtureId,
        contentHash: sha256Hex(`${runId}:${envelopeHash}`),
      },
    },
    {
      type: "RUN_FINISHED",
      timestamp: ts(610),
      threadId: input.threadId,
      runId,
      outcome: {
        type: "interrupt",
        interrupts: [
          {
            kind: "approval_required",
            ...approvalBinding,
          },
        ],
      },
    },
  );

  return events;
}

export function formatSseEvent(event: AguiEvent): string {
  return `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`;
}
