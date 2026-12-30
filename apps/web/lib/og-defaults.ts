/**
 * Shared Open Graph images.
 *
 * Next.js replaces the whole `openGraph` object when a page sets its own, so
 * any page-level `openGraph` must repeat `images` or the root layout's image
 * is lost. Import these instead of copying the paths.
 */

export const DEFAULT_OG_IMAGES = [
  {
    url: "/brand/arcanea-og.jpg",
    width: 1200,
    height: 630,
    alt: "Arcanea — Creative Intelligence Platform",
  },
];

export const ACADEMY_OG_IMAGES = [
  {
    url: "/guardians/v3/aiyami-hero-v3.webp",
    width: 1024,
    height: 1024,
    alt: "Aiyami — Guardian of the Crown Gate",
  },
];
