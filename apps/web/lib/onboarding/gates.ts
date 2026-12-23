import { gateAccents } from "@arcanea/design-system/tokens";

/**
 * Onboarding data: the Ten Gates, the matching questions, and the pure
 * functions that turn answers into a Guardian and a "first page".
 *
 * Canon source: .arcanea/lore/CANON_LOCKED.md, Tier 2 (Gate, Hz, Guardian,
 * domain). Everything written here as a Guardian "voice" line is product copy,
 * not lore: it only restates the locked domain.
 *
 * No React, no I/O. Fully unit-testable.
 */

export type GateId =
  | "foundation"
  | "flow"
  | "fire"
  | "heart"
  | "voice"
  | "sight"
  | "crown"
  | "starweave"
  | "unity"
  | "source";

export interface Gate {
  id: GateId;
  /** Display name of the Gate, e.g. "Fire". */
  gate: string;
  guardian: string;
  hz: number;
  domain: string;
  /** Accent colour for this Gate (hex, used in SVG and gradients). */
  color: string;
  /**
   * Portrait under /public/guardians, or null when the repo has no
   * trustworthy portrait for this Guardian (see onboarding PR notes).
   */
  portrait: string | null;
  /** What this Guardian asks of a maker, one sentence. */
  charge: string;
}

export const GATES: readonly Gate[] = [
  {
    id: "foundation",
    gate: "Foundation",
    guardian: "Lyssandria",
    hz: 174,
    domain: "Earth, survival",
    color: gateAccents.Foundation,
    portrait: "/guardians/lyssandria-hero.webp",
    charge: "Build the part that still stands when you stop watching it.",
  },
  {
    id: "flow",
    gate: "Flow",
    guardian: "Leyla",
    hz: 285,
    domain: "Creativity, emotion",
    color: gateAccents.Flow,
    // leyla-hero.webp is byte-identical to aiyami-hero.webp, so one of the
    // two is the wrong face. Show neither until a human picks.
    portrait: null,
    charge: "Let the feeling arrive first, then give it a shape.",
  },
  {
    id: "fire",
    gate: "Fire",
    guardian: "Draconia",
    hz: 396,
    domain: "Power, will",
    color: gateAccents.Fire,
    portrait: "/guardians/draconia-hero.webp",
    charge: "Decide, then commit before the doubt finishes its sentence.",
  },
  {
    id: "heart",
    gate: "Heart",
    guardian: "Maylinn",
    hz: 417,
    domain: "Love, healing",
    color: gateAccents.Heart,
    portrait: "/guardians/maylinn-hero.webp",
    charge: "Make it for one real person and let the rest follow.",
  },
  {
    id: "voice",
    gate: "Voice",
    guardian: "Alera",
    hz: 528,
    domain: "Truth, expression",
    color: gateAccents.Voice,
    portrait: "/guardians/alera-hero.webp",
    charge: "Say the true thing plainly. Ornament comes after.",
  },
  {
    id: "sight",
    gate: "Sight",
    guardian: "Lyria",
    hz: 639,
    domain: "Intuition, vision",
    color: gateAccents.Sight,
    portrait: "/guardians/lyria-hero.webp",
    charge: "Look at what is already there until it shows you the next move.",
  },
  {
    id: "crown",
    gate: "Crown",
    guardian: "Aiyami",
    hz: 741,
    domain: "Enlightenment",
    color: gateAccents.Crown,
    // See note on Leyla: shared file, so no portrait.
    portrait: null,
    charge: "Cut everything that is not the point, then cut once more.",
  },
  {
    id: "starweave",
    gate: "Starweave",
    guardian: "Elara",
    hz: 852,
    domain: "Perspective, transformation",
    color: gateAccents.Starweave,
    portrait: "/guardians/elara-hero.webp",
    charge: "Turn it around. The same work from another side is a new work.",
  },
  {
    id: "unity",
    gate: "Unity",
    guardian: "Ino",
    hz: 963,
    domain: "Partnership",
    color: gateAccents.Unity,
    portrait: "/guardians/ino-hero.webp",
    charge: "Find the collaborator, human or not, who completes the sentence.",
  },
  {
    id: "source",
    gate: "Source",
    guardian: "Shinkami",
    hz: 1111,
    domain: "Meta-consciousness",
    color: gateAccents.Source,
    portrait: "/guardians/shinkami-hero.webp",
    charge: "Ask why you make at all, then make from that answer.",
  },
] as const;

export const GATE_BY_ID: Record<GateId, Gate> = Object.fromEntries(
  GATES.map((g) => [g.id, g]),
) as Record<GateId, Gate>;

