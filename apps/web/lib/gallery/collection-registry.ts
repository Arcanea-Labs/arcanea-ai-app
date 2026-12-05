/**
 * Canonical Arcanea Collection Registry (arcanea.collection_registry.v1).
 * Unifies seasonal art collections behind one declarative contract instead of duplicating
 * per-collection page trees and CSS modules.
 */
import { ASCENT_PATH, ASCENT_WORKS } from "./the-ascent";

export interface ArcaneaCollectionWork {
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

export interface ArcaneaCollection {
  schemaVersion: "arcanea.collection_registry.v1";
  id: string;
  slug: string;
  visualRevision: string;
  season: "Genesis Season" | "Expansion";
  title: string;
  subtitle: string;
  description: string;
  canonicalPath: string;
  loreCanonSource: string;
  rights: string;
  updatedAt: string;
  status: "published" | "staged-in-main";
  works: readonly ArcaneaCollectionWork[];
}

export const ARCANEA_COLLECTION_REGISTRY: readonly ArcaneaCollection[] = [
  {
    schemaVersion: "arcanea.collection_registry.v1",
    id: "the-ascent",
    slug: "the-ascent",
    visualRevision: "v1@2026-12-05-arcanea-the-ascent",
    season: "Genesis Season",
    title: "The Ascent",
    subtitle: "Ten Guardians in liquid glass · Foundation to Source",
    description:
      "Arcanea's flagship Guardian portrait collection ordered by Gate from Foundation to Source.",
    canonicalPath: ASCENT_PATH,
    loreCanonSource: ".arcanea/lore/CANON_LOCKED.md",
    rights: "Arcanea Original IP · Provenance-tracked master edition",
    updatedAt: "2026-12-04",
    status: "staged-in-main",
    works: ASCENT_WORKS.map((work) => ({
      slug: work.slug,
      order: work.order,
      title: work.guardian,
      subtitle: `${work.gate} Gate · ${work.element} · Godbeast ${work.godbeast}`,
      caption: work.caption,
      tags: [work.element, work.gate, "Liquid Glass"],
      image: work.image,
      ogSource: work.ogSource,
      href: `${ASCENT_PATH}/${work.slug}`,
    })),
  },
  {
    schemaVersion: "arcanea.collection_registry.v1",
    id: "sovereign-depths",
    slug: "sovereign-depths",
    visualRevision: "v1@2026-12-05-arcanea-sovereign-depths",
    season: "Genesis Season",
    title: "The Sovereign Depths",
    subtitle: "Submerged cathedrals & ancient dungeon encounters",
    description:
      "Worldbuilding collection covering 24 bosses and 12 living dungeons beneath the cobalt gulf.",
    canonicalPath: "/gallery/sovereign-depths",
    loreCanonSource: "apps/web/lib/visual-encyclopedia/sovereign-depths.ts",
    rights: "Arcanea Original IP · Worldbuilding Encounters",
    updatedAt: "2026-11-28",
    status: "published",
    works: [
      {
        slug: "d02-limestone-cathedral",
        order: 1,
        title: "Submerged Limestone Cathedral",
        subtitle: "Sovereign Depths · Cobalt Gulf Crossing",
        caption:
          "A submerged limestone cathedral and living reef descend into a cobalt gulf with black stairs and tiny divers.",
        tags: ["Water", "Dungeon", "Environment"],
        image: {
          src: "/images/sovereign-depths/d02.webp",
          width: 1672,
          height: 940,
          alt: "A submerged limestone cathedral and living reef descend into a cobalt gulf, with black stairs, a broken crossing and tiny divers.",
        },
        href: "/gallery/sovereign-depths",
      },
    ],
  },
  {
    schemaVersion: "arcanea.collection_registry.v1",
    id: "firstlight-02",
    slug: "firstlight-02",
    visualRevision: "v1@2026-12-05-arcanea-firstlight-02",
    season: "Genesis Season",
    title: "The Kindred Realms (Firstlight 02)",
    subtitle: "Companions, glasshouse towns & cooperation trials",
    description:
      "Experimental character study featuring six companions, two giants, and twenty reference scenes.",
    canonicalPath: "/gallery/firstlight-02",
    loreCanonSource: "apps/web/app/gallery/firstlight-02/collection.tsx",
    rights: "Arcanea Original IP · Character Studies",
    updatedAt: "2026-11-28",
    status: "published",
    works: [
      {
        slug: "seli-pocket-weatherkeeper",
        order: 1,
        title: "Seli, The Pocket Weatherkeeper",
        subtitle: "Firstlight 02 · Companion Study",
        caption:
          "Seli shelters travelling artisans beneath an umbrella-shaped raincloud in morning glasshouse light.",
        tags: ["Companion", "Light", "Character"],
        image: {
          src: "/images/firstlight-02/seli-hero.webp",
          width: 1680,
          height: 960,
          alt: "Seli, The Pocket Weatherkeeper sheltering travelling artisans in morning light inside a terraced glasshouse town.",
        },
        href: "/gallery/firstlight-02",
      },
    ],
  },
  {
    schemaVersion: "arcanea.collection_registry.v1",
    id: "weight-of-wonders",
    slug: "weight-of-wonders",
    visualRevision: "v1@2026-12-05-arcanea-weight-of-wonders",
    season: "Genesis Season",
    title: "The Weight of Wonders",
    subtitle: "Architectural constructs & dam infrastructure",
    description:
      "Atlas and encounter desk detailing monumental civic beings engineered from bronze and ceramic.",
    canonicalPath: "/gallery/weight-of-wonders",
    loreCanonSource: "apps/web/lib/visual-encyclopedia/weight-of-wonders.ts",
    rights: "Arcanea Original IP · Construct Atlas",
    updatedAt: "2026-11-28",
    status: "published",
    works: [
      {
        slug: "orvess",
        order: 1,
        title: "Orvess of the Flooded Dam",
        subtitle: "Weight of Wonders · Civic Construct",
        caption:
          "Orvess braces bronze and ceramic limbs across a flooded dam with a working water conduit through its torso.",
        tags: ["Construct", "Earth", "Architecture"],
        image: {
          src: "/images/weight-of-wonders/orvess.webp",
          width: 1536,
          height: 798,
          alt: "Orvess braces bronze and ceramic limbs across a flooded dam, a working water conduit through its torso and a tiny engineer on the foreground gantry.",
        },
        href: "/gallery/weight-of-wonders",
      },
    ],
  },
  {
    schemaVersion: "arcanea.collection_registry.v1",
    id: "gentle-powers",
    slug: "gentle-powers",
    visualRevision: "v1@2026-12-05-arcanea-gentle-powers",
    season: "Genesis Season",
    title: "Gentle Powers",
    subtitle: "Quiet elemental harmonies across Arcanea",
    description:
      "Curated Genesis Season collection examining restraint, domestic magic, and quiet world craft.",
    canonicalPath: "/gallery/gentle-powers",
    loreCanonSource: "apps/web/lib/visual-encyclopedia/gentle-powers.ts",
    rights: "Arcanea Original IP · Genesis Archive",
    updatedAt: "2026-11-28",
    status: "published",
    works: [
      {
        slug: "gentle-powers-study",
        order: 1,
        title: "Gentle Powers Plate",
        subtitle: "Genesis Archive · Editorial Study",
        caption:
          "Representative work from Gentle Powers, registered in the unified collection catalog.",
        tags: ["Spirit", "Study"],
        image: {
          src: "/images/gentle-powers/plate-01.webp",
          width: 1408,
          height: 768,
          alt: "Calm nocturnal pavilion scene illuminated by warm amber lanterns in the Gentle Powers study.",
        },
        href: "/gallery/gentle-powers",
      },
    ],
  },
];

export function getArcaneaCollection(
  slug: string,
): ArcaneaCollection | undefined {
  return ARCANEA_COLLECTION_REGISTRY.find((c) => c.slug === slug);
}

export interface CollectionNavSummaryItem {
  slug: string;
  title: string;
  season: ArcaneaCollection["season"];
  canonicalPath: string;
  workCount: number;
  visualRevision: string;
}

export function getCollectionNavSummary(): CollectionNavSummaryItem[] {
  return ARCANEA_COLLECTION_REGISTRY.map((c) => ({
    slug: c.slug,
    title: c.title,
    season: c.season,
    canonicalPath: c.canonicalPath,
    workCount: c.works.length,
    visualRevision: c.visualRevision,
  }));
}

export interface AdjacentWorksResult {
  current: ArcaneaCollectionWork;
  previous: ArcaneaCollectionWork;
  next: ArcaneaCollectionWork;
  index: number;
  total: number;
}

export function getAdjacentWorks(
  collection: ArcaneaCollection,
  workSlug: string,
): AdjacentWorksResult | null {
  const works = collection.works;
  if (works.length === 0) return null;
  const idx = works.findIndex((w) => w.slug === workSlug);
  const currentIndex = idx >= 0 ? idx : 0;
  const prevIndex = (currentIndex + works.length - 1) % works.length;
  const nextIndex = (currentIndex + 1) % works.length;
  return {
    current: works[currentIndex],
    previous: works[prevIndex],
    next: works[nextIndex],
    index: currentIndex,
    total: works.length,
  };
}

export function buildCollectionJsonLd(
  collection: ArcaneaCollection,
  baseUrl = "https://www.arcanea.ai",
) {
  const cleanBase = baseUrl.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: collection.title,
    description: collection.description,
    url: `${cleanBase}${collection.canonicalPath}`,
    mainEntity: {
      "@type": "ImageGallery",
      name: collection.title,
      numberOfItems: collection.works.length,
      hasPart: collection.works.map((work) => ({
        "@type": "VisualArtwork",
        name: work.title,
        description: work.caption,
        url: `${cleanBase}${work.href}`,
        image: work.image.src.startsWith("http")
          ? work.image.src
          : `${cleanBase}${work.image.src}`,
        position: work.order,
      })),
    },
  };
}
