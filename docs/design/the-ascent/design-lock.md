# Design lock: The Ascent (/gallery/the-ascent)

## Direction

Vertical ascent. Ten full-width plates, Foundation at the top of the climb and Source at the end, hung from a single thread of light that shifts from Atlantean teal to Arcanean gold. Liquid-glass caption panels overlap each portrait and alternate sides on desktop; on mobile they stack under the image.

Compared against:

- Masonry grid with lightbox: already exists at /gallery/guardians, and a grid has no order, so it cannot say "ascent".
- Horizontal pinned GSAP scroll: heavier JS, fragile at 375px, and it would put the LCP behind a script. Rejected for mobile-first and performance.

## Assets

Only the ten v4 Guardian portraits (`public/guardians/v4/*-hero-v4.webp`, 1408×768). They are the only Guardian set with no burned-in text. Divine-bond and Godbeast images carry all-caps labels and Hz values, which TASTE.md bans from user-facing surfaces.

Derived files: `public/images/the-ascent/og/*.jpg`, 1200×630 crops of the same portraits, used by the OG renderer because Satori cannot decode WebP.

## Tokens

Colours come from `--arc-*` variables; per-plate glow uses the element token for that Gate. Type: Instrument Serif for names and titles (`--arc-font-editorial`), Geist for body, JetBrains Mono for gate labels. Sentence case everywhere, no `text-transform: uppercase`.

## Motion

CSS only, no client JS on the page.

- Hero: one rise-in (opacity and transform, 900 ms, expo-out, 80 ms stagger).
- Plates: scroll-linked reveal via `animation-timeline: view()`, opacity and transform only, gated by `@supports`.
- Hover: a dimming veil fades out; arrow nudges 3 px.
- `prefers-reduced-motion: reduce`: every animation is off and all content is visible at rest.

## SEO

Each work has its own route, canonical, metadata, generated OG image, `VisualArtwork` and `BreadcrumbList` JSON-LD, and a sitemap entry with its image. The collection page has an `ImageGallery` JSON-LD listing all ten.
