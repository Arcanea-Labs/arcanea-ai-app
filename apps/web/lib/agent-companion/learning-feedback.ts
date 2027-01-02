import { randomUUID } from "node:crypto";
import { detectSecretFindings, type SecretFinding } from "./secrets";
import {
  FEEDBACK_RATINGS,
  FEEDBACK_REASONS,
  FEEDBACK_SCOPES,
  FEEDBACK_STYLE_TARGETS,
  type FeedbackRating,
  type FeedbackReason,
  type FeedbackScope,
  type FeedbackStyleTarget,
} from "./companion-types";

export {
  FEEDBACK_RATINGS,
  FEEDBACK_REASONS,
  FEEDBACK_SCOPES,
  FEEDBACK_STYLE_TARGETS,
  type FeedbackRating,
  type FeedbackReason,
  type FeedbackScope,
  type FeedbackStyleTarget,
};

export interface ValidatedLearningFeedback {
  readonly ok: true;
  readonly persisted: false;
  readonly storageState: "preview-only";
  readonly feedbackId: string;
  readonly workflowId: string;
  readonly runId: string;
  readonly rating: FeedbackRating;
  readonly scope: FeedbackScope;
  readonly reasons: readonly FeedbackReason[];
  readonly styleTarget: FeedbackStyleTarget;
  readonly correctionLength: number;
  readonly receivedAt: string;
  readonly message: string;
}

export interface RejectedLearningFeedback {
  readonly ok: false;
  readonly persisted: false;
  readonly status: 400 | 422;
  readonly code: "INVALID_FEEDBACK_PAYLOAD" | "SECRET_LIKE_INPUT_REJECTED";
  readonly message: string;
  readonly redacted?: true;
  readonly findings?: readonly SecretFinding[];
}

export type LearningFeedbackResult =
  | ValidatedLearningFeedback
  | RejectedLearningFeedback;

const WORKFLOW_ID_RE = /^[a-z0-9][a-z0-9_-]{0,63}$/;
const RUN_ID_RE = /^[a-zA-Z0-9][a-zA-Z0-9_.-]{1,127}$/;

const VALID_RATINGS = new Set<string>(FEEDBACK_RATINGS);
const VALID_SCOPES = new Set<string>(FEEDBACK_SCOPES);
const VALID_REASONS = new Set<string>(FEEDBACK_REASONS);
const VALID_STYLE_TARGETS = new Set<string>(FEEDBACK_STYLE_TARGETS);

