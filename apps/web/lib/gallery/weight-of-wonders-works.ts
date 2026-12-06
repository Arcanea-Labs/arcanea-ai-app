/**
 * The Weight of Wonders — Arcanea Genesis Season collection.
 * 3 boss encounters + 3 living dungeons in an experimental trilogy.
 * Follow a river through a storm-bird's orchard, an inhabited dam, and a sanctuary that keeps the names of its refugees.
 */

export interface WonderWork {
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

const BOSS_W = 1536;
const BOSS_H = 1024;
const DUNGEON_W = 1672;
const DUNGEON_H = 941;
const VESRANE_W = 1024;
const VESRANE_H = 1536;

function wonderWork(
  order: number,
  slug: string,
  fields: Omit<WonderWork, "slug" | "order" | "image" | "ogSource" | "href"> & {
    alt: string;
    width: number;
    height: number;
  },
): WonderWork {
  const { alt, width, height, ...rest } = fields;
  return {
    ...rest,
    slug,
    order,
    image: {
      src: `/images/weight-of-wonders/${slug}.webp`,
      width,
      height,
      alt,
    },
    ogSource: `/images/weight-of-wonders/og/${slug}.jpg`,
    href: `/gallery/weight-of-wonders/${slug}`,
  };
}

export const WEIGHT_OF_WONDERS_WORKS: readonly WonderWork[] = [
  // Orvess - The Last Abutment (Boss)
  wonderWork(1, "orvess", {
    title: "Orvess",
    subtitle: "The Last Abutment · Boss",
    caption:
      "An ancient flood engine still protects a boundary that leaves half its city outside. Saving it means changing what it was built to save.",
    tags: ["Boss", "Flood Engine", "Experimental", "Dungeon: Breathing City"],
    alt: "Orvess, a colossal ancient flood engine bracing bronze and ceramic limbs across a flooded dam with a working water conduit through its torso and a tiny engineer on the foreground gantry",
    width: BOSS_W,
    height: BOSS_H,
  }),

  // Breathing City (Dungeon)
  wonderWork(2, "breathing-city", {
    title: "The City That Holds Its Breath",
    subtitle: "An Inhabited Pressure Vault · Dungeon",
    caption:
      "Families have made homes inside a dam's maintenance galleries. Every new route changes the water beneath somebody's floor.",
    tags: ["Dungeon", "Pressure Vault", "Experimental", "Boss: Orvess"],
    alt: "A spiral inspection stair, inhabited market bridge, and ferry basin descending through a huge pressure vault beside a suspended counterweight",
    width: DUNGEON_W,
    height: DUNGEON_H,
  }),

  // Vesrane - Keeper of Borrowed Faces (Boss)
  wonderWork(3, "vesrane", {
    title: "Vesrane",
    subtitle: "Keeper of Borrowed Faces · Boss",
    caption:
      "She lent the dead's identities to people who needed to disappear. Now she decides who is allowed to become themselves again.",
    tags: ["Boss", "Identity", "Experimental", "Dungeon: Unreturned Names"],
    alt: "Vesrane, a mature woman in a black coat with one pale fold, holding a porcelain mask and a taut dark thread in a flooded limestone registry",
    width: VESRANE_W,
    height: VESRANE_H,
  }),

  // Unreturned Names (Dungeon)
  wonderWork(4, "unreturned-names", {
    title: "The Palace of Unreturned Names",
    subtitle: "A Sanctuary with a Price · Dungeon",
    caption:
      "A flooded registry recognizes the name you carry. Its oldest exit was closed by an order, not a curse.",
    tags: ["Dungeon", "Registry", "Experimental", "Boss: Vesrane"],
    alt: "Sparse porcelain masks occupy tall limestone stelae above black water; a refugee procession follows stepping stones past a registration counter",
    width: DUNGEON_W,
    height: DUNGEON_H,
  }),

  // Qorath - The Storm's Heir (Boss)
  wonderWork(5, "qorath", {
    title: "Qorath",
    subtitle: "The Storm's Heir · Boss",
    caption:
      "A vast territorial bird attacks the collectors that threaten its nest. Those same towers keep the richest orchards watered.",
    tags: ["Boss", "Storm Bird", "Experimental", "Dungeon: Storm Orchard"],
    alt: "Qorath, a colossal rust-breasted bird with slate-blue face banking over an orchard keeper, its long pale wings opening above immense storm clouds",
    width: BOSS_W,
    height: BOSS_H,
  }),

  // Storm Orchard (Dungeon)
  wonderWork(6, "storm-orchard", {
    title: "The Orchard Above the Storm",
    subtitle: "A Cultivated Wilderness · Dungeon",
    caption:
      "Fruit trees grow above the thunderclouds. Across the ridge, a carefully maintained channel has been dry for three years.",
    tags: ["Dungeon", "Orchard", "Experimental", "Boss: Qorath"],
    alt: "An orchard worker repairing a windbreak among fruit terraces, water channels, and houses rooted in sunlit cliffs above a vast storm",
    width: DUNGEON_W,
    height: DUNGEON_H,
  }),
];

export const WEIGHT_OF_WONDERS_WORK_COUNT = WEIGHT_OF_WONDERS_WORKS.length;
