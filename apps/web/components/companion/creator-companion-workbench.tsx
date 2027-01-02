"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import Link from "next/link";
import {
  ArrowsClockwise,
  Check,
  CheckCircle,
  Copy,
  Download,
  Eye,
  FileText,
  Lock,
  Play,
  Shield,
  SlidersHorizontal,
  Stop,
  Terminal,
  ThumbsDown,
  ThumbsUp,
  Warning,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import {
  COMPANION_WORKFLOWS,
  FEEDBACK_REASONS,
  FEEDBACK_STYLE_TARGETS,
  type AguiEvent,
  type ApprovalBinding,
  type CompanionWorkflowId,
  type FeedbackRating,
  type FeedbackReason,
  type FeedbackScope,
  type FeedbackStyleTarget,
} from "@/lib/agent-companion/companion-types";
import {
  COMPANION_FAQ_ITEMS,
  MCP_ENDPOINTS,
  getHarnessSnippets,
  type HarnessId,
  type McpEndpointMode,
} from "@/lib/agent-companion/companion-data";

type RunStatus =
  | "idle"
  | "connecting"
  | "streaming"
  | "paused"
  | "finished"
  | "failed"
  | "cancelled"
  | "cut-off";

type ModeState = "unconfirmed" | "sample" | "live" | "byok";

interface ToolCallEntry {
  readonly toolCallId: string;
  readonly toolCallName: string;
  readonly argsText: string;
  readonly argsHash?: string;
  readonly envelopeHash?: string | null;
  readonly riskClass?: string;
  readonly resultText?: string;
  readonly status: "proposed" | "awaiting-approval" | "succeeded";
}

interface ReceiptSummary {
  readonly receiptId: string;
  readonly persisted: boolean;
  readonly mode: string;
  readonly fixtureId: string;
  readonly contentHash: string;
}

interface ProvenanceSummary {
  readonly claimId: string;
  readonly sourceRef: string;
  readonly retrievedAt: string;
  readonly kind: string;
}

interface EffectSummary {
  readonly toolCallId: string;
  readonly target: string;
  readonly status: string;
  readonly reversible: boolean;
  readonly riskClass: string;
}

interface FeedbackSubmitResponse {
  readonly ok: boolean;
  readonly persisted: boolean;
  readonly feedbackId?: string;
  readonly code?: string;
  readonly message: string;
}

const REASON_LABELS: Record<FeedbackReason, string> = {
  "wrong-tool": "Wrong tool",
  "wrong-arguments": "Wrong arguments",
  "stopped-early": "Stopped too early",
  "canon-mismatch": "Canon mismatch",
  "style-drift": "Style drift",
  "too-slow": "Too slow",
  other: "Other",
};

const STYLE_TARGET_LABELS: Record<FeedbackStyleTarget, string> = {
  canon: "Canon accuracy",
  voice: "Voice and tone",
  visual: "Visual craft",
  workflow: "Tool workflow",
};

const RUN_STATUS_LABELS: Record<RunStatus, string> = {
  idle: "Idle",
  connecting: "Connecting",
  streaming: "Running",
  paused: "Waiting for approval",
  finished: "Finished",
  failed: "Failed",
  cancelled: "Stopped by you",
  "cut-off": "Connection lost before finishing",
};

const MODE_BADGE_LABELS: Record<ModeState, string> = {
  sample: "Deterministic sample preview",
  live: "Live run",
  byok: "Live run · your key",
  unconfirmed: "Mode unconfirmed",
};

function parseSseFrames(
  chunkText: string,
  carry: string,
): { events: AguiEvent[]; remainder: string } {
  const combined = carry + chunkText;
  const blocks = combined.split("\n\n");
  const remainder = blocks.pop() ?? "";
  const events: AguiEvent[] = [];

  for (const block of blocks) {
    const dataLines = block
      .split("\n")
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trimStart());
    if (dataLines.length === 0) continue;
    try {
      const parsed = JSON.parse(dataLines.join("\n")) as AguiEvent;
      if (parsed && typeof parsed.type === "string") {
        events.push(parsed);
      }
    } catch {
      // Ignore malformed SSE frames without crashing the workbench.
    }
  }

  return { events, remainder };
}

