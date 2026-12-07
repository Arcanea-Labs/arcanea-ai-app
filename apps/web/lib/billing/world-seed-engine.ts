import {
  ACTION_COSTS,
  CREDIT_PACKS,
  PLANS,
  WELCOME_CREDITS,
  formatEuro,
  getPlan,
  type ActionId,
  type CreditPack,
  type Plan,
} from "./catalog";

export type CanonElement = "Fire" | "Water" | "Earth" | "Wind" | "Void";
export type WorldMedium = "novel" | "game" | "lore-bible" | "soundtrack";

export interface ElementMeta {
  id: CanonElement;
  aspect: string;
  principle: string;
  tensionCue: string;
}

export const CANON_ELEMENTS: readonly ElementMeta[] = [
  {
    id: "Fire",
    aspect: "Lumina's creation spark & Will",
    principle: "Transformation, crucible cost, and oaths forged under pressure",
    tensionCue: "Every surge of power demands an irreversible sacrifice.",
  },
  {
    id: "Water",
    aspect: "Memory, Flow & Healing",
    principle:
      "Tidal permanence where every spell leaves a trace in living memory",
    tensionCue: "Forgetting preserves peace, yet remembering restores truth.",
  },
  {
    id: "Earth",
    aspect: "Foundation, Form & Growth",
    principle:
      "Territories anchored by slow-built institutions and living stone",
    tensionCue: "What endures longest resists adaptation until crisis strikes.",
  },
  {
    id: "Wind",
    aspect: "Freedom, Speed & Signal",
    principle:
      "Message-runners, sky lanes, and covenants carried across distance",
    tensionCue: "Truth travels fast, but rumors mutate faster than couriers.",
  },
  {
    id: "Void",
    aspect: "Nero's fertile potential, balanced by Spirit",
    principle:
      "Unformed possibility watched against Shadow (Void without Spirit)",
    tensionCue: "Unclaimed potential invites creation—or hollow extraction.",
  },
] as const;

export interface MonthlyUsageInput {
  byokOnly?: boolean;
  standardChats?: number;
  frontierChats?: number;
  standardImages?: number;
  premiumImages?: number;
  voiceMinutes?: number;
  musicTracks?: number;
  videoClips?: number;
}

export interface ActionBreakdownItem {
  id: ActionId;
  label: string;
  count: number;
  creditsPerUnit: number;
  subtotalCredits: number;
}

export interface PackAllocation {
  pack: CreditPack;
  quantity: number;
}

export interface MonthlyPlanEstimate {
  totalCredits: number;
  breakdown: ActionBreakdownItem[];
  recommendedPlan: Plan;
  includedCredits: number;
  remainingPlanCredits: number;
  deficitCredits: number;
  topUpPacks: PackAllocation[];
  topUpCents: number;
  estimatedMonthlyCents: number;
  formattedMonthlyTotal: string;
  welcomeCreditsNote: string;
  withinWelcomeTrial: boolean;
}

const USAGE_ACTION_MAP: ReadonlyArray<{
  field: Exclude<keyof MonthlyUsageInput, "byokOnly">;
  actionId: ActionId;
}> = [
  { field: "standardChats", actionId: "chat.standard" },
  { field: "frontierChats", actionId: "chat.frontier" },
  { field: "standardImages", actionId: "image.standard" },
  { field: "premiumImages", actionId: "image.premium" },
  { field: "voiceMinutes", actionId: "voice.minute" },
  { field: "musicTracks", actionId: "music.track" },
  { field: "videoClips", actionId: "video.clip" },
];

function sanitizeCount(value: number | undefined): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    return 0;
  }
  return Math.min(100_000, Math.floor(value));
}

function actionCostById(id: ActionId) {
  const found = ACTION_COSTS.find((a) => a.id === id);
  if (!found) {
    throw new Error(`Missing catalog cost definition for ${id}`);
  }
  return found;
}

function solveTopUpPacks(deficit: number): PackAllocation[] {
  if (deficit <= 0) return [];
  const packsAsc = [...CREDIT_PACKS].sort((a, b) => a.credits - b.credits);
  const largest = packsAsc[packsAsc.length - 1];
  const allocations = new Map<CreditPack["id"], number>();

  let remaining = deficit;
  if (remaining >= largest.credits) {
    const bulkCount = Math.floor(remaining / largest.credits);
    allocations.set(largest.id, bulkCount);
    remaining -= bulkCount * largest.credits;
  }

  if (remaining > 0) {
    const singleCover = packsAsc.find((p) => p.credits >= remaining);
    if (singleCover) {
      allocations.set(
        singleCover.id,
        (allocations.get(singleCover.id) ?? 0) + 1,
      );
      remaining = 0;
    } else {
      allocations.set(largest.id, (allocations.get(largest.id) ?? 0) + 1);
      remaining = 0;
    }
  }

  return CREDIT_PACKS.filter((p) => (allocations.get(p.id) ?? 0) > 0).map(
    (pack) => ({
      pack,
      quantity: allocations.get(pack.id) ?? 0,
    }),
  );
}

