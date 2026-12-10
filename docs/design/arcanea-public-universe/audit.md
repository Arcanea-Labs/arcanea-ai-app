# Audit: arcanea.ai before this change

Method: production build of `main` at the branch base, served locally with
`next start`, captured at 375, 768 and 1440 px (`screens/before-*`), plus a read
of the routes, data files and canon documents. Findings are what was observed in
this session. "Not changed" means the finding is real and left for its owner.

## What already existed

The app has 106 top-level routes. Most of the requested surfaces exist:
`/atlas`, `/lore` (Gates, Guardians, Godbeasts, elements, wisdoms),
`/library` and `/books`, `/records` and `/music`, `/academy`, `/studio`,
`/shop`, `/worlds`, `/quiz`, `/challenges`, `/arcs`, `/gallery/firstlight-02`
(a playable cooperation trial) and `/gallery/weight-of-wonders`.
Missing as destinations: a journey layer (Explore, Create, Become, Play),
per-Gate pages, per-Godbeast pages, a Sanctuaries page and a Play hub.

## Findings

| # | Finding | Evidence | Action |
|---|---|---|---|
| 1 | Home opened as a technical pitch: "Build persistent world graphs with autonomous agents", mono-type status badges, no mention of the universe above the fold. | `before-home-*.png`; `app/v3/v3-content.tsx` | Replaced on `/` |
| 2 | The home chat box prints invented telemetry: a fixed model name "gemini-4-argon", a "latency" computed as `16 + (words % 7)`, and static "stream-ready" and "zero-rpg-chrome" labels. `TASTE.md` Gate 7 forbids faked status. | `app/v3/hero-chat-box.tsx` lines 58-59, 80, 139, 172-186 | Not reused. Still rendered by `app/[locale]/page.tsx` (see 3) |
| 3 | Localized homepages still render the old home composition. | `app/[locale]/page.tsx` imports `v3-content` | Not changed: needs translations and an owner decision |
| 4 | Guardian detail pages present portrait art as identity and put frequencies in titles, descriptions and JSON-LD. The Guardian visual audit says no source locks face, body, age or garment, and `TASTE.md` says frequencies are backend-only. | `app/lore/guardians/[name]/page.tsx`; `.arcanea/lore/GUARDIAN_VISUAL_CANON_AUDIT.md` | Not changed. New Gate pages avoid both |
| 5 | `public/guardians/leyla-hero.webp` and `public/guardians/aiyami-hero.webp` are byte-identical (same MD5). No code references the root-level files. | `md5sum` | Not changed |
| 6 | `/records` lists releases with track counts and durations (for example "10 tracks, 47:23"). The repo holds no audio files and one verified audio link (a Suno playlist). The counts are unverified. `/music` has Spotify and SoundCloud links set to `#`. | `app/records/page.tsx`; `app/music/music-content.tsx` lines 131-132 | Not changed. Home links only to the verified playlist |
| 7 | `/lore/gates` hard-codes Gate data in a 500-line client component, including a frequency in the text, and can drift from the vault. | `app/lore/gates/page.tsx` | One link added to the new per-Gate pages; content not changed |
| 8 | `/atlas` metadata compared the page to named authors ("Tolkien-grade", "Sandersonian") and used internal jargon. | `app/atlas/page.tsx` | Metadata rewritten in plain words |
| 9 | Committed `packages/world-engine/dist` is stale (no `projectAtlasStaging`), so `apps/web` does not build from a fresh checkout until the workspace packages are built. | First `next build` failed on `/atlas` | Not committed; CI must build packages first |
| 10 | Existing homepage smoke test renders harness HTML, not the real page, so it cannot catch homepage regressions. | `e2e/smoke.spec.ts` | New `e2e/universe.spec.ts` hits a real server |

## Not verified

- Firstlight 02 art is hosted on a remote blob store that this sandbox could not
  reach. The broken image in `before-home-*` is therefore environmental. Those
  images were not inspected.
- `/records` did not reach network idle within 45 s at 768 and 1440 px, so only
  its 375 px baseline exists. Cause not investigated.
- No production or preview deployment was inspected.
