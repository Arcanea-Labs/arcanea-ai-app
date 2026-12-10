import generated from "./canon.generated.json";
import guardianIdentities from "../../data/arcanea-guardian-identities.v1.json";
import godbeastIdentities from "../../data/arcanea-godbeast-identities.v1.json";
import worldIdentities from "../../data/arcanea-world-identities.v1.json";

/**
 * Public view of the Arcanea canon.
 *
 * Authority order (see .arcanea/lore/GUARDIAN_VISUAL_CANON_AUDIT.md):
 *   1. CANON_LOCKED.md  → Gate order, names, domains, Guardian and Godbeast bonds
 *   2. Guardian lore profiles → trial, inversion and lesson text
 *   3. data/arcanea-*-identities.v1.json → what is and is not decided
 *
 * Nothing here states a Guardian's or Godbeast's face, body, age or form. Those
 * fields are open in the identity atlases, so the public surfaces show them as
 * open. Gate frequencies stay out of every public string (TASTE.md Gate 2).
 */

export type ElementId =
  | "earth"
  | "water"
  | "fire"
  | "wind"
  | "void"
  | "spirit"
  | "all";

export interface GateTrial {
  guards: string;
  asks: string | null;
  inversion: string | null;
  lesson: string;
  dungeon: string | null;
}

export interface Gate {
  number: number;
  slug: string;
  name: string;
  domain: string;
  element: ElementId;
  elementLabel: string;
  guardian: { name: string; slug: string };
  godbeast: { name: string; slug: string };
  trial: GateTrial;
}

export interface Guardian {
  slug: string;
  name: string;
  gate: Gate;
  /** Always "open": no source locks a Guardian's face, body, age or garment. */
  physicalIdentity: "open";
  /** Working study from the Creator's proposal. Not canon. */
  workingStudy: string;
}

export type GodbeastForm = "pending";

export interface Godbeast {
  slug: string;
  name: string;
  gate: Gate;
  bondedGuardian: { name: string; slug: string };
  /** Always "pending": the identity atlas holds no approved physical form. */
  form: GodbeastForm;
  /** What the local record grounds about the Godbeast's behaviour. */
  groundedFunction: string;
}

export type WorldState = "open" | "held";

export interface World {
  id: string;
  name: string;
  state: WorldState;
  /** Short public label for where the world's source stands. */
  status: string;
  thesis: string | null;
}

// Sentences that name a frequency are removed from every public string.
const FREQUENCY = /\bHz\b/i;
export function withoutFrequencies(text: string): string {
  if (!FREQUENCY.test(text)) return text;
  return text
    .split(/(?<=[.!?])\s+/)
    .filter((sentence) => !FREQUENCY.test(sentence))
    .join(" ")
    .trim();
}

const slugOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const toElementId = (value: string | null): ElementId => {
  const key = (value ?? "all").trim().toLowerCase();
  const known: ElementId[] = ["earth", "water", "fire", "wind", "void", "spirit"];
  return (known as string[]).includes(key) ? (key as ElementId) : "all";
};

const ELEMENT_LABEL: Record<ElementId, string> = {
  earth: "Earth",
  water: "Water",
  fire: "Fire",
  wind: "Wind",
  void: "Void",
  spirit: "Spirit",
  all: "All elements",
};

export const GATES: readonly Gate[] = generated.gates.map((entry) => {
  const trial = (
    generated.trials as Record<
      string,
      {
        element: string | null;
        guards: string;
        asks: string | null;
        inversion: string | null;
        lesson: string;
        dungeon: string | null;
      }
    >
  )[entry.slug];
  const element = toElementId(trial.element);
  return {
    number: entry.number,
    slug: entry.slug,
    name: entry.name,
    domain: entry.domain,
    element,
    elementLabel: ELEMENT_LABEL[element],
    guardian: { name: entry.guardian, slug: slugOf(entry.guardian) },
    godbeast: { name: entry.godbeast, slug: slugOf(entry.godbeast) },
    trial: {
      guards: withoutFrequencies(trial.guards),
      asks: trial.asks ? withoutFrequencies(trial.asks) : null,
      inversion: trial.inversion ? withoutFrequencies(trial.inversion) : null,
      lesson: withoutFrequencies(trial.lesson),
      dungeon: trial.dungeon ? withoutFrequencies(trial.dungeon) : null,
    },
  };
});

