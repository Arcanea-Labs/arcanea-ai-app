import { z } from "zod";
import {
  encodeWorldBundle,
  inspectWorldBundle,
  MAX_WORLD_BUNDLE_BYTES,
} from "./world-transfer.js";
import { canonicalSha256 } from "../gateway/canonical.js";

const text = z.string().trim().min(2).max(500);
export const draftSchema = z.discriminatedUnion("skill", [
  z.strictObject({
    skill: z.literal("character-forge"),
    source: text,
    card: z.strictObject({
      name: text,
      want: text,
      fear: text,
      voice: text,
      choice: text,
      consequence: text,
    }),
  }),
  z.strictObject({
    skill: z.literal("world-build"),
    source: text,
    card: z.strictObject({
      place: text,
      rule: text,
      exception: text,
      evidence: text,
    }),
  }),
  z.strictObject({
    skill: z.literal("story-weave"),
    source: text,
    card: z.strictObject({ promise: text, turn: text, payoff: text }),
  }),
  z.strictObject({
    skill: z.literal("arcanea-canon"),
    source: text,
    card: z.strictObject({
      claim: text,
      evidence: text,
      verdict: z.enum(["supported", "conflict", "unknown"]),
      repair: text,
    }),
  }),
  z.strictObject({
    skill: z.literal("magic-system"),
    source: text,
    card: z.strictObject({
      source: text,
      effect: text,
      limit: text,
      cost: text,
      tell: text,
    }),
  }),
  z.strictObject({
    skill: z.literal("faction-design"),
    source: text,
    card: z.strictObject({
      group: text,
      resource: text,
      demand: text,
      concession: text,
    }),
  }),
  z.strictObject({
    skill: z.literal("scene-design"),
    source: text,
    card: z.strictObject({
      objective: text,
      obstacle: text,
      gesture: text,
      exit: text,
    }),
  }),
  z.strictObject({
    skill: z.literal("game-loop"),
    source: text,
    card: z.strictObject({
      verb: text,
      resource: text,
      feedback: text,
      stop: text,
    }),
  }),
  z.strictObject({
    skill: z.literal("quest-design"),
    source: text,
    card: z.strictObject({
      giver: text,
      goal: text,
      shortcut: text,
      debt: text,
    }),
  }),
  z.strictObject({
    skill: z.literal("encounter-design"),
    source: text,
    card: z.strictObject({
      warning: text,
      action: text,
      counterplay: text,
      failure: text,
    }),
  }),
  z.strictObject({
    skill: z.literal("playtest"),
    source: text,
    card: z.strictObject({
      hypothesis: text,
      trace: text,
      expected: text,
      falsifier: text,
    }),
  }),
  z.strictObject({
    skill: z.literal("asset-brief"),
    source: text,
    card: z.strictObject({
      subject: text,
      function: text,
      constraint: text,
      rights: text,
    }),
  }),
]);
export const sessionSchema = z.strictObject({
  project: z.string().regex(/^[A-Za-z0-9_-]{1,128}$/),
  draft: draftSchema,
  previous: z
    .strictObject({
      bundleJson: z.string().max(MAX_WORLD_BUNDLE_BYTES),
      expectedHash: z.string().regex(/^sha256:[a-f0-9]{64}$/),
    })
    .optional(),
});

// Pure revision of a caller-supplied snapshot. No session lookup or implicit disk write.
export function compileCard(input: unknown) {
  const { project, draft, previous } = sessionSchema.parse(input);
  const base = previous && inspectWorldBundle(previous.bundleJson);
  if (
    base &&
    (base.payload.source.sessionId !== project ||
      base.integrity.payloadHash !== previous?.expectedHash)
  )
    throw Error("Project or base hash mismatch");
  const graph = base?.payload.graph ?? { nodes: [], edges: [] };
  const isCharacter = draft.skill === "character-forge";
  const name =
    draft.skill === "character-forge" ? draft.card.name : draft.skill;
  const id = "draft-" + canonicalSha256(draft).slice(7);
  if (graph.nodes.some((n) => n.id === id))
    throw Error("Identical draft already present");
  const createdAt = new Date().toISOString();
  const parent = graph.nodes
    .filter(
      (n) =>
        n.type === "character" &&
        draftSchema.safeParse(n.metadata.draft).data?.skill ===
          "character-forge",
    )
    .at(-1);
  graph.nodes.push({
    id,
    name,
    type: isCharacter ? "character" : "story",
    createdAt,
    metadata: { draft, status: "proposal" },
  });
  if (parent)
    graph.edges.push({
      id: "edge-" + id,
      sourceId: id,
      targetId: parent.id,
      relationship: "derived_from",
      strength: 1,
    });
  const bundleJson = encodeWorldBundle(project, graph, createdAt);
  const hash = inspectWorldBundle(bundleJson).integrity.payloadHash;
  return {
    id,
    hash,
    bundleJson,
    persisted: false,
    review: draft.skill === "arcanea-canon" ? draft.card.verdict : "unreviewed",
  };
}
