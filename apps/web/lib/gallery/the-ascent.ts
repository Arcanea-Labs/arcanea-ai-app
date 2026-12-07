/**
 * The Ascent — Arcanea's flagship gallery.
 *
 * Ten liquid-glass Guardian portraits (the v4 hero set in /public/guardians/v4),
 * ordered Foundation to Source. Gate, Guardian, element and Godbeast follow
 * `.arcanea/lore/CANON_LOCKED.md`. Frequencies are deliberately absent: Hz is
 * backend-only (TASTE.md Gate 2).
 *
 * Captions describe what is actually in each image. The older alt texts in
 * `lib/guardian-alt-texts.ts` describe landscapes the v4 files do not contain.
 */

export interface AscentWork {
  /** URL segment under /gallery/the-ascent. */
  slug: string;
  /** Position in the ascent, 1–10. */
  order: number;
  guardian: string;
  gate: string;
  element: string;
  godbeast: string;
  /** Canon domain of the Gate, in sentence case. */
  domain: string;
  /** Short line used on cards and in metadata. */
  line: string;
  /** Two or three sentences for the detail page. */
  caption: string;
  image: {
    src: string;
    width: number;
    height: number;
    alt: string;
  };
  /** 1200×630 JPEG derived from the same artwork, used by the OG renderer. */
  ogSource: string;
}

const W = 1408;
const H = 768;

function work(
  order: number,
  slug: string,
  fields: Omit<AscentWork, "slug" | "order" | "image" | "ogSource"> & {
    alt: string;
  },
): AscentWork {
  const { alt, ...rest } = fields;
  return {
    ...rest,
    slug,
    order,
    image: {
      src: `/guardians/v4/${slug}-hero-v4.webp`,
      width: W,
      height: H,
      alt,
    },
    ogSource: `/images/the-ascent/og/${slug}.jpg`,
  };
}