// ---------------------------------------------------------------------------
// What the person makes (informs the first-page steps, not the match)
// ---------------------------------------------------------------------------

export type MakerKind =
  "writer" | "visual" | "music" | "builder" | "world" | "mixed";

export const MAKER_KINDS: readonly {
  id: MakerKind;
  label: string;
  line: string;
}[] = [
  { id: "writer", label: "Words", line: "Stories, essays, poems, scripts" },
  { id: "visual", label: "Images", line: "Illustration, concept art, film" },
  { id: "music", label: "Sound", line: "Songs, scores, voices" },
  { id: "builder", label: "Software", line: "Tools, apps, agents" },
  { id: "world", label: "Worlds", line: "Lore, characters, universes" },
  { id: "mixed", label: "All of it", line: "I do not stay in one lane" },
] as const;

// ---------------------------------------------------------------------------
// Matching: three questions, each option nudges a few Gates
// ---------------------------------------------------------------------------

export interface QuestionOption {
  id: string;
  label: string;
  line: string;
  weights: Partial<Record<GateId, number>>;
}

export interface Question {
  id: string;
  prompt: string;
  options: readonly QuestionOption[];
}

export const QUESTIONS: readonly Question[] = [
  {
    id: "resist",
    prompt: "When the work stops obeying you:",
    options: [
      {
        id: "push",
        label: "Push through",
        line: "Force is a method.",
        weights: { fire: 3, foundation: 1 },
      },
      {
        id: "wait",
        label: "Wait for the feeling",
        line: "It returns when it returns.",
        weights: { flow: 3, heart: 1 },
      },
      {
        id: "strip",
        label: "Strip it back",
        line: "Less is the only way out.",
        weights: { crown: 3, voice: 1 },
      },
      {
        id: "flip",
        label: "Come at it sideways",
        line: "A new angle, a new problem.",
        weights: { starweave: 3, sight: 1 },
      },
      {
        id: "ask",
        label: "Ask someone",
        line: "Two minds break more locks.",
        weights: { unity: 3, heart: 1 },
      },
    ],
  },
  {
    id: "effect",
    prompt: "The work is finished. What should it do to a person?",
    options: [
      {
        id: "hold",
        label: "Hold them",
        line: "Safe ground to stand on.",
        weights: { foundation: 3, heart: 1 },
      },
      {
        id: "move",
        label: "Move them",
        line: "They leave changed.",
        weights: { heart: 3, flow: 1 },
      },
      {
        id: "tell",
        label: "Tell them the truth",
        line: "No flinching.",
        weights: { voice: 3, source: 1 },
      },
      {
        id: "show",
        label: "Show them something unseen",
        line: "A door they missed.",
        weights: { sight: 3, starweave: 1 },
      },
      {
        id: "wake",
        label: "Wake them up",
        line: "Why they are here at all.",
        weights: { source: 3, crown: 1 },
      },
    ],
  },
  {
    id: "begin",
    prompt: "Where does a piece of yours begin?",
    options: [
      {
        id: "body",
        label: "In the body",
        line: "A pulse before a word.",
        weights: { flow: 2, fire: 2 },
      },
      {
        id: "structure",
        label: "In the structure",
        line: "Bones first, skin later.",
        weights: { foundation: 2, crown: 2 },
      },
      {
        id: "image",
        label: "In an image",
        line: "A picture I cannot shake.",
        weights: { sight: 2, starweave: 2 },
      },
      {
        id: "person",
        label: "In a person",
        line: "Someone I want to reach.",
        weights: { heart: 2, unity: 2 },
      },
      {
        id: "question",
        label: "In a question",
        line: "Something I have to answer.",
        weights: { source: 2, voice: 2 },
      },
    ],
  },
] as const;

export type Answers = Partial<Record<(typeof QUESTIONS)[number]["id"], string>>;

/**
 * Highest total wins. Ties go to the tied Gate the person weighted most in their
 * last answer (the freshest instinct), then to the lower Gate, so the result is
 * deterministic without always favouring Foundation.
 */
export function matchGate(answers: Answers): Gate {
  const score = new Map<GateId, number>(GATES.map((g) => [g.id, 0]));
  let lastWeights: Partial<Record<GateId, number>> = {};
  for (const q of QUESTIONS) {
    const picked = q.options.find((o) => o.id === answers[q.id]);
    if (!picked) continue;
    lastWeights = picked.weights;
    for (const [gate, w] of Object.entries(picked.weights)) {
      score.set(gate as GateId, (score.get(gate as GateId) ?? 0) + (w ?? 0));
    }
  }
  let best = GATES[0];
  for (const g of GATES) {
    const s = score.get(g.id) ?? 0;
    const b = score.get(best.id) ?? 0;
    if (
      s > b ||
      (s === b && (lastWeights[g.id] ?? 0) > (lastWeights[best.id] ?? 0))
    ) {
      best = g;
    }
  }
  return best;
}

