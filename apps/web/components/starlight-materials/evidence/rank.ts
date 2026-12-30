// @starlight/materials vendored: component=evidence-ladder commit=5ebcaf2324c0d2484b3c5b5d340d5003f12d6060 file=src/evidence/rank.ts
// Vendored, not imported: the package is not on npm yet. Do not edit here;
// fix the package, then re-vendor. Run: node bin/vendor.mjs check --at .
/**
 * Evidence states as a rank, so a ladder can draw the level a record declares.
 *
 * The estate's own four states are the default, in this order:
 * inferred, source-backed, hands-on, owned-and-tested. "inferred" ranks lowest on
 * purpose: it is a decision-model reading with no hands on the artifact.
 *
 * A surface with its own published scale passes it in (`states`), because a
 * ladder that only knows one vocabulary would force a page to relabel real data.
 * Whatever the list, a state it does not contain is unknown, and an unknown state
 * draws nothing: a ladder must never invent a rung for a record that has not
 * declared one.
 */
export const EVIDENCE_STATES = [
  "inferred",
  "source-backed",
  "hands-on",
  "owned-and-tested",
] as const;
export type EvidenceState = (typeof EVIDENCE_STATES)[number];

export interface EvidenceRank {
  index: number;
  total: number;
  known: boolean;
}

export function evidenceRankIn(
  state: string | undefined | null,
  states: readonly string[] = EVIDENCE_STATES,
): EvidenceRank {
  const total = states.length;
  const normalised = (state ?? "")
    .trim()
    .toLowerCase()
    .replace(/[_\s]+/g, "-");
  const index = states.map((s) => s.toLowerCase()).indexOf(normalised);
  return { index, total, known: index >= 0 };
}

export function evidenceRank(state: string | undefined | null): EvidenceRank {
  return evidenceRankIn(state, EVIDENCE_STATES);
}