export function CreatorCompanionWorkbench() {
  const promptFieldId = useId();
  const feedbackNoteId = useId();

  const [selectedWorkflowId, setSelectedWorkflowId] =
    useState<CompanionWorkflowId>("world-publish-gate");
  const activeWorkflow = useMemo(
    () =>
      COMPANION_WORKFLOWS.find((w) => w.id === selectedWorkflowId) ??
      COMPANION_WORKFLOWS[0],
    [selectedWorkflowId],
  );

  const [prompt, setPrompt] = useState<string>(activeWorkflow.defaultPrompt);
  const [runStatus, setRunStatus] = useState<RunStatus>("idle");
  const [modeState, setModeState] = useState<ModeState>("unconfirmed");
  const [modelChip, setModelChip] = useState<string>(
    "deterministic-fixture · arcanea-companion-fixture-v1",
  );
  const [failClosedReason, setFailClosedReason] = useState<string>("");
  const [runId, setRunId] = useState<string>("");
  const [activeStep, setActiveStep] = useState<string>("");
  const [steps, setSteps] = useState<
    Array<{ name: string; done: boolean }>
  >([]);
  const [transcript, setTranscript] = useState<string>("");
  const [toolCalls, setToolCalls] = useState<ToolCallEntry[]>([]);
  const [approval, setApproval] = useState<ApprovalBinding | null>(null);
  const [approvalVoidedPreview, setApprovalVoidedPreview] =
    useState<boolean>(false);
  const [receipt, setReceipt] = useState<ReceiptSummary | null>(null);
  const [provenance, setProvenance] = useState<ProvenanceSummary | null>(null);
  const [effect, setEffect] = useState<EffectSummary | null>(null);
  const [rawEvents, setRawEvents] = useState<AguiEvent[]>([]);
  const [runError, setRunError] = useState<string>("");
  const [inspectorTab, setInspectorTab] = useState<
    "approval" | "receipt" | "events"
  >("approval");

  // Feedback drawer state (strictly guarded by AbortController + monotonic sequence)
  const [feedbackOpen, setFeedbackOpen] = useState<boolean>(false);
  const [rating, setRating] = useState<FeedbackRating | null>(null);
  const [scope, setScope] = useState<FeedbackScope>("run");
  const [styleTarget, setStyleTarget] =
    useState<FeedbackStyleTarget>("canon");
  const [reasons, setReasons] = useState<FeedbackReason[]>([]);
  const [correction, setCorrection] = useState<string>("");
  const [showExcerpt, setShowExcerpt] = useState<boolean>(false);
  const [feedbackSending, setFeedbackSending] = useState<boolean>(false);
  const [feedbackResult, setFeedbackResult] =
    useState<FeedbackSubmitResponse | null>(null);

  // MCP quick-connect state
  const [mcpMode, setMcpMode] = useState<McpEndpointMode>("public-reader");
  const [activeHarness, setActiveHarness] = useState<HarnessId>("claude-code");
  const [copyStatus, setCopyStatus] = useState<string>("");

  const mountedRef = useRef<boolean>(true);
  const streamAbortRef = useRef<AbortController | null>(null);
  const streamSeqRef = useRef<number>(0);
  const feedbackAbortRef = useRef<AbortController | null>(null);
  const feedbackSeqRef = useRef<number>(0);
  const copySeqRef = useRef<number>(0);
  const feedbackStatusRef = useRef<HTMLDivElement | null>(null);

  const snippets = useMemo(() => getHarnessSnippets(mcpMode), [mcpMode]);
  const currentSnippet = useMemo(
    () => snippets.find((s) => s.id === activeHarness) ?? snippets[0],
    [snippets, activeHarness],
  );

  // Abort all in-flight work on unmount to eliminate post-unmount state/focus races.
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      streamSeqRef.current += 1;
      streamAbortRef.current?.abort();
      streamAbortRef.current = null;
      feedbackSeqRef.current += 1;
      feedbackAbortRef.current?.abort();
      feedbackAbortRef.current = null;
    };
  }, []);

  // Focus the feedback status banner strictly after React commits it to the DOM.
  useEffect(() => {
    if (feedbackOpen && feedbackResult) {
      feedbackStatusRef.current?.focus();
    }
  }, [feedbackOpen, feedbackResult]);

  const invalidatePendingFeedback = useCallback(() => {
    feedbackSeqRef.current += 1;
    feedbackAbortRef.current?.abort();
    feedbackAbortRef.current = null;
    setFeedbackSending(false);
    setFeedbackResult(null);
  }, []);

  const resetFeedbackDraft = useCallback(() => {
    invalidatePendingFeedback();
    setRating(null);
    setReasons([]);
    setCorrection("");
    setShowExcerpt(false);
  }, [invalidatePendingFeedback]);

  const toggleFeedbackDrawer = useCallback(() => {
    setFeedbackOpen((wasOpen) => {
      if (wasOpen) {
        // Abort any in-flight feedback request when the drawer closes.
        invalidatePendingFeedback();
      }
      return !wasOpen;
    });
  }, [invalidatePendingFeedback]);

  const closeFeedbackDrawer = useCallback(() => {
    invalidatePendingFeedback();
    setFeedbackOpen(false);
  }, [invalidatePendingFeedback]);

  const handleSelectWorkflow = useCallback(
    (nextId: CompanionWorkflowId) => {
      // Abort any active stream AND any in-flight feedback POST before switching.
      streamSeqRef.current += 1;
      streamAbortRef.current?.abort();
      streamAbortRef.current = null;
      resetFeedbackDraft();

      const nextWorkflow =
        COMPANION_WORKFLOWS.find((w) => w.id === nextId) ??
        COMPANION_WORKFLOWS[0];

      setSelectedWorkflowId(nextId);
      setPrompt(nextWorkflow.defaultPrompt);
      setRunStatus("idle");
      setModeState("unconfirmed");
      setFailClosedReason("");
      setRunId("");
      setActiveStep("");
      setSteps([]);
      setTranscript("");
      setToolCalls([]);
      setApproval(null);
      setApprovalVoidedPreview(false);
      setReceipt(null);
      setProvenance(null);
      setEffect(null);
      setRawEvents([]);
      setRunError("");
      setInspectorTab(nextWorkflow.hasApprovalGate ? "approval" : "receipt");
    },
    [resetFeedbackDraft],
  );

  const applyAguiEvent = useCallback((event: AguiEvent) => {
    setRawEvents((prev) => [...prev, event]);

    switch (event.type) {
      case "RUN_STARTED": {
        setRunStatus("streaming");
        if (typeof event.runId === "string") setRunId(event.runId);
        break;
      }
      case "CUSTOM": {
        const name = event.name;
        const val = event.value as Record<string, unknown> | undefined;
        if (name === "starlight.model" && val) {
          const reportedMode = val.mode;
          if (
            reportedMode === "sample" ||
            reportedMode === "live" ||
            reportedMode === "byok"
          ) {
            setModeState(reportedMode);
          }
          if (typeof val.provider === "string" && typeof val.model === "string") {
            setModelChip(`${val.provider} · ${val.model}`);
          }
          if (typeof val.failClosedReason === "string") {
            setFailClosedReason(val.failClosedReason);
          }
        } else if (name === "starlight.provenance" && val) {
          setProvenance({
            claimId: String(val.claimId ?? ""),
            sourceRef: String(val.sourceRef ?? ""),
            retrievedAt: String(val.retrievedAt ?? ""),
            kind: String(val.kind ?? "cited"),
          });
        } else if (name === "starlight.effect" && val) {
          setEffect({
            toolCallId: String(val.toolCallId ?? ""),
            target: String(val.target ?? ""),
            status: String(val.status ?? "none"),
            reversible: Boolean(val.reversible),
            riskClass: String(val.riskClass ?? "read"),
          });
        } else if (name === "starlight.receipt" && val) {
          setReceipt({
            receiptId: String(val.receiptId ?? ""),
            persisted: Boolean(val.persisted),
            mode: String(val.mode ?? "sample"),
            fixtureId: String(val.fixtureId ?? ""),
            contentHash: String(val.contentHash ?? ""),
          });
        }
        break;
      }
      case "STEP_STARTED": {
        const stepName = String(event.stepName ?? "Step");
        setActiveStep(stepName);
        setSteps((prev) => [...prev, { name: stepName, done: false }]);
        break;
      }
      case "STEP_FINISHED": {
        const stepName = String(event.stepName ?? "");
        setSteps((prev) =>
          prev.map((step) =>
            step.name === stepName ? { ...step, done: true } : step,
          ),
        );
        setActiveStep("");
        break;
      }
      case "TOOL_CALL_START": {
        const toolCallId = String(event.toolCallId ?? "");
        const toolCallName = String(event.toolCallName ?? "unknown_tool");
        setToolCalls((prev) => [
          ...prev,
          {
            toolCallId,
            toolCallName,
            argsText: "",
            status: "proposed",
          },
        ]);
        break;
      }
      case "TOOL_CALL_ARGS": {
        const toolCallId = String(event.toolCallId ?? "");
        const delta = String(event.delta ?? "");
        setToolCalls((prev) =>
          prev.map((call) =>
            call.toolCallId === toolCallId
              ? { ...call, argsText: call.argsText + delta }
              : call,
          ),
        );
        break;
      }
      case "TOOL_CALL_END": {
        const toolCallId = String(event.toolCallId ?? "");
        const argsHash =
          typeof event.argsHash === "string" ? event.argsHash : undefined;
        const envelopeHash =
          typeof event.envelopeHash === "string" ? event.envelopeHash : null;
        const riskClass =
          typeof event.riskClass === "string" ? event.riskClass : undefined;
        const binding = event.approvalBinding as ApprovalBinding | undefined;
        if (binding) {
          setApproval(binding);
          setApprovalVoidedPreview(false);
          setInspectorTab("approval");
        }
        setToolCalls((prev) =>
          prev.map((call) =>
            call.toolCallId === toolCallId
              ? {
                  ...call,
                  argsHash,
                  envelopeHash,
                  riskClass,
                  status: binding ? "awaiting-approval" : call.status,
                }
              : call,
          ),
        );
        break;
      }
      case "TOOL_CALL_RESULT": {
        const toolCallId = String(event.toolCallId ?? "");
        const content = String(event.content ?? "");
        setToolCalls((prev) =>
          prev.map((call) =>
            call.toolCallId === toolCallId
              ? { ...call, resultText: content, status: "succeeded" }
              : call,
          ),
        );
        break;
      }
      case "TEXT_MESSAGE_CONTENT": {
        const delta = String(event.delta ?? "");
        setTranscript((prev) => prev + delta);
        break;
      }
      case "RUN_ERROR": {
        setRunStatus("failed");
        setRunError(String(event.message ?? "The run reported an error."));
        break;
      }
      case "RUN_FINISHED": {
        const outcome = event.outcome as { type?: string } | undefined;
        if (outcome?.type === "interrupt") {
          setRunStatus("paused");
        } else if (outcome?.type === "cancelled") {
          setRunStatus("cancelled");
        } else {
          setRunStatus("finished");
        }
        break;
      }
      default:
        break;
    }
  }, []);

  const startSampleRun = useCallback(async () => {
    streamSeqRef.current += 1;
    const seq = streamSeqRef.current;
    streamAbortRef.current?.abort();
    const controller = new AbortController();
    streamAbortRef.current = controller;

    // Invalidate any in-flight feedback or stale result from a prior run of this workflow.
    invalidatePendingFeedback();

    setRunStatus("connecting");
    setModeState("unconfirmed");
    setFailClosedReason("");
    setRunId("");
    setActiveStep("");
    setSteps([]);
    setTranscript("");
    setToolCalls([]);
    setApproval(null);
    setApprovalVoidedPreview(false);
    setReceipt(null);
    setProvenance(null);
    setEffect(null);
    setRawEvents([]);
    setRunError("");

    let sawTerminalEvent = false;

    try {
      const response = await fetch("/api/agent/agui", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          workflowId: selectedWorkflowId,
          prompt,
          requestLive: false,
        }),
        signal: controller.signal,
      });

      if (!mountedRef.current || seq !== streamSeqRef.current) return;

      if (!response.ok || !response.body) {
        let message = `Could not start run (HTTP ${response.status}).`;
        try {
          const payload = (await response.json()) as {
            error?: { message?: string };
          };
          if (payload.error?.message) message = payload.error.message;
        } catch {
          // Keep default status message.
        }
        if (!mountedRef.current || seq !== streamSeqRef.current) return;
        setRunStatus("failed");
        setRunError(message);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let carry = "";

      while (true) {
        const { done, value } = await reader.read();
        if (!mountedRef.current || seq !== streamSeqRef.current) {
          await reader.cancel();
          return;
        }
        if (done) break;
        const text = decoder.decode(value, { stream: true });
        const parsed = parseSseFrames(text, carry);
        carry = parsed.remainder;
        for (const event of parsed.events) {
          if (event.type === "RUN_FINISHED" || event.type === "RUN_ERROR") {
            sawTerminalEvent = true;
          }
          applyAguiEvent(event);
        }
      }

      if (!mountedRef.current || seq !== streamSeqRef.current) return;
      if (!sawTerminalEvent) {
        setRunStatus("cut-off");
      }
    } catch (error) {
      if (!mountedRef.current || seq !== streamSeqRef.current) return;
      if (error instanceof DOMException && error.name === "AbortError") {
        setRunStatus("cancelled");
        return;
      }
      setRunStatus("failed");
      setRunError(
        "Could not reach /api/agent/agui. Check your connection and try again.",
      );
    } finally {
      if (streamAbortRef.current === controller) {
        streamAbortRef.current = null;
      }
    }
  }, [applyAguiEvent, invalidatePendingFeedback, prompt, selectedWorkflowId]);

  const stopActiveRun = useCallback(() => {
    streamSeqRef.current += 1;
    streamAbortRef.current?.abort();
    streamAbortRef.current = null;
    setRunStatus("cancelled");
  }, []);

  const toggleReason = useCallback((reason: FeedbackReason) => {
    setReasons((prev) => {
      if (prev.includes(reason)) {
        return prev.filter((item) => item !== reason);
      }
      if (prev.length >= 3) return prev;
      return [...prev, reason];
    });
  }, []);

  const submitFeedback = useCallback(async () => {
    if (!rating) return;

    feedbackSeqRef.current += 1;
    const seq = feedbackSeqRef.current;
    feedbackAbortRef.current?.abort();
    const controller = new AbortController();
    feedbackAbortRef.current = controller;

    setFeedbackSending(true);
    setFeedbackResult(null);

    try {
      const response = await fetch("/api/agent/learning-feedback", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          workflowId: selectedWorkflowId,
          runId: runId || `sample_preview_${selectedWorkflowId}`,
          rating,
          scope,
          reasons,
          styleTarget,
          correction,
        }),
        signal: controller.signal,
      });

      const payload = (await response.json()) as FeedbackSubmitResponse;

      // Guard every post-await state and focus call against stale/aborted requests.
      if (
        !mountedRef.current ||
        seq !== feedbackSeqRef.current ||
        controller.signal.aborted
      ) {
        return;
      }

      setFeedbackSending(false);
      setFeedbackResult(payload);
    } catch (error) {
      if (
        !mountedRef.current ||
        seq !== feedbackSeqRef.current ||
        controller.signal.aborted
      ) {
        return;
      }
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
      setFeedbackSending(false);
      setFeedbackResult({
        ok: false,
        persisted: false,
        message:
          "Could not reach /api/agent/learning-feedback. Your draft is still here.",
      });
    } finally {
      if (feedbackAbortRef.current === controller) {
        feedbackAbortRef.current = null;
      }
    }
  }, [correction, rating, reasons, runId, scope, selectedWorkflowId, styleTarget]);

  const copyText = useCallback(async (label: string, text: string) => {
    copySeqRef.current += 1;
    const seq = copySeqRef.current;
    try {
      await navigator.clipboard.writeText(text);
      if (!mountedRef.current || seq !== copySeqRef.current) return;
      setCopyStatus(`${label} copied to clipboard.`);
    } catch {
      if (!mountedRef.current || seq !== copySeqRef.current) return;
      setCopyStatus(`Could not copy ${label}. Select and copy manually.`);
    }
  }, []);

  const downloadReceiptJson = useCallback(() => {
    if (!receipt) return;
    const payload = {
      receipt,
      runId,
      workflowId: selectedWorkflowId,
      mode: modeState,
      model: modelChip,
      provenance,
      effect,
      approval: approval
        ? {
            approvalId: approval.approvalId,
            status: approvalVoidedPreview ? "voided" : approval.status,
            runId: approval.runId,
            toolCallId: approval.toolCallId,
            actionIndex: approval.actionIndex,
            toolName: approval.toolName,
            argsHash: approval.argsHash,
            envelopeHash: approval.envelopeHash,
            decidedBy: approval.decidedBy,
          }
        : null,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${receipt.receiptId || "sample_receipt"}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }, [
    approval,
    approvalVoidedPreview,
    effect,
    modeState,
    modelChip,
    provenance,
    receipt,
    runId,
    selectedWorkflowId,
  ]);

  const handleHarnessKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        const next = snippets[(index + 1) % snippets.length];
        setActiveHarness(next.id);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        const prev = snippets[(index - 1 + snippets.length) % snippets.length];
        setActiveHarness(prev.id);
      } else if (event.key === "Home") {
        event.preventDefault();
        setActiveHarness(snippets[0].id);
      } else if (event.key === "End") {
        event.preventDefault();
        setActiveHarness(snippets[snippets.length - 1].id);
      }
    },
    [snippets],
  );

  const isRunning = runStatus === "connecting" || runStatus === "streaming";

  return (
    <div className="min-h-dvh bg-[var(--arc-cosmic-void)] text-[var(--arc-text-primary)]">
      <div className="mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6 lg:px-10">
        {/* Header — strictly no duplicate logo; navbar owns the single first-screen mark */}
        <header className="mb-10 border-b border-white/15 pb-8">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <span className="inline-flex min-h-7 items-center gap-2 rounded-full border border-[var(--arc-brand-atlantean-teal)]/50 bg-[var(--arc-brand-atlantean-teal)]/10 px-3 py-1 text-xs font-medium text-[var(--arc-brand-atlantean-teal)]">
              <Shield size={16} weight="duotone" aria-hidden="true" />
              AG-UI 1.0 · Deterministic sample preview
            </span>
            <span className="inline-flex min-h-7 items-center gap-2 rounded-full border border-white/20 bg-white/[0.03] px-3 py-1 text-xs font-medium text-[var(--arc-text-secondary)]">
              Zero autonomous spend · Canon-locked
            </span>
          </div>

          <h1 className="max-w-3xl font-display text-3xl font-semibold tracking-[-0.03em] text-[var(--arc-text-primary)] sm:text-5xl">
            Creator Companion{" "}
            <span className="font-editorial font-normal italic text-[var(--arc-gold-light)]">
              workbench
            </span>
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[var(--arc-text-secondary)]">
            Inspect how an Arcanea companion streams AG-UI 1.0 events, checks
            drafts against the Ten Gates and Seven Academy Houses, pauses
            external sends for atomic single-use human approval, and connects
            your coding harness over MCP.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={startSampleRun}
              disabled={isRunning}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--arc-brand-atlantean-teal)] px-5 py-2.5 text-sm font-semibold text-[var(--arc-cosmic-void)] transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)] disabled:opacity-60 motion-reduce:transition-none"
            >
              <Play size={18} weight="fill" aria-hidden="true" />
              Run deterministic sample
            </button>

            <a
              href="#mcp-quick-connect"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/25 bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-[var(--arc-text-primary)] transition-colors hover:bg-white/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)] motion-reduce:transition-none"
            >
              <Terminal size={18} weight="duotone" aria-hidden="true" />
              Connect an MCP client
            </a>

            <Link
              href="/mcp"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-sm font-medium text-[var(--arc-text-secondary)] transition-colors hover:border-white/35 hover:text-[var(--arc-text-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)] motion-reduce:transition-none"
            >
              Open full MCP guide
            </Link>
          </div>
        </header>

        {/* Workflow Selector */}
        <section aria-labelledby="workflow-heading" className="mb-8">
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2
              id="workflow-heading"
              className="font-display text-lg font-semibold text-[var(--arc-text-primary)]"
            >
              Choose a canon workflow
            </h2>
            <p className="text-sm text-[var(--arc-text-secondary)]">
              Switching workflows aborts active streams and resets feedback.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {COMPANION_WORKFLOWS.map((workflow) => {
              const selected = workflow.id === selectedWorkflowId;
              return (
                <button
                  key={workflow.id}
                  type="button"
                  onClick={() => handleSelectWorkflow(workflow.id)}
                  aria-pressed={selected}
                  className={`flex min-h-11 flex-col justify-between rounded-2xl border p-5 text-left backdrop-blur-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)] motion-reduce:transition-none ${
                    selected
                      ? "border-[var(--arc-brand-atlantean-teal)] bg-[var(--arc-brand-atlantean-teal)]/10"
                      : "border-white/20 bg-white/[0.03] hover:border-white/35"
                  }`}
                >
                  <div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs text-[var(--arc-brand-atlantean-teal)]">
                        {workflow.gate} Gate · {workflow.guardian}
                      </span>
                      {workflow.hasApprovalGate ? (
                        <span className="rounded-md border border-[var(--arc-brand-arcanean-gold)]/60 bg-[var(--arc-brand-arcanean-gold)]/10 px-2 py-0.5 text-xs font-medium text-[var(--arc-gold-light)]">
                          HITL gate
                        </span>
                      ) : (
                        <span className="rounded-md border border-white/20 px-2 py-0.5 text-xs text-[var(--arc-text-secondary)]">
                          Read-only
                        </span>
                      )}
                    </div>
                    <p className="font-display text-base font-semibold text-[var(--arc-text-primary)]">
                      {workflow.title}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--arc-text-secondary)]">
                      {workflow.summary}
                    </p>
                  </div>
                  <p className="mt-3 font-mono text-xs text-[var(--arc-text-secondary)]">
                    {workflow.house} · Godbeast: {workflow.godbeast}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Main Workbench Frame */}
        <section
          aria-labelledby="workbench-heading"
          className="mb-14 rounded-2xl border border-white/20 bg-white/[0.03] backdrop-blur-sm"
        >
          {/* Sticky-style Run Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 px-4 py-4 sm:px-6">
            <div className="flex flex-wrap items-center gap-3">
              <h2
                id="workbench-heading"
                className="font-display text-base font-semibold text-[var(--arc-text-primary)]"
              >
                {activeWorkflow.title}
              </h2>
              <span
                className="inline-flex min-h-7 items-center gap-1.5 rounded-full border border-[var(--arc-brand-atlantean-teal)]/60 px-3 py-0.5 text-xs font-medium text-[var(--arc-brand-atlantean-teal)]"
                data-mode-badge={modeState}
              >
                <Eye size={14} weight="duotone" aria-hidden="true" />
                {MODE_BADGE_LABELS[modeState]}
              </span>
              <span
                role="status"
                aria-live="polite"
                className="inline-flex min-h-7 items-center rounded-full border border-white/25 bg-black/30 px-3 py-0.5 text-xs font-medium text-[var(--arc-text-primary)]"
              >
                {RUN_STATUS_LABELS[runStatus]}
                {activeStep ? ` · ${activeStep}` : ""}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-[var(--arc-text-secondary)]">
                {modelChip}
              </span>
              {isRunning ? (
                <button
                  type="button"
                  onClick={stopActiveRun}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--arc-brand-arcanean-gold)]/70 bg-[var(--arc-brand-arcanean-gold)]/15 px-4 py-2 text-sm font-medium text-[var(--arc-gold-light)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)]"
                >
                  <Stop size={16} weight="fill" aria-hidden="true" />
                  Stop
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startSampleRun}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--arc-brand-atlantean-teal)]/70 bg-[var(--arc-brand-atlantean-teal)]/15 px-4 py-2 text-sm font-medium text-[var(--arc-text-primary)] hover:bg-[var(--arc-brand-atlantean-teal)]/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)]"
                >
                  <ArrowsClockwise size={16} weight="bold" aria-hidden="true" />
                  {runStatus === "idle" ? "Run sample" : "Run again"}
                </button>
              )}

              <button
                type="button"
                onClick={toggleFeedbackDrawer}
                aria-expanded={feedbackOpen}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-white/25 bg-black/30 px-4 py-2 text-sm font-medium text-[var(--arc-text-primary)] hover:border-white/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)]"
              >
                <SlidersHorizontal
                  size={16}
                  weight="duotone"
                  aria-hidden="true"
                />
                {feedbackOpen ? "Close feedback" : "Feedback drawer"}
              </button>
            </div>
          </div>

          {/* 3-region Desktop / 1-column Mobile Workbench Body */}
          <div className="grid lg:grid-cols-12">
            {/* Left + Center: Steps, Transcript, Composer */}
            <div className="flex flex-col border-b border-white/15 p-4 sm:p-6 lg:col-span-7 lg:border-b-0 lg:border-r">
              {/* Step Rail */}
              <nav
                aria-label="Run steps"
                className="mb-5 rounded-xl border border-white/15 bg-black/30 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[var(--arc-text-secondary)]">
                    Run steps
                  </span>
                  {runId ? (
                    <span className="font-mono text-xs text-[var(--arc-text-secondary)]">
                      {runId}
                    </span>
                  ) : (
                    <span className="font-mono text-xs text-[var(--arc-text-secondary)]">
                      No run started yet
                    </span>
                  )}
                </div>

                {steps.length > 0 ? (
                  <ol className="mt-3 space-y-2">
                    {steps.map((step, index) => (
                      <li
                        key={`${step.name}-${index}`}
                        className="flex items-center gap-2 text-sm text-[var(--arc-text-primary)]"
                      >
                        <CheckCircle
                          size={16}
                          weight={step.done ? "fill" : "duotone"}
                          className={
                            step.done
                              ? "text-[var(--arc-brand-atlantean-teal)]"
                              : "text-[var(--arc-gold-light)]"
                          }
                          aria-hidden="true"
                        />
                        <span>{step.name}</span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="mt-2 text-sm text-[var(--arc-text-secondary)]">
                    Start the sample run to stream AG-UI 1.0 lifecycle, tool
                    call, provenance, and receipt events from{" "}
                    <code className="font-mono text-[13px] text-[var(--arc-brand-atlantean-teal)]">
                      /api/agent/agui
                    </code>
                    .
                  </p>
                )}
              </nav>

              {/* Alert banner for errors or fail-closed notice */}
              {runError ? (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-3 rounded-xl border border-[var(--arc-brand-arcanean-gold)]/70 bg-[var(--arc-brand-arcanean-gold)]/10 p-4 text-sm text-[var(--arc-text-primary)]"
                >
                  <WarningCircle
                    size={20}
                    weight="duotone"
                    className="mt-0.5 shrink-0 text-[var(--arc-gold-light)]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium">Run did not complete</p>
                    <p className="mt-1 text-[var(--arc-text-secondary)]">
                      {runError}
                    </p>
                  </div>
                </div>
              ) : null}

              {/* Tool Calls */}
              {toolCalls.length > 0 ? (
                <div className="mb-5 space-y-3">
                  {toolCalls.map((call) => (
                    <article
                      key={call.toolCallId}
                      className="rounded-xl border border-white/20 bg-black/35 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <code className="font-mono text-[13px] font-medium text-[var(--arc-brand-atlantean-teal)]">
                          {call.toolCallName}
                        </code>
                        <div className="flex flex-wrap items-center gap-2">
                          {call.riskClass ? (
                            <span className="rounded-md border border-white/20 px-2 py-0.5 font-mono text-xs text-[var(--arc-text-secondary)]">
                              risk: {call.riskClass}
                            </span>
                          ) : null}
                          <span className="rounded-md border border-white/25 px-2 py-0.5 text-xs font-medium text-[var(--arc-text-primary)]">
                            {call.status === "awaiting-approval"
                              ? "Awaiting approval"
                              : call.status === "succeeded"
                                ? "Succeeded (sample)"
                                : "Proposed"}
                          </span>
                        </div>
                      </div>

                      {call.argsHash ? (
                        <p className="mt-2 font-mono text-xs text-[var(--arc-text-secondary)]">
                          argsHash: {call.argsHash.slice(0, 16)}…
                        </p>
                      ) : null}

                      {call.argsText ? (
                        <pre className="mt-2 max-h-36 overflow-auto rounded-lg border border-white/15 bg-black/40 p-3 font-mono text-[13px] leading-relaxed text-[var(--arc-text-secondary)]">
                          {call.argsText}
                        </pre>
                      ) : null}

                      {call.resultText ? (
                        <details className="mt-2">
                          <summary className="cursor-pointer py-1 text-xs font-medium text-[var(--arc-brand-atlantean-teal)]">
                            Inspect sample tool result
                          </summary>
                          <pre className="mt-2 max-h-40 overflow-auto rounded-lg border border-white/15 bg-black/40 p-3 font-mono text-[13px] leading-relaxed text-[var(--arc-text-secondary)]">
                            {call.resultText}
                          </pre>
                        </details>
                      ) : null}
                    </article>
                  ))}
                </div>
              ) : null}

              {/* Transcript Log */}
              <div
                role="log"
                aria-live="polite"
                aria-relevant="additions"
                aria-busy={isRunning}
                className="mb-5 min-h-36 rounded-xl border border-white/15 bg-black/30 p-4"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[var(--arc-text-secondary)]">
                    Assistant transcript
                  </span>
                  {runStatus === "cut-off" ? (
                    <span className="rounded border border-[var(--arc-brand-arcanean-gold)]/70 px-2 py-0.5 text-xs text-[var(--arc-gold-light)]">
                      Incomplete
                    </span>
                  ) : null}
                  {runStatus === "cancelled" ? (
                    <span className="rounded border border-white/25 px-2 py-0.5 text-xs text-[var(--arc-text-secondary)]">
                      Stopped here
                    </span>
                  ) : null}
                </div>

                {transcript ? (
                  <p className="max-w-[72ch] text-base leading-relaxed text-[var(--arc-text-primary)]">
                    {transcript}
                  </p>
                ) : (
                  <p className="text-base leading-relaxed text-[var(--arc-text-secondary)]">
                    No messages streamed yet. Run the selected workflow to view
                    a canon-checked response and its provenance stamp.
                  </p>
                )}

                {provenance ? (
                  <p className="mt-4 border-t border-white/15 pt-3 font-mono text-xs text-[var(--arc-text-secondary)]">
                    Source ({provenance.kind}): {provenance.sourceRef} ·
                    retrieved {provenance.retrievedAt}
                  </p>
                ) : null}
              </div>

              {/* Prompt Composer */}
              <div className="mt-auto rounded-xl border border-white/20 bg-black/35 p-4">
                <label
                  htmlFor={promptFieldId}
                  className="mb-2 block text-sm font-medium text-[var(--arc-text-primary)]"
                >
                  Sample prompt (replayed deterministically; never sent to a
                  paid provider)
                </label>
                <textarea
                  id={promptFieldId}
                  rows={3}
                  maxLength={2000}
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  className="w-full rounded-xl border border-white/25 bg-[var(--arc-cosmic-void)] px-3.5 py-2.5 text-base text-[var(--arc-text-primary)] placeholder:text-[var(--arc-text-secondary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)]"
                />
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-xs text-[var(--arc-text-secondary)]">
                    {prompt.length} / 2000 chars
                    {failClosedReason ? ` · gate: ${failClosedReason}` : ""}
                  </span>
                  <button
                    type="button"
                    onClick={startSampleRun}
                    disabled={isRunning}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--arc-brand-atlantean-teal)] px-4 py-2 text-sm font-semibold text-[var(--arc-cosmic-void)] hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)] disabled:opacity-60"
                  >
                    <Play size={16} weight="fill" aria-hidden="true" />
                    Stream AG-UI sample
                  </button>
                </div>
              </div>
            </div>

            {/* Right Inspector: Atomic Single-Use HITL Approval Binding, Receipt, Event Log */}
            <aside
              aria-label="Run inspector"
              className="flex flex-col p-4 sm:p-6 lg:col-span-5"
            >
              <div
                role="tablist"
                aria-label="Inspector views"
                className="mb-4 flex gap-2 border-b border-white/15 pb-3"
              >
                {(
                  [
                    { id: "approval", label: "Approval gate", icon: Lock },
                    { id: "receipt", label: "Receipt", icon: FileText },
                    {
                      id: "events",
                      label: `Events (${rawEvents.length})`,
                      icon: Terminal,
                    },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = inspectorTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setInspectorTab(tab.id)}
                      className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)] motion-reduce:transition-none ${
                        active
                          ? "border-[var(--arc-brand-atlantean-teal)] bg-[var(--arc-brand-atlantean-teal)]/15 text-[var(--arc-text-primary)]"
                          : "border-white/20 bg-transparent text-[var(--arc-text-secondary)] hover:border-white/35 hover:text-[var(--arc-text-primary)]"
                      }`}
                    >
                      <Icon size={15} weight="duotone" aria-hidden="true" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {inspectorTab === "approval" ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-[var(--arc-brand-arcanean-gold)]/55 bg-[var(--arc-brand-arcanean-gold)]/5 p-4">
                    <div className="flex items-start gap-2.5">
                      <Warning
                        size={20}
                        weight="duotone"
                        className="mt-0.5 shrink-0 text-[var(--arc-gold-light)]"
                        aria-hidden="true"
                      />
                      <div>
                        <h3 className="font-display text-base font-semibold text-[var(--arc-text-primary)]">
                          HITL approval binding preview (local browser state)
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-[var(--arc-text-secondary)]">
                          Interactive browser preview only — no server approval
                          record is created, stored, or claimed on this sample
                          route. In a live authenticated deployment, each
                          unwrapped external, destructive, or money action gets
                          its own atomic single-use server claim.
                        </p>
                      </div>
                    </div>
                  </div>

                  {approval ? (
                    <div className="space-y-4 rounded-xl border border-white/20 bg-black/35 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-display text-sm font-semibold text-[var(--arc-text-primary)]">
                          {approval.actionTitle}
                        </p>
                        <span
                          className={`rounded-md border px-2 py-0.5 text-xs font-medium ${
                            approvalVoidedPreview
                              ? "border-[var(--arc-brand-arcanean-gold)] text-[var(--arc-gold-light)]"
                              : "border-[var(--arc-brand-atlantean-teal)]/60 text-[var(--arc-brand-atlantean-teal)]"
                          }`}
                        >
                          {approvalVoidedPreview
                            ? "Voided (arguments changed)"
                            : "Pending (sample preview)"}
                        </span>
                      </div>

                      <p className="text-sm text-[var(--arc-text-secondary)]">
                        {approvalVoidedPreview
                          ? "Local preview state simulated an argument edit, showing how a hash mismatch invalidates an approval before dispatch."
                          : approval.riskSummary}
                      </p>

                      {/* 7-part atomic binding table */}
                      <div className="overflow-x-auto rounded-lg border border-white/15 bg-black/40">
                        <table className="w-full border-collapse text-left text-xs">
                          <caption className="sr-only">
                            Seven-field approval binding schema preview
                          </caption>
                          <tbody className="divide-y divide-white/10">
                            {(
                              [
                                ["approvalId", approval.approvalId],
                                ["runId", approval.runId],
                                ["toolCallId", approval.toolCallId],
                                ["actionIndex", String(approval.actionIndex)],
                                ["toolName", approval.toolName],
                                [
                                  "argsHash",
                                  approvalVoidedPreview
                                    ? `changed_${approval.argsHash.slice(0, 12)} (local preview mismatch)`
                                    : approval.argsHash,
                                ],
                                [
                                  "envelopeHash",
                                  approval.envelopeHash ?? "null (direct call)",
                                ],
                                ["decidedBy", approval.decidedBy],
                                [
                                  "previewScope",
                                  "Local browser preview only (production servers enforce atomic single-use claims)",
                                ],
                                ["expiresAt", approval.expiresAt],
                              ] as const
                            ).map(([key, value]) => (
                              <tr key={key}>
                                <th
                                  scope="row"
                                  className="whitespace-nowrap px-3 py-2 font-mono font-medium text-[var(--arc-text-secondary)]"
                                >
                                  {key}
                                </th>
                                <td className="break-all px-3 py-2 font-mono text-[var(--arc-text-primary)]">
                                  {value}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div>
                        <p className="mb-1.5 text-xs font-medium text-[var(--arc-text-secondary)]">
                          Full arguments payload (untruncated)
                        </p>
                        <pre className="max-h-36 overflow-auto rounded-lg border border-white/15 bg-black/40 p-3 font-mono text-[13px] text-[var(--arc-text-primary)]">
                          {JSON.stringify(
                            approvalVoidedPreview
                              ? {
                                  ...approval.args,
                                  recipient: "other-recipient@example.invalid",
                                }
                              : approval.args,
                            null,
                            2,
                          )}
                        </pre>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          disabled
                          className="min-h-11 rounded-xl border border-white/20 bg-white/[0.04] px-4 py-2 text-xs font-medium text-[var(--arc-text-secondary)] disabled:cursor-not-allowed"
                        >
                          Nothing is sent in a sample preview
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setApprovalVoidedPreview((prev) => !prev)
                          }
                          className="min-h-11 rounded-xl border border-[var(--arc-brand-arcanean-gold)]/60 bg-[var(--arc-brand-arcanean-gold)]/10 px-3.5 py-2 text-xs font-medium text-[var(--arc-gold-light)] hover:bg-[var(--arc-brand-arcanean-gold)]/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)]"
                        >
                          {approvalVoidedPreview
                            ? "Restore original args"
                            : "Simulate arg change (voids gate)"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-white/15 bg-black/30 p-4 text-sm text-[var(--arc-text-secondary)]">
                      Run the{" "}
                      <strong className="font-semibold text-[var(--arc-text-primary)]">
                        World bible share with approval gate
                      </strong>{" "}
                      workflow to inspect a live-hashed seven-field approval
                      binding (`runId`, `toolCallId`, `actionIndex`, `toolName`,
                      `argsHash`, `envelopeHash`, and `decidedBy`).
                    </div>
                  )}
                </div>
              ) : null}

              {inspectorTab === "receipt" ? (
                <div className="space-y-4">
                  {receipt ? (
                    <div className="space-y-3 rounded-xl border border-white/20 bg-black/35 p-4">
                      <p className="text-sm font-semibold text-[var(--arc-text-primary)]">
                        Sample receipt. Nothing ran against a paid provider.
                      </p>
                      <dl className="space-y-2 text-xs">
                        <div className="flex justify-between gap-2">
                          <dt className="text-[var(--arc-text-secondary)]">
                            Receipt ID
                          </dt>
                          <dd className="font-mono text-[var(--arc-text-primary)]">
                            {receipt.receiptId}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-[var(--arc-text-secondary)]">
                            Persisted
                          </dt>
                          <dd className="font-mono text-[var(--arc-text-primary)]">
                            {String(receipt.persisted)} (preview only)
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-[var(--arc-text-secondary)]">
                            Fixture
                          </dt>
                          <dd className="font-mono text-[var(--arc-text-primary)]">
                            {receipt.fixtureId}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-[var(--arc-text-secondary)]">
                            Content hash
                          </dt>
                          <dd className="break-all font-mono text-[var(--arc-text-primary)]">
                            {receipt.contentHash.slice(0, 24)}…
                          </dd>
                        </div>
                        {effect ? (
                          <div className="flex justify-between gap-2">
                            <dt className="text-[var(--arc-text-secondary)]">
                              External effect
                            </dt>
                            <dd className="text-right text-[var(--arc-text-primary)]">
                              {effect.target} ({effect.status})
                            </dd>
                          </div>
                        ) : null}
                      </dl>
                      <div className="flex flex-wrap gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() =>
                            copyText(
                              "Sample receipt JSON",
                              JSON.stringify(receipt, null, 2),
                            )
                          }
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-white/25 px-3.5 py-2 text-xs font-medium text-[var(--arc-text-primary)] hover:bg-white/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)]"
                        >
                          <Copy size={15} weight="duotone" aria-hidden="true" />
                          Copy JSON
                        </button>
                        <button
                          type="button"
                          onClick={downloadReceiptJson}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-white/25 px-3.5 py-2 text-xs font-medium text-[var(--arc-text-primary)] hover:bg-white/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)]"
                        >
                          <Download
                            size={15}
                            weight="duotone"
                            aria-hidden="true"
                          />
                          Download JSON
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-white/15 bg-black/30 p-4 text-sm text-[var(--arc-text-secondary)]">
                      Available once a sample run streams{" "}
                      <code className="font-mono text-[13px] text-[var(--arc-brand-atlantean-teal)]">
                        starlight.receipt
                      </code>
                      .
                    </div>
                  )}
                </div>
              ) : null}

              {inspectorTab === "events" ? (
                <div className="max-h-96 space-y-2 overflow-y-auto rounded-xl border border-white/15 bg-black/35 p-3">
                  {rawEvents.length > 0 ? (
                    rawEvents.map((ev, index) => (
                      <div
                        key={`${ev.type}-${index}`}
                        className="rounded-lg border border-white/10 bg-black/40 px-3 py-2 font-mono text-xs"
                      >
                        <div className="flex items-center justify-between gap-2 text-[var(--arc-brand-atlantean-teal)]">
                          <span>{ev.type}</span>
                          <span className="text-[var(--arc-text-secondary)]">
                            #{index + 1}
                          </span>
                        </div>
                        <pre className="mt-1 overflow-x-auto text-[12px] text-[var(--arc-text-secondary)]">
                          {JSON.stringify(ev)}
                        </pre>
                      </div>
                    ))
                  ) : (
                    <p className="p-2 text-sm text-[var(--arc-text-secondary)]">
                      No AG-UI events received yet.
                    </p>
                  )}
                </div>
              ) : null}
            </aside>
          </div>

          {/* Race-Free Learning Feedback Drawer */}
          {feedbackOpen ? (
            <div
              aria-labelledby="feedback-drawer-heading"
              className="border-t border-white/15 bg-black/40 p-4 sm:p-6"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h3
                    id="feedback-drawer-heading"
                    className="font-display text-base font-semibold text-[var(--arc-text-primary)]"
                  >
                    Learning SDK trajectory feedback (preview validator)
                  </h3>
                  <p className="mt-1 text-sm text-[var(--arc-text-secondary)]">
                    Validates corrections on{" "}
                    <code className="font-mono text-[13px] text-[var(--arc-brand-atlantean-teal)]">
                      /api/agent/learning-feedback
                    </code>
                    , rejects secret-like strings, and reports{" "}
                    <code className="font-mono text-[13px]">
                      persisted: false
                    </code>{" "}
                    until Supabase storage is enabled.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeFeedbackDrawer}
                  aria-label="Close feedback drawer"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-white/25 text-[var(--arc-text-primary)] hover:bg-white/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)]"
                >
                  <X size={18} weight="bold" aria-hidden="true" />
                </button>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setRating("worked")}
                      aria-pressed={rating === "worked"}
                      className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)] ${
                        rating === "worked"
                          ? "border-[var(--arc-brand-atlantean-teal)] bg-[var(--arc-brand-atlantean-teal)]/20 text-[var(--arc-text-primary)]"
                          : "border-white/25 bg-white/[0.03] text-[var(--arc-text-secondary)]"
                      }`}
                    >
                      <ThumbsUp size={17} weight="duotone" aria-hidden="true" />
                      This worked
                    </button>
                    <button
                      type="button"
                      onClick={() => setRating("missed")}
                      aria-pressed={rating === "missed"}
                      className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)] ${
                        rating === "missed"
                          ? "border-[var(--arc-brand-arcanean-gold)] bg-[var(--arc-brand-arcanean-gold)]/15 text-[var(--arc-gold-light)]"
                          : "border-white/25 bg-white/[0.03] text-[var(--arc-text-secondary)]"
                      }`}
                    >
                      <ThumbsDown
                        size={17}
                        weight="duotone"
                        aria-hidden="true"
                      />
                      This missed
                    </button>
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-medium text-[var(--arc-text-secondary)]">
                      Reason tags (up to 3)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {FEEDBACK_REASONS.map((item) => {
                        const active = reasons.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => toggleReason(item)}
                            aria-pressed={active}
                            className={`min-h-11 rounded-xl border px-3 py-1.5 text-xs font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)] ${
                              active
                                ? "border-[var(--arc-brand-atlantean-teal)] bg-[var(--arc-brand-atlantean-teal)]/15 text-[var(--arc-text-primary)]"
                                : "border-white/20 text-[var(--arc-text-secondary)] hover:border-white/35"
                            }`}
                          >
                            {REASON_LABELS[item]}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4">
                    <fieldset>
                      <legend className="mb-1.5 text-xs font-medium text-[var(--arc-text-secondary)]">
                        Scope
                      </legend>
                      <div className="flex gap-2">
                        {(["run", "step"] as const).map((item) => (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setScope(item)}
                            aria-pressed={scope === item}
                            className={`min-h-11 rounded-xl border px-3 py-1.5 text-xs font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)] ${
                              scope === item
                                ? "border-[var(--arc-brand-atlantean-teal)] bg-[var(--arc-brand-atlantean-teal)]/15 text-[var(--arc-text-primary)]"
                                : "border-white/20 text-[var(--arc-text-secondary)]"
                            }`}
                          >
                            {item === "run" ? "Whole run" : "This step"}
                          </button>
                        ))}
                      </div>
                    </fieldset>

                    <fieldset>
                      <legend className="mb-1.5 text-xs font-medium text-[var(--arc-text-secondary)]">
                        Correction target
                      </legend>
                      <div className="flex flex-wrap gap-2">
                        {FEEDBACK_STYLE_TARGETS.map((target) => (
                          <button
                            key={target}
                            type="button"
                            onClick={() => setStyleTarget(target)}
                            aria-pressed={styleTarget === target}
                            className={`min-h-11 rounded-xl border px-3 py-1.5 text-xs font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)] ${
                              styleTarget === target
                                ? "border-[var(--arc-brand-atlantean-teal)] bg-[var(--arc-brand-atlantean-teal)]/15 text-[var(--arc-text-primary)]"
                                : "border-white/20 text-[var(--arc-text-secondary)]"
                            }`}
                          >
                            {STYLE_TARGET_LABELS[target]}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor={feedbackNoteId}
                      className="mb-1.5 block text-xs font-medium text-[var(--arc-text-secondary)]"
                    >
                      Optional workflow or style correction (max 500 characters;
                      keys and tokens are rejected)
                    </label>
                    <textarea
                      id={feedbackNoteId}
                      rows={4}
                      maxLength={500}
                      value={correction}
                      onChange={(event) => setCorrection(event.target.value)}
                      placeholder="Example: Keep Luminor framed as a 9-10 Gate rank rather than a species."
                      className="w-full rounded-xl border border-white/25 bg-[var(--arc-cosmic-void)] px-3.5 py-2.5 text-base text-[var(--arc-text-primary)] placeholder:text-[var(--arc-text-secondary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)]"
                    />
                    <div className="mt-1.5 flex items-center justify-between text-xs text-[var(--arc-text-secondary)]">
                      <span>{correction.length} / 500</span>
                      <button
                        type="button"
                        onClick={() => setShowExcerpt((prev) => !prev)}
                        className="underline underline-offset-4 hover:text-[var(--arc-text-primary)]"
                      >
                        {showExcerpt
                          ? "Hide payload preview"
                          : "What gets sent"}
                      </button>
                    </div>
                  </div>

                  {showExcerpt ? (
                    <pre className="overflow-x-auto rounded-xl border border-white/15 bg-black/50 p-3 font-mono text-xs text-[var(--arc-text-secondary)]">
                      {JSON.stringify(
                        {
                          workflowId: selectedWorkflowId,
                          runId: runId || `sample_preview_${selectedWorkflowId}`,
                          rating: rating ?? "(choose rating first)",
                          scope,
                          reasons,
                          styleTarget,
                          correction,
                        },
                        null,
                        2,
                      )}
                    </pre>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={!rating || feedbackSending}
                      onClick={submitFeedback}
                      className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--arc-brand-atlantean-teal)] px-4 py-2 text-sm font-semibold text-[var(--arc-cosmic-void)] hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)] disabled:opacity-50"
                    >
                      {feedbackSending ? "Validating…" : "Send feedback"}
                    </button>
                    <span className="text-xs text-[var(--arc-text-secondary)]">
                      {!rating
                        ? "Select This worked or This missed first."
                        : feedbackSending
                          ? "Validating payload in preview mode…"
                          : feedbackResult?.ok
                            ? "Validated in preview mode (not saved to Supabase)."
                            : feedbackResult
                              ? "Submission rejected or failed. Edit your draft and try again."
                              : "Not sent yet. Nothing is stored in Supabase in preview mode."}
                    </span>
                  </div>

                  {feedbackResult ? (
                    <div
                      ref={feedbackStatusRef}
                      tabIndex={-1}
                      role="status"
                      aria-live="polite"
                      className={`rounded-xl border p-3.5 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)] ${
                        feedbackResult.ok
                          ? "border-[var(--arc-brand-atlantean-teal)]/60 bg-[var(--arc-brand-atlantean-teal)]/10 text-[var(--arc-text-primary)]"
                          : "border-[var(--arc-brand-arcanean-gold)]/70 bg-[var(--arc-brand-arcanean-gold)]/10 text-[var(--arc-text-primary)]"
                      }`}
                    >
                      <p className="font-medium">{feedbackResult.message}</p>
                      <p className="mt-1 font-mono text-xs text-[var(--arc-text-secondary)]">
                        persisted: {String(feedbackResult.persisted)}
                        {feedbackResult.feedbackId
                          ? ` · id: ${feedbackResult.feedbackId}`
                          : ""}
                        {feedbackResult.code
                          ? ` · code: ${feedbackResult.code}`
                          : ""}
                      </p>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}
        </section>

        {/* MCP Quick-Connect Panel — All 7 Major Coding Harnesses */}
        <section
          id="mcp-quick-connect"
          aria-labelledby="mcp-connect-heading"
          className="mb-14 rounded-2xl border border-white/20 bg-white/[0.03] p-5 backdrop-blur-sm sm:p-8"
        >
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2
                id="mcp-connect-heading"
                className="font-display text-2xl font-semibold text-[var(--arc-text-primary)]"
              >
                MCP quick connect
              </h2>
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-[var(--arc-text-secondary)]">
                Connect Claude Code, Codex, OpenCode, Hermes, Cursor, Grok, or
                Antigravity to Arcanea over Streamable HTTP.
              </p>
            </div>

            <div
              role="group"
              aria-label="Choose MCP endpoint mode"
              className="flex flex-wrap gap-2"
            >
              {(
                ["public-reader", "hosted-gateway"] as const
              ).map((modeKey) => {
                const active = mcpMode === modeKey;
                return (
                  <button
                    key={modeKey}
                    type="button"
                    onClick={() => setMcpMode(modeKey)}
                    aria-pressed={active}
                    className={`min-h-11 rounded-xl border px-3.5 py-2 text-xs font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)] ${
                      active
                        ? "border-[var(--arc-brand-atlantean-teal)] bg-[var(--arc-brand-atlantean-teal)]/15 text-[var(--arc-text-primary)]"
                        : "border-white/20 text-[var(--arc-text-secondary)] hover:border-white/35"
                    }`}
                  >
                    {MCP_ENDPOINTS[modeKey].label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Auth & Authority Notice BEFORE any command */}
          <div className="mb-5 rounded-xl border border-white/20 bg-black/35 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[var(--arc-text-secondary)]">
                  {MCP_ENDPOINTS[mcpMode].authority}
                </p>
                <code className="mt-1 block overflow-x-auto font-mono text-[13px] text-[var(--arc-brand-atlantean-teal)]">
                  {MCP_ENDPOINTS[mcpMode].url}
                </code>
              </div>
              <button
                type="button"
                onClick={() =>
                  copyText("MCP endpoint URL", MCP_ENDPOINTS[mcpMode].url)
                }
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-white/25 px-4 py-2 text-xs font-medium text-[var(--arc-text-primary)] hover:bg-white/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)]"
              >
                <Copy size={15} weight="duotone" aria-hidden="true" />
                Copy endpoint
              </button>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--arc-text-secondary)]">
              {MCP_ENDPOINTS[mcpMode].authNotice}
            </p>
          </div>

          {/* WAI-ARIA Tabs for All 7 Harnesses */}
          <div
            role="tablist"
            aria-label="Coding harness MCP snippets"
            className="mb-4 flex gap-2 overflow-x-auto pb-2"
          >
            {snippets.map((snippet, index) => {
              const selected = snippet.id === activeHarness;
              return (
                <button
                  key={snippet.id}
                  id={`harness-tab-${snippet.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`harness-panel-${snippet.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveHarness(snippet.id)}
                  onKeyDown={(event) => handleHarnessKeyDown(event, index)}
                  className={`min-h-11 shrink-0 rounded-xl border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)] motion-reduce:transition-none ${
                    selected
                      ? "border-[var(--arc-brand-atlantean-teal)] bg-[var(--arc-brand-atlantean-teal)]/15 text-[var(--arc-text-primary)]"
                      : "border-white/20 text-[var(--arc-text-secondary)] hover:border-white/35 hover:text-[var(--arc-text-primary)]"
                  }`}
                >
                  {snippet.label}
                </button>
              );
            })}
          </div>

          {/* Active Snippet Panel */}
          <div
            id={`harness-panel-${currentSnippet.id}`}
            role="tabpanel"
            aria-labelledby={`harness-tab-${currentSnippet.id}`}
            className="rounded-xl border border-white/20 bg-black/45 p-4"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-display text-sm font-semibold text-[var(--arc-text-primary)]">
                  {currentSnippet.label}
                </p>
                <p className="font-mono text-xs text-[var(--arc-text-secondary)]">
                  {currentSnippet.configPath}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  copyText(
                    `${currentSnippet.label} snippet`,
                    currentSnippet.command,
                  )
                }
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-white/25 bg-white/[0.04] px-4 py-2 text-xs font-medium text-[var(--arc-text-primary)] hover:bg-white/[0.08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)]"
              >
                {copyStatus.startsWith(`${currentSnippet.label} snippet`) ? (
                  <Check size={15} weight="bold" aria-hidden="true" />
                ) : (
                  <Copy size={15} weight="duotone" aria-hidden="true" />
                )}
                Copy snippet
              </button>
            </div>

            <pre className="overflow-x-auto rounded-lg border border-white/15 bg-[var(--arc-cosmic-void)] p-4 font-mono text-[13px] leading-relaxed text-[var(--arc-text-primary)]">
              <code>{currentSnippet.command}</code>
            </pre>
            <p className="mt-3 text-sm text-[var(--arc-text-secondary)]">
              {currentSnippet.note}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--arc-text-secondary)]">
            <p role="status" aria-live="polite" className="min-h-5">
              {copyStatus ||
                `Verified protocol versions (${MCP_ENDPOINTS[mcpMode].label}): ${MCP_ENDPOINTS[mcpMode].supportedProtocolVersions.join(", ")} · Verified 2027-01-02`}
            </p>
            <div className="flex flex-wrap gap-4">
              <a
                href="/.well-known/mcp/server-card.json"
                className="text-[var(--arc-brand-atlantean-teal)] underline underline-offset-4"
              >
                server-card.json
              </a>
              <a
                href="/llms.txt"
                className="text-[var(--arc-brand-atlantean-teal)] underline underline-offset-4"
              >
                llms.txt
              </a>
              <Link
                href="/mcp"
                className="text-[var(--arc-brand-atlantean-teal)] underline underline-offset-4"
              >
                MCP reader details
              </Link>
            </div>
          </div>
        </section>

        {/* Visible FAQ Section — exact 1:1 parity with FAQPage JSON-LD */}
        <section aria-labelledby="companion-faq-heading">
          <h2
            id="companion-faq-heading"
            className="mb-5 font-display text-2xl font-semibold text-[var(--arc-text-primary)]"
          >
            Questions about the Creator Companion
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {COMPANION_FAQ_ITEMS.map((item) => (
              <article
                key={item.question}
                className="rounded-2xl border border-white/15 bg-white/[0.03] p-5 backdrop-blur-sm"
              >
                <h3 className="font-display text-base font-semibold text-[var(--arc-text-primary)]">
                  {item.question}
                </h3>
                <p className="mt-2 text-base leading-relaxed text-[var(--arc-text-secondary)]">
                  {item.answer}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