// ---------------------------------------------------------------------------
// The first page: a deterministic keepsake, not a model response
// ---------------------------------------------------------------------------

const FIRST_MOVES: Record<MakerKind, readonly [string, string, string]> = {
  writer: [
    "Write the first paragraph without the ending in mind.",
    "Name the one person who must not be bored.",
    "Stop mid-sentence tonight so tomorrow starts warm.",
  ],
  visual: [
    "Make three thumbnails in ten minutes, no erasing.",
    "Pick the one that frightens you slightly and enlarge it.",
    "Write one line that the image cannot say for itself.",
  ],
  music: [
    "Record eight bars, badly, today.",
    "Keep the take with the mistake you like.",
    "Name the room the sound happens in.",
  ],
  builder: [
    "Write the sentence a user would say after it works.",
    "Build the smallest thing that can make that sentence true.",
    "Ship it to one person before polishing anything.",
  ],
  world: [
    "Write the law of your world that someone is breaking.",
    "Give that person a name and a reason.",
    "Draw the place where the breaking happens.",
  ],
  mixed: [
    "Choose the medium you are most afraid to show first.",
    "Make a rough version in the next hour.",
    "Let one other medium answer it.",
  ],
};

export interface FirstPage {
  gate: Gate;
  /** The person's own sentence, trimmed. */
  epigraph: string;
  charge: string;
  moves: readonly [string, string, string];
  /** Prompt to hand the chat workspace. */
  chatPrompt: string;
}

export function composeFirstPage(input: {
  gate: Gate;
  maker: MakerKind | null;
  seed: string;
}): FirstPage {
  const epigraph = input.seed.replace(/\s+/g, " ").trim().slice(0, 160);
  const moves = FIRST_MOVES[input.maker ?? "mixed"];
  return {
    gate: input.gate,
    epigraph,
    charge: input.gate.charge,
    moves,
    chatPrompt: epigraph
      ? `I am starting with this: "${epigraph}". Guide me through the first move as ${input.gate.guardian}, Guardian of the ${input.gate.gate} Gate (${input.gate.domain.toLowerCase()}). Be brief and concrete.`
      : "",
  };
}

// ---------------------------------------------------------------------------
// Persistence shape (localStorage, and later profile.metadata)
// ---------------------------------------------------------------------------

export const BEGIN_STORAGE_KEY = "arcanea.begin.v1";

export interface BeginState {
  v: 1;
  maker: MakerKind | null;
  answers: Answers;
  gate: GateId | null;
  seed: string;
  completedAt: string | null;
}

export const EMPTY_BEGIN_STATE: BeginState = {
  v: 1,
  maker: null,
  answers: {},
  gate: null,
  seed: "",
  completedAt: null,
};

const MAKER_IDS = new Set<string>(MAKER_KINDS.map((k) => k.id));
const GATE_IDS = new Set<string>(GATES.map((g) => g.id));

/** Parse untrusted storage text into a valid state, or the empty state. */
export function parseBeginState(raw: string | null): BeginState {
  if (!raw) return EMPTY_BEGIN_STATE;
  try {
    const o = JSON.parse(raw) as Partial<BeginState> | null;
    if (!o || o.v !== 1) return EMPTY_BEGIN_STATE;
    const answers: Answers = {};
    for (const q of QUESTIONS) {
      const a = (o.answers as Record<string, unknown> | undefined)?.[q.id];
      if (typeof a === "string" && q.options.some((opt) => opt.id === a)) {
        answers[q.id] = a;
      }
    }
    return {
      v: 1,
      maker:
        typeof o.maker === "string" && MAKER_IDS.has(o.maker)
          ? (o.maker as MakerKind)
          : null,
      answers,
      gate:
        typeof o.gate === "string" && GATE_IDS.has(o.gate)
          ? (o.gate as GateId)
          : null,
      seed: typeof o.seed === "string" ? o.seed.slice(0, 160) : "",
      completedAt:
        typeof o.completedAt === "string" ? o.completedAt.slice(0, 40) : null,
    };
  } catch {
    return EMPTY_BEGIN_STATE;
  }
}

/** True when text on this accent fill should be near-black rather than white. */
export function needsDarkInk(hex: string): boolean {
  const n = parseInt(hex.replace("#", ""), 16);
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const l =
    0.2126 * lin((n >> 16) & 255) +
    0.7152 * lin((n >> 8) & 255) +
    0.0722 * lin(n & 255);
  return l > 0.28;
}
