/**
 * The Sovereign Depths — Arcanea Genesis Season collection.
 * 24 boss encounters + 12 living dungeons beneath the cobalt gulf.
 */

export interface SovereignDepthsWork {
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

const BOSS_W = 1024;
const BOSS_H = 1536;
const DUNGEON_W = 1672;
const DUNGEON_H = 941;

function bossWork(
  order: number,
  slug: string,
  fields: Omit<
    SovereignDepthsWork,
    "slug" | "order" | "image" | "ogSource" | "href"
  > & {
    alt: string;
  },
): SovereignDepthsWork {
  const { alt, ...rest } = fields;
  return {
    ...rest,
    slug,
    order,
    image: {
      src: `/images/sovereign-depths/${slug}.webp`,
      width: BOSS_W,
      height: BOSS_H,
      alt,
    },
    ogSource: `/images/sovereign-depths/og/${slug}.jpg`,
    href: `/gallery/sovereign-depths/${slug}`,
  };
}

function dungeonWork(
  order: number,
  slug: string,
  fields: Omit<
    SovereignDepthsWork,
    "slug" | "order" | "image" | "ogSource" | "href"
  > & {
    alt: string;
  },
): SovereignDepthsWork {
  const { alt, ...rest } = fields;
  return {
    ...rest,
    slug,
    order,
    image: {
      src: `/images/sovereign-depths/${slug}.webp`,
      width: DUNGEON_W,
      height: DUNGEON_H,
      alt,
    },
    ogSource: `/images/sovereign-depths/og/${slug}.jpg`,
    href: `/gallery/sovereign-depths/${slug}`,
  };
}

export const SOVEREIGN_DEPTHS_WORKS: readonly SovereignDepthsWork[] = [
  // Bosses (1-24)
  bossWork(1, "b01-vorrak", {
    title: "Vorrak",
    subtitle: "The Cinder Maw · Dungeon d01",
    caption:
      "A burrowing predator whose grinding jaws turn furnace walls into nesting gravel. Its threat comes from mass, heat, and territorial certainty.",
    tags: ["Boss", "Fauna", "Cinder Mutual", "Dungeon d01"],
    alt: "Vorrak, a massive six-legged basalt-skinned burrowing predator with a broad wedge skull and interlocking mineral grinding jaw plates, bracing its body above a broken furnace trench",
  }),
  bossWork(2, "b02-ithraden", {
    title: "Ithraden",
    subtitle: "The Furnace Exile · Dungeon d01",
    caption:
      "A furnace tactician who chooses which parts of the arena are survivable. His forged shield arm is a working tool used with veteran intimacy.",
    tags: ["Boss", "Void Ascendant", "Dungeon d01"],
    alt: "Ithraden, a human furnace tactician in soot-stained gear with a forged shield arm, standing behind a furnace wheel wiping soot from a sight slit",
  }),
  bossWork(3, "b03-karveth", {
    title: "Karveth",
    subtitle: "The Tide Witness · Dungeon d02",
    caption:
      "A diver who maps drowned evacuation routes. Her air bells and current charts are the only reliable passage through the submerged city.",
    tags: ["Boss", "Tide Witness", "Dungeon d02"],
    alt: "Karveth, a diver in pressurized gear with air bells and current charts, mapping routes through a drowned vertical city",
  }),
  bossWork(4, "b04-kethrane", {
    title: "Kethrane",
    subtitle: "White Vigil Expedition · Dungeon d07",
    caption:
      "A seed-recovery crew leader accountable to workers and a sponsor with competing custody demands. Controlled warming expertise and the first viable transport route.",
    tags: ["Boss", "White Vigil", "Dungeon d07"],
    alt: "Kethrane, a seed-recovery expedition leader in thermal gear overseeing a controlled warming operation in a mountain vault",
  }),
  bossWork(5, "b05-serevra", {
    title: "Serevra",
    subtitle: "Pale Line Expedition · Dungeon d04",
    caption:
      "An autonomous canopy crew defending rescued infrastructure. Local route knowledge, rope work, and a defensible access claim make her a recurring rival.",
    tags: ["Boss", "Pale Line", "Dungeon d04"],
    alt: "Serevra, a canopy crew leader with rope gear defending an autonomous rescue route through mineral forests",
  }),
  bossWork(6, "b06-malachar", {
    title: "Malachar",
    subtitle: "Void Ascendant Blockade · Dungeon d12",
    caption:
      "An exterior siege working to isolate the frontier. Captured furnace output, artillery sites, and pressed shipwrights form the blockade campaign.",
    tags: ["Boss", "Void Ascendant", "Dungeon d12"],
    alt: "Malachar, a siege commander orchestrating a blockade campaign with captured furnace output and artillery positions",
  }),
  bossWork(7, "b07-vorrak-sounding", {
    title: "Vorrak — Sounding Phase",
    subtitle: "The Cinder Maw · Encounter Phase 1",
    caption:
      "First sustained vibration inside its nesting radius triggers a front-leg drum; pebbles jump in the lane of an incoming jaw shove.",
    tags: ["Boss", "Encounter Phase", "Dungeon d01"],
    alt: "Vorrak drumming with a front leg in an annular trench, pebbles jumping in the lane of an incoming jaw shove",
  }),
  bossWork(8, "b08-vorrak-hot-ground", {
    title: "Vorrak — Hot Ground Phase",
    subtitle: "The Cinder Maw · Encounter Phase 2",
    caption:
      "The bypass opens or nursery barriers fall; Vorrak vents hot breath into the trench and forces rubble into the resulting steam corridor.",
    tags: ["Boss", "Encounter Phase", "Dungeon d01"],
    alt: "Vorrak venting hot breath into a furnace trench, forcing rubble into a steam corridor between basalt islands",
  }),
  bossWork(9, "b09-vorrak-return", {
    title: "Vorrak — Return Path Phase",
    subtitle: "The Cinder Maw · Encounter Phase 3",
    caption:
      "A quiet warm route to the nursery is restored. Vorrak tests with alternating forefeet, then retreats unless attacked or followed.",
    tags: ["Boss", "Encounter Phase", "Dungeon d01"],
    alt: "Vorrak testing a restored route with alternating forefeet before retreating from the nursery mouth",
  }),
  bossWork(10, "b10-ithraden-operating", {
    title: "Ithraden — Operating Distance",
    subtitle: "The Furnace Exile · Encounter Phase 1",
    caption:
      "A three-blow blade sequence ends with a shield shove towards a shutter; a visible handwheel movement precedes each heat lane.",
    tags: ["Boss", "Encounter Phase", "Dungeon d01"],
    alt: "Ithraden executing a three-blow blade sequence with shield shove towards a furnace shutter handwheel",
  }),
  bossWork(11, "b11-ithraden-supply", {
    title: "Ithraden — Supply Lines",
    subtitle: "The Furnace Exile · Encounter Phase 2",
    caption:
      "Disabling supply makes him less mobile between heat lanes but never magically deletes his combat skill.",
    tags: ["Boss", "Encounter Phase", "Dungeon d01"],
    alt: "Ithraden managing cooling water and ore shipments at a furnace control station",
  }),
  bossWork(12, "b12-ithraden-final", {
    title: "Ithraden — Final Stand",
    subtitle: "The Furnace Exile · Encounter Phase 3",
    caption:
      "Stop the siege-alloy shipment and seize or disable the furnace controls in the radial heat lanes.",
    tags: ["Boss", "Encounter Phase", "Dungeon d01"],
    alt: "Ithraden at the furnace bypass handwheel opposite his initial position in four radial heat lanes",
  }),
  bossWork(13, "b13-karveth-ferry", {
    title: "Karveth — Ferry Route",
    subtitle: "The Tide Witness · Encounter Phase 1",
    caption:
      "A ferryman knows an unmarked passage but will not leave the people who cannot pay. Rising water forces a decision.",
    tags: ["Boss", "Encounter Phase", "Dungeon d02"],
    alt: "Karveth guiding a ferry through an unmarked passage in a drowned vertical city as water rises",
  }),
  bossWork(14, "b14-karveth-salvage", {
    title: "Karveth — Salvage Diver",
    subtitle: "The Tide Witness · Encounter Phase 2",
    caption:
      "A salvage diver brings up two objects: proof of an old sacrifice and the part needed to stop a new one. Only one can survive the crossing.",
    tags: ["Boss", "Encounter Phase", "Dungeon d02"],
    alt: "Karveth as a salvage diver recovering proof of an old sacrifice and a critical repair part from warm bearing pools",
  }),
  bossWork(15, "b15-serevra-crossing", {
    title: "Serevra — The Crossing",
    subtitle: "Pale Line Expedition · Encounter Phase 1",
    caption:
      "A disputed crossing forces surveyors to face an equally competent rival. Evidence of altered mineral growth makes Serevra a necessary witness.",
    tags: ["Boss", "Encounter Phase", "Dungeon d04"],
    alt: "Serevra at a disputed mineral crossing, acting as an independent witness to altered growth patterns",
  }),
  bossWork(16, "b16-serevra-mineral", {
    title: "Serevra — Mineral Seam",
    subtitle: "Pale Line Expedition · Encounter Phase 2",
    caption:
      "A living mineral seam promises fortune until extraction accelerates a parasite outbreak. Serevra must sign a lower-yield contract.",
    tags: ["Boss", "Encounter Phase", "Dungeon d04"],
    alt: "Serevra confronting a living mineral seam where extraction has accelerated a parasite outbreak",
  }),
  bossWork(17, "b17-kethrane-seed", {
    title: "Kethrane — Seed Custody",
    subtitle: "White Vigil Expedition · Encounter Phase 1",
    caption:
      "Two expeditions must agree on custody while the seed vault thaws. Rivalry becomes a workable alliance only with visible losses.",
    tags: ["Boss", "Encounter Phase", "Dungeon d07"],
    alt: "Kethrane negotiating seed custody in a thawing mountain vault with a rival expedition",
  }),
  bossWork(18, "b18-kethrane-passage", {
    title: "Kethrane — Passage Court",
    subtitle: "White Vigil Expedition · Encounter Phase 2",
    caption:
      "The mountain court can open the final route, but its old apparatus contradicts fair trial terms. Kethrane testifies to the agreement.",
    tags: ["Boss", "Encounter Phase", "Dungeon d07"],
    alt: "Kethrane testifying at a mountain passage court about seed-custody agreements",
  }),
  bossWork(19, "b19-corvin", {
    title: "Corvin Holt",
    subtitle: "Meridian Survey · Dungeon d04",
    caption:
      "A surveyor who publishes maps people can use without discovering omissions through death. Expedition deadline rewards confident simplification.",
    tags: ["Boss", "Meridian Survey", "Dungeon d04"],
    alt: "Corvin Holt, a surveyor publishing maps through disputed mineral territory with expedition deadline pressure",
  }),
  bossWork(20, "b20-fenwick", {
    title: "Fenwick Darr",
    subtitle: "Meridian Survey · Dungeon d08",
    caption:
      "A financier who must return enough value to keep his crew employed. A lower-yield truthful contract threatens solvency.",
    tags: ["Boss", "Meridian Survey", "Dungeon d08"],
    alt: "Fenwick Darr, a financier weighing a truthful lower-yield contract against expedition solvency in a mineral-rich crater",
  }),
  bossWork(21, "b21-sabine", {
    title: "Sabine Rook",
    subtitle: "Pale Line Expedition · Dungeon d03",
    caption:
      "An archivist keeping ordinary witnesses in the record of a war written by commanders. Cannot physically rescue every object.",
    tags: ["Boss", "Pale Line", "Dungeon d03"],
    alt: "Sabine Rook, an archivist preserving testimony from an occupied burial avenue with a siege calibration method",
  }),
  bossWork(22, "b22-jolant", {
    title: "Jolant Grey",
    subtitle: "Pale Line Expedition · Dungeon d06",
    caption:
      "A surveyor recovering missing surveyors and proving a safe road exists. Refuses to invent an origin story for completeness.",
    tags: ["Boss", "Pale Line", "Dungeon d06"],
    alt: "Jolant Grey, a surveyor in a bounded impossible chamber recovering missing surveyors and an alternate road plan",
  }),
  bossWork(23, "b23-brigid", {
    title: "Brigid Vale",
    subtitle: "Passage Compact · Dungeon d02",
    caption:
      "A diver establishing a reliable winter route ordinary crews can navigate. Personal bravery is insufficient for those who follow.",
    tags: ["Boss", "Passage Compact", "Dungeon d02"],
    alt: "Brigid Vale, a diver reopening a starved reef inlet to establish a winter route for ordinary crews",
  }),
  bossWork(24, "b24-isen", {
    title: "Isen Pike",
    subtitle: "Passage Compact · Dungeon d09",
    caption:
      "A cargo assessor keeping promises measurable enough to survive leadership changes. Precise contracts cannot substitute for trust.",
    tags: ["Boss", "Passage Compact", "Dungeon d09"],
    alt: "Isen Pike, a cargo assessor negotiating measurable promises at a mountain trade station with living cargo",
  }),

  // Dungeons (25-36)
  dungeonWork(25, "d01-foundry", {
    title: "The Foundry Nursery",
    subtitle: "Annular trench · Dungeon d01",
    caption:
      "A cooling breach opened a warm nursery basin. Evacuated workers once diverted hammer shifts; occupiers restarted presses to drive Vorrak towards intruders.",
    tags: ["Dungeon", "Foundry", "Cinder Mutual", "Boss: Vorrak, Ithraden"],
    alt: "An annular trench with four solid basalt islands, weak crust between them, and a controllable cooling bypass beneath a foundry",
  }),
  dungeonWork(26, "d02-reef", {
    title: "The Starved Reef Inlet",
    subtitle: "Vertical pressure vault · Dungeon d02",
    caption:
      "Three routes remain: an upper spiral inspection stair, a middle market bridge, and a lower ferry basin. They reconnect through valve rooms.",
    tags: ["Dungeon", "Reef", "Tide Witness", "Boss: Karveth, Brigid"],
    alt: "A spiral inspection stair, inhabited market bridge, and ferry basin descending through a huge pressure vault beside a suspended counterweight",
  }),
  dungeonWork(27, "d03-burial", {
    title: "The Occupied Burial Avenue",
    subtitle: "Siege calibration · Dungeon d03",
    caption:
      "An occupied burial avenue hides a siege calibration method. Saving the quieter annex yields supply references to a vanished road survey.",
    tags: ["Dungeon", "Burial", "Pale Line", "Boss: Sabine"],
    alt: "An occupied burial avenue with siege calibration equipment, a quieter annex, and references to a vanished road survey",
  }),
  dungeonWork(28, "d04-mineral", {
    title: "The Disputed Crossing",
    subtitle: "Mineral frontier · Dungeon d04",
    caption:
      "A disputed crossing forces surveyors to face an equally competent rival. Evidence of altered mineral growth makes Serevra a necessary witness.",
    tags: [
      "Dungeon",
      "Mineral",
      "Meridian Survey",
      "Pale Line",
      "Boss: Corvin, Serevra",
    ],
    alt: "A disputed mineral crossing with altered growth patterns, surveyed by rival expeditions in a forest frontier",
  }),
  dungeonWork(29, "d05-mountain", {
    title: "The Mountain Road Blockade",
    subtitle: "Obsolete artillery · Dungeon d05",
    caption:
      "The mountain road is blocked by obsolete artillery and a captain trying to claim it. Saving a stranded evacuation column yields the blockade's launch schedule.",
    tags: ["Dungeon", "Mountain", "Kiln and Keel", "Boss: Vorrak"],
    alt: "A mountain road blocked by obsolete artillery with a captain claiming it, a stranded evacuation column below",
  }),
  dungeonWork(30, "d06-impossible", {
    title: "The Bounded Impossible Chamber",
    subtitle: "Missing surveyors · Dungeon d06",
    caption:
      "The missing surveyors are trapped in a bounded impossible chamber. Their recovery provides an alternate exterior road plan.",
    tags: ["Dungeon", "Chamber", "Pale Line", "Boss: Jolant"],
    alt: "A bounded impossible chamber where missing surveyors are trapped, with an alternate exterior road plan visible",
  }),
  dungeonWork(31, "d07-seed", {
    title: "The Thawing Seed Vault",
    subtitle: "Controlled warming · Dungeon d07",
    caption:
      "Two expeditions must agree on custody while the seed vault thaws. Rivalry becomes a workable alliance with visible losses and shared transport.",
    tags: ["Dungeon", "Seed Vault", "White Vigil", "Boss: Kethrane"],
    alt: "A thawing seed vault with controlled warming expertise, two expeditions negotiating custody of viable transport routes",
  }),
  dungeonWork(32, "d08-crater", {
    title: "The Forest in the Stone",
    subtitle: "Living mineral seam · Dungeon d08",
    caption:
      "A living mineral seam promises the expedition's fortune until extraction accelerates a parasite outbreak. Fenwick must sign a lower-yield contract.",
    tags: ["Dungeon", "Crater", "Meridian Survey", "Boss: Fenwick"],
    alt: "A living mineral seam in a crater where extraction has accelerated a parasite outbreak, with a financier signing a lower-yield contract",
  }),
  dungeonWork(33, "d09-trade", {
    title: "The Mountain Trade Station",
    subtitle: "Seed stock custody · Dungeon d09",
    caption:
      "The mountain court can open the final route, but its old apparatus contradicts fair trial terms. Kethrane testifies to the agreement.",
    tags: [
      "Dungeon",
      "Trade Station",
      "Passage Compact",
      "White Vigil",
      "Boss: Isen, Kethrane",
    ],
    alt: "A mountain trade station court where seed stock custody is negotiated, with an old apparatus contradicting fair trial terms",
  }),
  dungeonWork(34, "d10-harbour", {
    title: "The Harbour That Refused",
    subtitle: "Controlled premature launch · Dungeon d10",
    caption:
      "Shipwrights sabotage their own launch work while recovered components turn into a controlled premature launch. Liberation requires a quiet exit for the harbour predator.",
    tags: ["Dungeon", "Harbour", "Kiln and Keel", "Boss: Vorrak, Ithraden"],
    alt: "A harbour where shipwrights sabotage launch work, recovered components enabling a controlled premature launch with a predator given quiet exit",
  }),
  dungeonWork(35, "d11-desert", {
    title: "The Water Under Stars",
    subtitle: "Desert observation · Dungeon d11",
    caption:
      "A desert observation validates the new route, but a scholar seeks exclusive control. Independent measurements publish the water map.",
    tags: ["Dungeon", "Desert", "Meridian Survey", "Boss: Corvin, Fenwick"],
    alt: "A desert observation site where independent measurements establish a water map, publishing against a scholar seeking exclusive control",
  }),
  dungeonWork(36, "d12-bridge", {
    title: "The Road at the Edge",
    subtitle: "Exterior road · Dungeon d12",
    caption:
      "Records from the bells, survey and harbour campaign reveal a local bridge interdiction. The convoy is protected, but Malachar's prison remains untouched.",
    tags: [
      "Dungeon",
      "Bridge",
      "Pale Line",
      "Void Ascendant",
      "Boss: Malachar",
    ],
    alt: "An exterior road at the frontier edge with a local bridge interdiction revealed by campaign records, Malachar's prison untouched in the distance",
  }),
];

export const SOVEREIGN_DEPTHS_WORK_COUNT = SOVEREIGN_DEPTHS_WORKS.length;