export function estimateMonthlyPlan(
  usage: MonthlyUsageInput,
): MonthlyPlanEstimate {
  const spark = getPlan("spark") ?? PLANS[0];
  const creator = getPlan("creator") ?? PLANS[1];
  const studio = getPlan("studio") ?? PLANS[2];

  const breakdown: ActionBreakdownItem[] = USAGE_ACTION_MAP.map(
    ({ field, actionId }) => {
      const def = actionCostById(actionId);
      const count = usage.byokOnly ? 0 : sanitizeCount(usage[field]);
      return {
        id: actionId,
        label: def.label,
        count,
        creditsPerUnit: def.credits,
        subtotalCredits: count * def.credits,
      };
    },
  );

  const totalCredits = breakdown.reduce(
    (sum, item) => sum + item.subtotalCredits,
    0,
  );

  let recommendedPlan: Plan = spark;
  if (!usage.byokOnly && totalCredits > WELCOME_CREDITS) {
    recommendedPlan = totalCredits <= creator.monthlyCredits ? creator : studio;
  }

  const includedCredits =
    recommendedPlan.id === "spark" && totalCredits <= WELCOME_CREDITS
      ? WELCOME_CREDITS
      : recommendedPlan.monthlyCredits;
  const deficitCredits = Math.max(0, totalCredits - includedCredits);
  const remainingPlanCredits = Math.max(0, includedCredits - totalCredits);
  const topUpPacks = solveTopUpPacks(deficitCredits);
  const topUpCents = topUpPacks.reduce(
    (sum, item) => sum + item.pack.priceCents * item.quantity,
    0,
  );
  const estimatedMonthlyCents = recommendedPlan.priceCents + topUpCents;

  return {
    totalCredits,
    breakdown,
    recommendedPlan,
    includedCredits,
    remainingPlanCredits,
    deficitCredits,
    topUpPacks,
    topUpCents,
    estimatedMonthlyCents,
    formattedMonthlyTotal: formatEuro(estimatedMonthlyCents),
    welcomeCreditsNote: `Spark includes ${WELCOME_CREDITS} welcome credits and free unlimited BYOK chat & world exports.`,
    withinWelcomeTrial: totalCredits > 0 && totalCredits <= WELCOME_CREDITS,
  };
}

export interface WorldSeedInput {
  title?: string;
  premise?: string;
  element?: string;
  medium?: WorldMedium;
}

export interface WorldSeedAnchor {
  kind: "Geography" | "Order & Faction" | "Continuity Law";
  detail: string;
}

export interface WorldSeedSpec {
  schema: "arcanea.world_seed.v1";
  worldName: string;
  element: CanonElement;
  elementAspect: string;
  medium: WorldMedium;
  coreTension: string;
  anchors: readonly WorldSeedAnchor[];
  starterPrompts: readonly string[];
  markdown: string;
  json: string;
}

const MEDIUM_FOCUS: Record<WorldMedium, string> = {
  novel: "three-act character arcs and recurring motif continuity",
  game: "faction reputation states, biome hazards, and encounter tables",
  "lore-bible":
    "canonical timeline locks, glossary invariants, and cross-author rules",
  soundtrack:
    "motif intervals, elemental instrumentation, and scene transitions",
};

export function normalizeCanonElement(raw?: string): ElementMeta {
  const clean = (raw ?? "").trim().toLowerCase();
  const match = CANON_ELEMENTS.find((el) => el.id.toLowerCase() === clean);
  return match ?? CANON_ELEMENTS[4];
}

export function buildWorldSeedSpec(input: WorldSeedInput): WorldSeedSpec {
  const elementMeta = normalizeCanonElement(input.element);
  const worldName =
    (input.title ?? "").trim().slice(0, 80) || "The Glass Meridian";
  const premise =
    (input.premise ?? "").trim().slice(0, 280) ||
    "Archivists guard a fractured trade route where memory crystallizes into fuel.";
  const medium: WorldMedium =
    input.medium && input.medium in MEDIUM_FOCUS ? input.medium : "lore-bible";

  const coreTension = `${premise} Governed by ${elementMeta.id} (${elementMeta.aspect}): ${elementMeta.tensionCue}`;

  const anchors: readonly WorldSeedAnchor[] = [
    {
      kind: "Geography",
      detail: `${worldName} centers on a contested threshold shaped by ${elementMeta.id}: every district reveals the physical cost of wielding magic.`,
    },
    {
      kind: "Order & Faction",
      detail: `Two stewards hold opposing doctrines over ${elementMeta.id}—one preserves continuity, the other risks Shadow by bypassing Spirit.`,
    },
    {
      kind: "Continuity Law",
      detail: `Optimized for ${medium} (${MEDIUM_FOCUS[medium]}): every scene must log what changed in world state before advancing the timeline.`,
    },
  ];

  const starterPrompts: readonly string[] = [
    `[Arcanea World Seed · ${worldName}] Act as Keeper of ${elementMeta.id}. From this premise: "${premise}", draft the opening setting bible in 5 canonical facts and 2 forbidden contradictions.`,
    `Design two rival faction envoys operating inside ${worldName}. Specify what each wants, what resource constrains them, and how their dialogue exposes ${elementMeta.id}'s tension.`,
    `Produce a ${medium} scene dossier set at the primary threshold of ${worldName} with explicit visual motifs, continuity tags, and follow-up hooks.`,
  ];

  const markdown = [
    `# ${worldName}`,
    ``,
    `- **Schema:** \`arcanea.world_seed.v1\``,
    `- **Primary Element:** ${elementMeta.id} (${elementMeta.aspect})`,
    `- **Medium:** ${medium}`,
    `- **Core Tension:** ${coreTension}`,
    ``,
    `## World Anchors`,
    ...anchors.map((a) => `- **${a.kind}:** ${a.detail}`),
    ``,
    `## Ready-to-Run Continuation Prompts (BYOK or Managed)`,
    ...starterPrompts.map((p, i) => `${i + 1}. ${p}`),
    ``,
  ].join("\n");

  const payload = {
    schema: "arcanea.world_seed.v1" as const,
    worldName,
    element: elementMeta.id,
    elementAspect: elementMeta.aspect,
    medium,
    coreTension,
    anchors,
    starterPrompts,
  };

  return {
    ...payload,
    markdown,
    json: JSON.stringify(payload, null, 2),
  };
}
