/**
 * Firstlight 02 — The Kindred Realms.
 * 20 new images: inspirational companions and protective guardians.
 * 10 characters, each with sheet + hero assets.
 */

export interface FirstlightWork {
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

const SHEET_W = 1024;
const SHEET_H = 1536;
const HERO_W = 1536;
const HERO_H = 1024;

function firstlightWork(
  order: number,
  slug: string,
  fields: Omit<
    FirstlightWork,
    "slug" | "order" | "image" | "ogSource" | "href"
  > & {
    alt: string;
    assetKind: "sheet" | "hero";
  },
): FirstlightWork {
  const { alt, assetKind, ...rest } = fields;
  const isHero = assetKind === "hero";
  return {
    ...rest,
    slug,
    order,
    image: {
      src: `/images/firstlight-02/${slug}-${assetKind}.webp`,
      width: isHero ? HERO_W : SHEET_W,
      height: isHero ? HERO_H : SHEET_H,
      alt,
    },
    ogSource: `/images/firstlight-02/og/${slug}-${assetKind}.jpg`,
    href: `/gallery/firstlight-02/${slug}`,
  };
}

export const FIRSTLIGHT_WORKS: readonly FirstlightWork[] = [
  // Seli - The Pocket Weatherkeeper
  firstlightWork(1, "seli", {
    title: "Seli",
    subtitle: "The Pocket Weatherkeeper · Companion",
    caption:
      "A rainray small enough for two cupped hands, Seli carries a peach-coloured cloud inside a pear-shaped sea-glass body. Six petal fins keep it hovering; a copper feeler holds the dew bell that rings before a local change in pressure.",
    tags: ["Companion", "Weatherkeeper", "Sheet"],
    alt: "Seli, a small floating rain-ray with a chubby pear-shaped translucent sea-glass body, six tiny soft petal fins, luminous amber bead eyes, a curled copper feeler holding a dew bell, and a warm peach cloud swirling inside its round belly",
    assetKind: "sheet",
  }),
  firstlightWork(2, "seli-hero", {
    title: "Seli",
    subtitle: "The Pocket Weatherkeeper · Companion · Hero",
    caption:
      "Seli shelters two tired travelling artisans beneath a tiny umbrella-shaped raincloud that becomes a thousand warm droplets; morning light, terraced glasshouse town after a shower.",
    tags: ["Companion", "Weatherkeeper", "Hero"],
    alt: "Seli sheltering two travelling artisans beneath a tiny umbrella-shaped raincloud becoming warm droplets in morning light over a terraced glasshouse town",
    assetKind: "hero",
  }),

  // Tovan
  firstlightWork(3, "tovan", {
    title: "Tovan",
    subtitle: "Companion",
    caption:
      "A map-case rider with a cup for Seli attached. Tovan charts tributaries where the pressure bells still ring true.",
    tags: ["Companion", "Cartographer", "Sheet"],
    alt: "Tovan, a cartographer with a map case and a cup for Seli attached, charting river tributaries where pressure bells ring true",
    assetKind: "sheet",
  }),
  firstlightWork(4, "tovan-hero", {
    title: "Tovan",
    subtitle: "Companion · Hero",
    caption:
      "Tovan pauses at a river marker where Seli's dew bell has rung, the copper cup catching the first pearl of warning mist.",
    tags: ["Companion", "Cartographer", "Hero"],
    alt: "Tovan pausing at a river marker with Seli's copper cup catching the first pearl of warning mist from the dew bell",
    assetKind: "hero",
  }),

  // Aven - The Windskipper
  firstlightWork(5, "aven", {
    title: "Aven",
    subtitle: "The Windskipper · Companion",
    caption:
      "A wind-skimmer that reads pressure gradients across the river's breadth. Its ribbon fins taste the air before the current changes.",
    tags: ["Companion", "Windskipper", "Sheet"],
    alt: "Aven, a wind-skimmer with ribbon fins reading pressure gradients across the river's breadth, tasting the air before the current changes",
    assetKind: "sheet",
  }),
  firstlightWork(6, "aven-hero", {
    title: "Aven",
    subtitle: "The Windskipper · Companion · Hero",
    caption:
      "Aven skims the river surface at dawn, ribbon fins detecting a pressure drop hours before the storm reaches the quay.",
    tags: ["Companion", "Windskipper", "Hero"],
    alt: "Aven skimming the river surface at dawn with ribbon fins detecting a pressure drop before the storm reaches the quay",
    assetKind: "hero",
  }),

  // Orra
  firstlightWork(7, "orra", {
    title: "Orra",
    subtitle: "Guardian",
    caption:
      "A protective guardian whose presence steadies the river's edge. Her shield is a living barrier against the current's worst surges.",
    tags: ["Guardian", "Protector", "Sheet"],
    alt: "Orra, a protective guardian with a living shield barrier standing at the river's edge against current surges",
    assetKind: "sheet",
  }),
  firstlightWork(8, "orra-hero", {
    title: "Orra",
    subtitle: "Guardian · Hero",
    caption:
      "Orra's shield unfurls as a living membrane, catching the river's surge and redirecting it into harmless eddies around the workshop moorings.",
    tags: ["Guardian", "Protector", "Hero"],
    alt: "Orra's living shield membrane unfurling to catch a river surge and redirect it into harmless eddies around workshop moorings",
    assetKind: "hero",
  }),

  // Caelis
  firstlightWork(9, "caelis", {
    title: "Caelis",
    subtitle: "Guardian",
    caption:
      "A guardian of the upper reaches where the air thins and the wind carries memory. Her wings hold the pressure of forgotten promises.",
    tags: ["Guardian", "Upper Reaches", "Sheet"],
    alt: "Caelis, a guardian of the upper reaches with wings holding the pressure of forgotten promises where the air thins",
    assetKind: "sheet",
  }),
  firstlightWork(10, "caelis-hero", {
    title: "Caelis",
    subtitle: "Guardian · Hero",
    caption:
      "Caelis spreads her wings at the summit, the pressure of ancient vows visible as condensation trails along each feather shaft.",
    tags: ["Guardian", "Upper Reaches", "Hero"],
    alt: "Caelis spreading wings at the summit with condensation trails of ancient vows visible along each feather shaft",
    assetKind: "hero",
  }),

  // Velis
  firstlightWork(11, "velis", {
    title: "Velis",
    subtitle: "Guardian",
    caption:
      "A guardian who converges opposing currents into a single navigable channel. Her name was Veya until the Oracles Proto Codex claimed it.",
    tags: ["Guardian", "Convergence", "Sheet"],
    alt: "Velis, a guardian converging opposing river currents into a single navigable channel, formerly named Veya",
    assetKind: "sheet",
  }),
  firstlightWork(12, "velis-hero", {
    title: "Velis",
    subtitle: "Guardian · Hero",
    caption:
      "Velis stands at the confluence where two rivers meet, her presence merging their flows into one clear path for the vessels below.",
    tags: ["Guardian", "Convergence", "Hero"],
    alt: "Velis standing at a river confluence merging two opposing currents into a single navigable channel for vessels below",
    assetKind: "hero",
  }),

  // Pelora
  firstlightWork(13, "pelora", {
    title: "Pelora",
    subtitle: "Guardian",
    caption:
      "A guardian of the deep channels where light fails but pressure speaks. Her lantern is not fire but condensed river memory.",
    tags: ["Guardian", "Deep Channels", "Sheet"],
    alt: "Pelora, a guardian of deep channels with a lantern of condensed river memory where light fails but pressure speaks",
    assetKind: "sheet",
  }),
  firstlightWork(14, "pelora-hero", {
    title: "Pelora",
    subtitle: "Guardian · Hero",
    caption:
      "Pelora's lantern glows with condensed river memory, illuminating a channel where no fire could burn and no ordinary light reaches.",
    tags: ["Guardian", "Deep Channels", "Hero"],
    alt: "Pelora's lantern of condensed river memory glowing in a deep channel where no fire could burn",
    assetKind: "hero",
  }),

  // Brambletide
  firstlightWork(15, "brambletide", {
    title: "Brambletide",
    subtitle: "Opponent",
    caption:
      "An opponent rooted in the riverbank, thorned vines catching debris and the unwary. Its patience outlasts every flood.",
    tags: ["Opponent", "Riverbank", "Sheet"],
    alt: "Brambletide, an opponent rooted in the riverbank with thorned vines catching debris and the unwary, patience outlasting every flood",
    assetKind: "sheet",
  }),
  firstlightWork(16, "brambletide-hero", {
    title: "Brambletide",
    subtitle: "Opponent · Hero",
    caption:
      "Brambletide's vines animate as the water rises, each thorn a calibrated gauge of pressure and intent. The bank itself becomes a trap.",
    tags: ["Opponent", "Riverbank", "Hero"],
    alt: "Brambletide's thorned vines animating as water rises, each thorn a calibrated gauge of pressure and intent turning the riverbank into a trap",
    assetKind: "hero",
  }),

  // Kethr
  firstlightWork(17, "kethr", {
    title: "Kethr",
    subtitle: "Opponent",
    caption:
      "An opponent of the frozen reaches where the current stops and the cold preserves. Its breath is the pressure that never releases.",
    tags: ["Opponent", "Frozen Reaches", "Sheet"],
    alt: "Kethr, an opponent of the frozen reaches where the current stops and the cold preserves, its breath the pressure that never releases",
    assetKind: "sheet",
  }),
  firstlightWork(18, "kethr-hero", {
    title: "Kethr",
    subtitle: "Opponent · Hero",
    caption:
      "Kethr exhales a pressure that freezes the river's surface instantly, each breath a new layer of ice trapping whatever lies beneath.",
    tags: ["Opponent", "Frozen Reaches", "Hero"],
    alt: "Kethr exhaling a pressure that freezes the river surface instantly, each breath a new layer of ice trapping what lies beneath",
    assetKind: "hero",
  }),

  // Vessakar
  firstlightWork(19, "vessakar", {
    title: "Vessakar",
    subtitle: "Opponent",
    caption:
      "An opponent of the abyssal trench where pressure crushes and the dark is absolute. Its form is the pressure given shape.",
    tags: ["Opponent", "Abyssal", "Sheet"],
    alt: "Vessakar, an opponent of the abyssal trench where pressure crushes and the dark is absolute, its form the pressure given shape",
    assetKind: "sheet",
  }),
  firstlightWork(20, "vessakar-hero", {
    title: "Vessakar",
    subtitle: "Opponent · Hero",
    caption:
      "Vessakar rises from the trench as pressure given shape, each movement a calculated displacement of the water that would crush anything else.",
    tags: ["Opponent", "Abyssal", "Hero"],
    alt: "Vessakar rising from the abyssal trench as pressure given shape, each movement a calculated displacement of crushing water",
    assetKind: "hero",
  }),
];

export const FIRSTLIGHT_WORK_COUNT = FIRSTLIGHT_WORKS.length;
