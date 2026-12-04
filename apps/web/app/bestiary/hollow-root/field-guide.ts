import { getMaterialById } from "../../../lib/data/materials";

const revision = "65b58292fe06e960d92532bdd38facbf6c748cae";
const repo =
  "https://github.com/Arcanea-Labs/arcanea-ai-app/blob/" + revision + "/";
export const guideUrl = "https://www.arcanea.ai/bestiary/hollow-root";
const atlas = { uri: repo + "book/universe/DUNGEON_ATLAS.md", revision };
const canon = { uri: repo + ".arcanea/lore/CANON_LOCKED.md", revision };
const edition = {
  uri: guideUrl + "/field-guide.json",
  revision: "playtest-1.0.0",
};
export const specimens = [
  {
    id: "gravity-shaper",
    name: "Gravity-Shaper",
    term: "Earth elemental",
    floor: 3,
    place: "The Sinking Hall",
    description:
      "Its gesture triples a traveler’s weight. The stone beneath the traveler gives way like water.",
    clue: "The first warning is underfoot. Watch the rising platforms before the stone gives way.",
    kit: "sounding-line",
    success:
      "The bead rings against a rising platform. You step across before the stone gives way.",
    miss: "The guard takes the impact, but the floor still gives way. Read the ground ahead.",
  },
  {
    id: "rootwalker",
    name: "Rootwalker",
    term: "Wood construct",
    floor: 4,
    place: "The Root Cathedral",
    description:
      "A figure of knotted wood walks out of the wall without a sound. It waits for a traveler to rest.",
    clue: "A root closes across your boot. You need a free hand and a moment to pull clear.",
    kit: "wrist-guard",
    success:
      "The plated guard holds the root away long enough to free your boot. Keep moving.",
    miss: "The line finds firm ground. The danger is already around your ankle. Give your wrist a bearing surface.",
  },
] as const;

export const kits = [
  {
    id: "sounding-line",
    name: "Sounding line",
    material: "otome-resonite",
    description:
      "A resonant bead on a cord lets the scout test footing from a safe ledge.",
  },
  {
    id: "wrist-guard",
    name: "Plated wrist guard",
    material: "kaelith-stone",
    description:
      "A stone-faced guard takes the pressure while the scout works a limb free.",
  },
] as const;

function material(id: string) {
  const result = getMaterialById(id);
  if (!result) throw new Error("Unknown field-guide material: " + id);
  return result;
}

export const recipes = kits.map((kit) => {
  const item = material(kit.material);
  return { ...kit, ingredient: item.name, property: item.properties };
});

type Kind =
  | "world"
  | "creative-entity"
  | "resource"
  | "artifact"
  | "capability"
  | "intelligence";
type Status = "draft" | "documented" | "canonical";
type Relation = {
  rel: "partOf" | "uses" | "produces" | "describes";
  id: string;
};
// Use stable domain identities across field guides. Game-edition records live in this guide.
function ref(slug: string) {
  if (slug === "arcanea") return "urn:arcanea:world:arcanea";
  if (slug === "foundation") return "urn:arcanea:gate:foundation";
  if (recipes.some((recipe) => recipe.material === slug))
    return "urn:arcanea:material:" + slug;
  if (slug === "hollow-root") return guideUrl;
  return "urn:arcanea:field-guide:hollow-root:" + slug;
}
function entry(
  slug: string,
  type: Kind,
  term: string,
  name: string,
  description: string,
  source: typeof atlas,
  status: Status,
  relations: Relation[] = [],
) {
  return {
    schema: "urn:starlight:entity:v1",
    id: ref(slug),
    type,
    term,
    name,
    description,
    source,
    status,
    relations,
  };
}

export const fieldGuide = {
  version: "1.0.0",
  entities: [
    entry(
      "arcanea",
      "world",
      "Fictional setting",
      "Arcanea",
      "The world of the Ten Gates and five elements.",
      canon,
      "canonical",
    ),
    entry(
      "foundation",
      "creative-entity",
      "Cosmological gate",
      "Foundation",
      "The Earth gate at 174 Hz, associated with Lyssandria and Kaelith.",
      canon,
      "canonical",
      [{ rel: "partOf", id: ref("arcanea") }],
    ),
    entry(
      "hollow-root",
      "creative-entity",
      "Dungeon",
      "The Hollow Root",
      "A corrupted Foundation temple beneath the Ironwood Forest.",
      atlas,
      "documented",
      [{ rel: "partOf", id: ref("arcanea") }],
    ),
    ...specimens.map((s) =>
      entry(
        s.id,
        "creative-entity",
        s.term,
        s.name,
        s.description,
        atlas,
        "documented",
        [{ rel: "partOf", id: ref("hollow-root") }],
      ),
    ),
    ...recipes.flatMap((k) => [
      entry(
        k.material,
        "resource",
        "Crafting material",
        k.ingredient,
        k.property,
        { uri: repo + "apps/web/lib/data/materials.ts", revision },
        "draft",
      ),
      entry(
        k.id,
        "artifact",
        "Exploration equipment",
        k.name,
        k.description,
        edition,
        "draft",
        [{ rel: "uses", id: ref(k.material) }],
      ),
      entry(
        "forge-" + k.id,
        "capability",
        "Crafting recipe",
        "Forge " + k.name.toLowerCase(),
        "Fit one " + k.ingredient + " to the field kit.",
        edition,
        "draft",
        [
          { rel: "uses", id: ref(k.material) },
          { rel: "produces", id: ref(k.id) },
        ],
      ),
    ]),
    entry(
      "encounter-note",
      "intelligence",
      "Field observation",
      "Gravity at the Sinking Hall",
      "Gravity-shapers exploit the yielding floor by increasing a traveler’s effective weight.",
      atlas,
      "documented",
      [{ rel: "describes", id: ref("gravity-shaper") }],
    ),
  ],
};