export function validateLearningFeedback(
  raw: unknown,
  now: Date = new Date(),
): LearningFeedbackResult {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      ok: false,
      persisted: false,
      status: 400,
      code: "INVALID_FEEDBACK_PAYLOAD",
      message: "Feedback payload must be a JSON object.",
    };
  }

  const record = raw as Record<string, unknown>;

  if (typeof record.workflowId !== "string") {
    return {
      ok: false,
      persisted: false,
      status: 400,
      code: "INVALID_FEEDBACK_PAYLOAD",
      message: "workflowId must be a string.",
    };
  }
  const workflowId = record.workflowId.trim();

  if (typeof record.runId !== "string") {
    return {
      ok: false,
      persisted: false,
      status: 400,
      code: "INVALID_FEEDBACK_PAYLOAD",
      message: "runId must be a string.",
    };
  }
  const runId = record.runId.trim();

  if (typeof record.rating !== "string") {
    return {
      ok: false,
      persisted: false,
      status: 400,
      code: "INVALID_FEEDBACK_PAYLOAD",
      message: 'rating must be "worked" or "missed".',
    };
  }
  const rating = record.rating;

  // Reject invalid types on optional fields instead of silently falling back to defaults.
  if (record.scope !== undefined && typeof record.scope !== "string") {
    return {
      ok: false,
      persisted: false,
      status: 400,
      code: "INVALID_FEEDBACK_PAYLOAD",
      message: 'scope must be "run" or "step" when provided.',
    };
  }
  const scope = record.scope ?? "run";

  if (
    record.styleTarget !== undefined &&
    typeof record.styleTarget !== "string"
  ) {
    return {
      ok: false,
      persisted: false,
      status: 400,
      code: "INVALID_FEEDBACK_PAYLOAD",
      message:
        'styleTarget must be "canon", "voice", "visual", or "workflow" when provided.',
    };
  }
  const styleTarget = record.styleTarget ?? "workflow";

  if (
    record.correction !== undefined &&
    typeof record.correction !== "string"
  ) {
    return {
      ok: false,
      persisted: false,
      status: 400,
      code: "INVALID_FEEDBACK_PAYLOAD",
      message: "correction must be a string when provided.",
    };
  }
  const correction = (record.correction ?? "").trim();

  if (!WORKFLOW_ID_RE.test(workflowId)) {
    return {
      ok: false,
      persisted: false,
      status: 400,
      code: "INVALID_FEEDBACK_PAYLOAD",
      message: "workflowId must be a lowercase slug (1-64 characters).",
    };
  }

  if (!RUN_ID_RE.test(runId)) {
    return {
      ok: false,
      persisted: false,
      status: 400,
      code: "INVALID_FEEDBACK_PAYLOAD",
      message: "runId must be a valid run identifier (2-128 characters).",
    };
  }

  if (!VALID_RATINGS.has(rating)) {
    return {
      ok: false,
      persisted: false,
      status: 400,
      code: "INVALID_FEEDBACK_PAYLOAD",
      message: 'rating must be "worked" or "missed".',
    };
  }

  if (!VALID_SCOPES.has(scope)) {
    return {
      ok: false,
      persisted: false,
      status: 400,
      code: "INVALID_FEEDBACK_PAYLOAD",
      message: 'scope must be "run" or "step".',
    };
  }

  if (!VALID_STYLE_TARGETS.has(styleTarget)) {
    return {
      ok: false,
      persisted: false,
      status: 400,
      code: "INVALID_FEEDBACK_PAYLOAD",
      message: 'styleTarget must be "canon", "voice", "visual", or "workflow".',
    };
  }

  if (correction.length > 500) {
    return {
      ok: false,
      persisted: false,
      status: 400,
      code: "INVALID_FEEDBACK_PAYLOAD",
      message: "correction must be 500 characters or fewer.",
    };
  }

  let reasons: FeedbackReason[] = [];
  if (record.reasons !== undefined) {
    if (!Array.isArray(record.reasons) || record.reasons.length > 3) {
      return {
        ok: false,
        persisted: false,
        status: 400,
        code: "INVALID_FEEDBACK_PAYLOAD",
        message: "reasons must be an array of at most 3 allowed reason codes.",
      };
    }
    const deduped = new Set<FeedbackReason>();
    for (const item of record.reasons) {
      if (typeof item !== "string" || !VALID_REASONS.has(item)) {
        return {
          ok: false,
          persisted: false,
          status: 400,
          code: "INVALID_FEEDBACK_PAYLOAD",
          message: "reasons contains an unsupported reason code.",
        };
      }
      deduped.add(item as FeedbackReason);
    }
    reasons = Array.from(deduped);
  }

  // Reject credential-like input across every text field; never echo raw input.
  const combinedForScan = [workflowId, runId, correction, ...reasons].join(
    "\n",
  );
  const findings = detectSecretFindings(combinedForScan);
  if (findings.length > 0) {
    return {
      ok: false,
      persisted: false,
      status: 422,
      code: "SECRET_LIKE_INPUT_REJECTED",
      message:
        "Feedback contains text that looks like a secret or credential and was rejected. Remove the sensitive string before submitting.",
      redacted: true,
      findings,
    };
  }

  const receivedAt = now.toISOString();
  const feedbackId = `preview_${randomUUID().replace(/-/g, "").slice(0, 12)}`;

  return {
    ok: true,
    persisted: false,
    storageState: "preview-only",
    feedbackId,
    workflowId,
    runId,
    rating: rating as FeedbackRating,
    scope: scope as FeedbackScope,
    reasons,
    styleTarget: styleTarget as FeedbackStyleTarget,
    correctionLength: correction.length,
    receivedAt,
    message:
      "Feedback validated in preview mode. Not saved to Supabase — persistence is currently disabled on this surface.",
  };
}
