export type CompanionWorkflowId =
  | "canon-check"
  | "character-sheet"
  | "world-publish-gate";

export type RiskClass =
  | "read"
  | "write-private"
  | "external-send"
  | "destructive"
  | "money";

export interface CompanionWorkflowSummary {
  readonly id: CompanionWorkflowId;
  readonly title: string;
  readonly gate: string;
  readonly guardian: string;
  readonly godbeast: string;
  readonly house: string;
  readonly summary: string;
  readonly defaultPrompt: string;
  readonly hasApprovalGate: boolean;
}

export interface ApprovalBinding {
  readonly approvalId: string;
  readonly status:
    | "pending"
    | "approved"
    | "consumed"
    | "rejected"
    | "expired"
    | "voided"
    | "staged";
  readonly runId: string;
  readonly toolCallId: string;
  readonly actionIndex: number;
  readonly toolName: string;
  readonly args: Record<string, unknown>;
  readonly argsHash: string;
  readonly envelopeHash: string | null;
  readonly riskClass: RiskClass;
  readonly decidedBy: string;
  readonly singleUse: true;
  readonly expiresAt: string;
  readonly actionTitle: string;
  readonly riskSummary: string;
  readonly effectPreview: string;
}

export interface AguiEvent {
  readonly type: string;
  readonly timestamp: number;
  readonly [key: string]: unknown;
}

export const COMPANION_WORKFLOWS: readonly CompanionWorkflowSummary[] = [
  {
    id: "canon-check",
    title: "Canon continuity check",
    gate: "Sight",
    guardian: "Lyria",
    godbeast: "Yumiko",
    house: "House Lumina",
    summary:
      "Check a chapter excerpt against Arcanea's Ten Gates, Guardians, Godbeasts, and Primordial Duality.",
    defaultPrompt:
      "Verify this scene set near the Foundation Gate where a House Terra apprentice invokes Lyssandria and Kaelith, and confirm Nero is framed as fertile potential rather than evil.",
    hasApprovalGate: false,
  },
  {
    id: "character-sheet",
    title: "House Aqualis character dossier",
    gate: "Flow",
    guardian: "Leyla",
    godbeast: "Veloura",
    house: "House Aqualis",
    summary:
      "Draft a structured character sheet grounded in Water element traits, Academy House lineage, and Magic Rank progression.",
    defaultPrompt:
      "Create a character dossier for a House Aqualis Mage who has opened four Gates and studies Flow under Leyla's lineage without inventing new species or ranks.",
    hasApprovalGate: false,
  },
  {
    id: "world-publish-gate",
    title: "World bible share with approval gate",
    gate: "Voice",
    guardian: "Alera",
    godbeast: "Otome",
    house: "House Synthesis",
    summary:
      "Preview an envelope-unwrapped external share action bound to exact arguments hash, envelope hash, and single-use human approval.",
    defaultPrompt:
      "Prepare a Markdown export of my Veldoria world notes and stage a notification to one collaborator for explicit approval before sending.",
    hasApprovalGate: true,
  },
] as const;

const WORKFLOW_IDS = new Set<string>(COMPANION_WORKFLOWS.map((w) => w.id));

export function isCompanionWorkflowId(
  value: unknown,
): value is CompanionWorkflowId {
  return typeof value === "string" && WORKFLOW_IDS.has(value);
}

export const FEEDBACK_RATINGS = ["worked", "missed"] as const;
export type FeedbackRating = (typeof FEEDBACK_RATINGS)[number];

export const FEEDBACK_SCOPES = ["run", "step"] as const;
export type FeedbackScope = (typeof FEEDBACK_SCOPES)[number];

export const FEEDBACK_REASONS = [
  "wrong-tool",
  "wrong-arguments",
  "stopped-early",
  "canon-mismatch",
  "style-drift",
  "too-slow",
  "other",
] as const;
export type FeedbackReason = (typeof FEEDBACK_REASONS)[number];

export const FEEDBACK_STYLE_TARGETS = [
  "canon",
  "voice",
  "visual",
  "workflow",
] as const;
export type FeedbackStyleTarget = (typeof FEEDBACK_STYLE_TARGETS)[number];