export const getGate = (slug: string): Gate | undefined =>
  GATES.find((gate) => gate.slug === slug);

export const gateAfter = (gate: Gate): Gate | undefined =>
  GATES.find((candidate) => candidate.number === gate.number + 1);

export const gateBefore = (gate: Gate): Gate | undefined =>
  GATES.find((candidate) => candidate.number === gate.number - 1);

const gateByGuardian = (name: string) =>
  GATES.find((gate) => gate.guardian.name === name) as Gate;

export const GUARDIANS: readonly Guardian[] = guardianIdentities.guardians.map(
  (entry) => {
    const gate = GATES.find((candidate) => candidate.number === entry.gateIndex);
    if (!gate || gate.guardian.name !== entry.name) {
      throw new Error(`Guardian ${entry.name} does not match the Gate table`);
    }
    return {
      slug: slugOf(entry.name),
      name: entry.name,
      gate,
      physicalIdentity: "open" as const,
      workingStudy: withoutFrequencies(entry.behaviorThesis),
    };
  },
);

export const getGuardian = (slug: string): Guardian | undefined =>
  GUARDIANS.find((guardian) => guardian.slug === slug);

export const GODBEASTS: readonly Godbeast[] = GATES.map((gate) => {
  const entry = godbeastIdentities.godbeasts.find(
    (candidate) => candidate.gateIndex === gate.number,
  );
  if (!entry) throw new Error(`No Godbeast record for the ${gate.name} Gate`);
  return {
    slug: gate.godbeast.slug,
    name: gate.godbeast.name,
    gate,
    bondedGuardian: gate.guardian,
    form: "pending" as const,
    groundedFunction: withoutFrequencies(entry.functionalTruth),
  };
});

export const getGodbeast = (slug: string): Godbeast | undefined =>
  GODBEASTS.find((godbeast) => godbeast.slug === slug);

// Worlds whose source is under specialist review, or whose depiction a canon
// decision holds back, appear by name only. Their reasons stay in the atlas.
const HELD_READINESS = new Set([
  "blocked",
  "source-complete-review-required",
]);

const WORLD_STATUS: Record<string, string> = {
  story_source_defined: "Defined in the books",
  story_source_partial_geography_open: "Partly mapped",
  staging_canon_source_defined_plate: "Staging canon",
  council_elevated_realm_source_defined: "Council-elevated realm",
  locked_staging_meta_realm_visual_identity_open: "Staging canon",
};

export const WORLDS: readonly World[] = worldIdentities.worlds.map((entry) => {
  const held = HELD_READINESS.has(entry.readiness);
  return {
    id: entry.id,
    name: entry.name,
    state: held ? ("held" as const) : ("open" as const),
    status: held ? "Not shown yet" : (WORLD_STATUS[entry.canonState] ?? "Draft"),
    thesis: held ? null : withoutFrequencies(entry.systemThesis),
  };
});

export const OPEN_WORLDS = WORLDS.filter((world) => world.state === "open");
export const HELD_WORLDS = WORLDS.filter((world) => world.state === "held");

export const gateOfGuardianName = gateByGuardian;

/** First sentence or two of a paragraph, for cards and meta descriptions. */
export function lede(text: string, sentences = 2): string {
  return text.split(/(?<=[.!?])\s+/).slice(0, sentences).join(" ").trim();
}

/** Magic ranks by number of Gates opened. Luminor is a rank, not an entity type. */
export const RANKS = [
  { gates: "0 to 2", rank: "Apprentice" },
  { gates: "3 to 4", rank: "Mage" },
  { gates: "5 to 6", rank: "Master" },
  { gates: "7 to 8", rank: "Archmage" },
  { gates: "9 to 10", rank: "Luminor" },
] as const;

/** The seven Academy Houses. Houses are institutions, not places. */
export const HOUSES = [
  { name: "Lumina", domain: "Light and creation" },
  { name: "Nero", domain: "Void and potential" },
  { name: "Pyros", domain: "Fire and transformation" },
  { name: "Aqualis", domain: "Water and flow" },
  { name: "Terra", domain: "Earth and foundation" },
  { name: "Ventus", domain: "Wind and freedom" },
  { name: "Synthesis", domain: "Integration of all" },
] as const;
