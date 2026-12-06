/**
 * The Gentle Powers — Arcanea Genesis Season collection.
 * Great power, expressed through care. 12 entries, 3 generated with assets.
 */

export interface GentlePowersWork {
  slug: string;
  order: number;
  title: string;
  subtitle: string;
  caption: string;
  tags: readonly string[];
  image: {
    src: string;
    width: number;
    height: number;
    alt: string;
  };
  ogSource?: string;
  href: string;
}

function gentleWork(
  order: number,
  slug: string,
  fields: Omit<
    GentlePowersWork,
    "slug" | "order" | "image" | "ogSource" | "href"
  > & {
    alt: string;
    width: number;
    height: number;
  },
): GentlePowersWork {
  const { alt, width, height, ...rest } = fields;
  return {
    ...rest,
    slug,
    order,
    image: {
      src: `/images/gentle-powers/${slug}.webp`,
      width,
      height,
      alt,
    },
    ogSource: `/images/gentle-powers/og/${slug}.jpg`,
    href: `/gallery/gentle-powers/${slug}`,
  };
}

export const GENTLE_POWERS_WORKS: readonly GentlePowersWork[] = [
  // gp-01: Ilyra and the Borrowed Dawn
  gentleWork(1, "borrowed-dawn", {
    title: "Ilyra and the Borrowed Dawn",
    subtitle: "Protection · Generated",
    caption:
      "A storm has extinguished the harbor lamps. Ilyra offers stored daylight; a child offers a cup in return. Her shell-feathers lose their warmth and become grey. She cannot generate heat from nothing.",
    tags: ["Generated", "Protection", "Ilyra", "Warmth", "Cost"],
    alt: "A winged woman with dark braided hair, weathered ivory linen and a restrained copper clasp kneels at the edge of a saltwater fishing village. Her wings are pale feathers threaded with translucent oyster-shell lamellae; one wing curves into an architectural shelter over a small fisher family tending an ordinary oil lamp. She gives the last warmth stored in her feathers to restart the lamp; the outermost feathers visibly turn matte cool grey. Her open hand hovers beside the lamp while a child in coral wool offers a modest terracotta cup.",
    width: 1672,
    height: 940,
  }),

  // gp-02: The Offered Cup
  gentleWork(2, "the-offered-cup", {
    title: "The Offered Cup",
    subtitle: "Reciprocity · Generated",
    caption:
      "The child sees the price of the gift and responds with care. A visible dark edge records the warmth Ilyra has already spent. Return care to restore capacity; protection is a shared resource.",
    tags: ["Generated", "Reciprocity", "Ilyra", "Cost", "Shared Resource"],
    alt: "An intimate cinematic vertical portrait at child's eye height: Ilyra's expressive tired kind face in profile occupies upper right, the child offers a chipped terracotta cup in lower left with both hands clearly separated and anatomically correct, a warm lamp between them. Across the frame curves a single wing with unmistakable transition from warm nacre near the lamp to cold charcoal-grey, desaturated and cracked shell lamellae at the outer edge. A tiny warm reflection in her eye. Background village reduced to soft shadow.",
    width: 1122,
    height: 1402,
  }),

  // gp-03: The Orchard of Returning Rain
  gentleWork(3, "returning-rain", {
    title: "The Orchard of Returning Rain",
    subtitle: "Cooperation · Generated",
    caption:
      "A stone crane carries irrigation across an orchard. Three travelers repair its water route. One stored rain supply serves the whole orchard; moving water to one terrace delays another. Sluice operator, route repairer and planter must coordinate.",
    tags: ["Generated", "Cooperation", "Environment", "Creature", "Water"],
    alt: "An immense gentle creature shaped like a sleeping white stone crane rests across a terraced orchard at dawn, folded articulated wings forming elegant stepped aqueducts in cream limestone with moss seams and copper rain cups. Its long neck curls protectively around an old pear tree. Three small travelers in distinct rust red, cream and sage coats cooperate: one opens a sluice at left foreground, one holds a rain cup midway on the crane's wing, one plants a sapling by a dry cistern at right. A single bright silver stream visibly travels along the wing aqueduct from left foreground through center to a blue ceramic basin at right.",
    width: 1672,
    height: 940,
  }),
];

export const GENTLE_POWERS_WORK_COUNT = GENTLE_POWERS_WORKS.length;