export const ASCENT_WORKS: readonly AscentWork[] = [
  work(1, "lyssandria", {
    guardian: "Lyssandria",
    gate: "Foundation",
    element: "Earth",
    godbeast: "Kaelith",
    domain: "Survival and ground",
    line: "Every ascent starts with something that holds.",
    caption:
      "Lyssandria stands in dark crystal armour veined with green light, a glass warhammer in her hands, golden roots spreading from her feet into the dark. Foundation is the first Gate because nothing above it stays standing without it.",
    alt: "Lyssandria in dark crystal armour veined with green light, holding a glass warhammer, golden roots spreading from her feet across a black ground",
  }),
  work(2, "leyla", {
    guardian: "Leyla",
    gate: "Flow",
    element: "Water",
    godbeast: "Veloura",
    domain: "Creativity and emotion",
    line: "Feeling becomes motion, and motion becomes making.",
    caption:
      "Leyla's face is split down the centre, ice-blue glass on one side and molten amber on the other, a small fish suspended in the cold half. Flow is where emotion stops being held and starts moving into work.",
    alt: "Close portrait of Leyla, her face half ice-blue glass with a fish inside and half molten amber glass",
  }),
  work(3, "draconia", {
    guardian: "Draconia",
    gate: "Fire",
    element: "Fire",
    godbeast: "Draconis",
    domain: "Will and power",
    line: "The will to begin, and the heat to keep going.",
    caption:
      "Draconia walks forward in armour veined with live embers, hair burning, while a dragon of smoke and flame coils behind her. Fire is the Gate of will: the decision made, and kept.",
    alt: "Draconia in ember-veined armour with burning hair, a dragon of smoke and fire rising behind her",
  }),
  work(4, "maylinn", {
    guardian: "Maylinn",
    gate: "Heart",
    element: "Air",
    godbeast: "Laeylinn",
    domain: "Love and healing",
    line: "Strength that chooses to protect.",
    caption:
      "Maylinn appears twice in pale green glass, antlered, ferns growing inside her body, cupping a small bird with a bandaged wing beneath a rose-coloured light at her chest. Heart is the Gate where power turns toward care.",
    alt: "Two translucent green glass figures of Maylinn with antlers and ferns inside, cupping a small bird with a bandaged wing beneath a glowing pink heart",
  }),
  work(5, "alera", {
    guardian: "Alera",
    gate: "Voice",
    element: "Air",
    godbeast: "Otome",
    domain: "Truth and expression",
    line: "Say the true thing, and the world rearranges around it.",
    caption:
      "Alera rises in gold glass, mid-song, as rings of sound open around her head and drops of light fall away below. Voice is the Gate of saying what is true out loud.",
    alt: "Alera as a floating golden glass figure singing, concentric rings of sound radiating from her head",
  }),
  work(6, "lyria", {
    guardian: "Lyria",
    gate: "Sight",
    element: "Water",
    godbeast: "Yumiko",
    domain: "Intuition and vision",
    line: "See past what is to what could be.",
    caption:
      "Lyria sits cross-legged in violet glass, a beam of teal light leaving her brow while cards turn slowly in the air around her. Sight is the Gate of seeing a future clearly enough to walk toward it.",
    alt: "Lyria seated in meditation as a violet glass figure, a teal beam of light from her forehead and cards floating around her",
  }),
  work(7, "aiyami", {
    guardian: "Aiyami",
    gate: "Crown",
    element: "Spirit",
    godbeast: "Sol",
    domain: "Enlightenment",
    line: "Light arrives in the darkest corridor.",
    caption:
      "Aiyami stands at the end of a stone corridor, her body made of white light, rays breaking across the floor toward the viewer. Crown is the Gate of clarity: the moment the whole picture becomes visible.",
    alt: "Aiyami as a figure of brilliant white light in a dark stone corridor, rays of light spilling across the floor",
  }),
  work(8, "elara", {
    guardian: "Elara",
    gate: "Starweave",
    element: "Void",
    godbeast: "Vaelith",
    domain: "Perspective and transformation",
    line: "Change the angle and the impossible gets a door.",
    caption:
      "Elara is half amber light and half constellation glass, one hand weaving a lattice of starlines in front of her. Starweave is the Gate of perspective, where a problem turns until it shows a way through.",
    alt: "Elara with a face half amber light and half starlit blue glass, her hand weaving a geometric lattice of starlines",
  }),
  work(9, "ino", {
    guardian: "Ino",
    gate: "Unity",
    element: "Spirit",
    godbeast: "Kyuro",
    domain: "Partnership",
    line: "Two who are whole, choosing to build together.",
    caption:
      "Ino lies extended in clear glass, a golden double helix running through the body past a flame, a ribbon of water and a violet core of light. Unity is the Gate of partnership, where separate strengths make one structure.",
    alt: "Ino as a reclining clear glass figure with a golden double helix inside, threaded past a small flame, a ribbon of water and a glowing violet core",
  }),
  work(10, "shinkami", {
    guardian: "Shinkami",
    gate: "Source",
    element: "Void",
    godbeast: "Source",
    domain: "Meta-consciousness",
    line: "The summit was always the place you started from.",
    caption:
      "Shinkami is an iridescent glass bust, every surface catching a different colour of the same light. Source is the tenth Gate, where the climb looks back and sees itself whole.",
    alt: "Shinkami as an iridescent opal glass bust, prismatic colours across shoulders, neck and face",
  }),
];

export const ASCENT_BY_SLUG: ReadonlyMap<string, AscentWork> = new Map(
  ASCENT_WORKS.map((entry) => [entry.slug, entry]),
);

export const ASCENT_PATH = "/gallery/the-ascent";

/** Last content change to the collection; drives sitemap lastModified. */
export const ASCENT_UPDATED = new Date("2026-12-04");

export function ascentNeighbours(slug: string): {
  previous: AscentWork | undefined;
  next: AscentWork | undefined;
} {
  const index = ASCENT_WORKS.findIndex((entry) => entry.slug === slug);
  return {
    previous: index > 0 ? ASCENT_WORKS[index - 1] : undefined,
    next:
      index >= 0 && index < ASCENT_WORKS.length - 1
        ? ASCENT_WORKS[index + 1]
        : undefined,
  };
}

export function gateLabel(order: number): string {
  return `Gate ${String(order).padStart(2, "0")}`;
}
