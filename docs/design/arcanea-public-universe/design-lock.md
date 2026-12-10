# Design lock: Arcanea public universe

Scope: the arcanea.ai home page and the Explore, Become, Play and Sanctuaries
journeys, plus Gate and Godbeast detail pages. Branch
`claude/arcanea-public-universe-97vxm7`.

Authority read before building: `AGENTS.md`, `TASTE.md`, `DESIGN.md`,
`.arcanea/lore/CANON_LOCKED.md`, `.arcanea/lore/GUARDIAN_VISUAL_CANON_AUDIT.md`,
and the identity atlases in `apps/web/data/arcanea-*-identities.v1.json`.
Those documents outrank the web-release-gate skill and this file.

## User and job

A first-time visitor who has never heard of Arcanea. In thirty seconds they
should know it is a universe with a shape (ten Gates), see four things they can
do, and have one real next action. Technology comes second.

## Three directions compared

| | A. Ten thresholds | B. Atlas first | C. Library first |
|---|---|---|---|
| Opening | Ten-ring Gate emblem, serif headline, four journey doors | Interactive world map as the hero | Wall of book covers |
| Depends on | Gate table only (locked) | Realm geography, mostly staging canon | One published novel with art |
| Identity risk | None: draws no Guardian or Godbeast | Realms are staging; two are held back | Covers are art for one book |
| Mobile | One column, ring behind the copy | Map needs a different mobile model | Cover grid is the generic pattern |
| Journey coverage | All four | Explore only | Read only |

**Chosen: A.** It is the only direction that can be built entirely from locked
canon. The Guardian visual audit forbids a definitive Guardian image until
identity fields are approved, which rules out portrait-led heroes. B and C
survive as sections: the atlas is a home section and the novel is the Read door.

## Rules applied

- **Typography.** Instrument Serif for headlines (editorial accent), Geist for
  everything else, through `--arc-font-editorial` and `--arc-font-body`.
- **Colour.** Tokens only. Element accents are set once in
  `universe.module.css` (`--u-accent`) from `--arc-fire`, `--arc-earth`,
  `--arc-void`, `--arc-crystal` and the gold scale. No raw hex in components.
- **Motion.** One moment: the ring eases in once (1100 ms, expo-out) and its
  rings drift at 150 to 350 s per turn. Transform and opacity only. Under
  `prefers-reduced-motion: reduce` the drift and entrance are removed and the
  static ring still tells the whole story. Hover states use colour and padding,
  not scale.
- **Mobile.** 375 px is the primary target. The ring moves behind the journey
  bar instead of behind the copy. No horizontal scroll at 375, 768 or 1440.
- **Imagery.** Only art already in the repo and labelled: the Las Tierras de Luz
  cover and the Weight of Wonders place images (marked experimental). The
  Gates are drawn as an emblem, not as figures.
- **Voice.** Verbs over adjectives, present tense, no frequencies, no banned
  phrases from `TASTE.md` Gate 2.

## Canon honesty rules built into the code

1. Gate order, names, domains, Guardian and Godbeast bonds come from the vault
   table. `scripts/build-universe-canon.mjs` regenerates them and
   `pnpm --dir apps/web test:universe` fails when the committed JSON is stale.
2. Guardian face, body, age and garment, and Godbeast form, are rendered as
   open. Creator proposals in the identity atlases (for example Godbeast
   morphology candidates and the blocked-reason notes) are never shown.
3. Worlds under specialist review or held back by a canon decision appear by
   name only.
4. No page prints a frequency. A test scans every new page and the JSON.
5. New narrative surface (Gate Trials) is labelled a draft and reuses the
   Guardian profile text; it adds only interface labels.
6. Experimental material (Weight of Wonders) is badged experimental and carries
   the AI-generated notice.

## Deviation from TASTE.md, for the owner to confirm

`TASTE.md` Gate 5 puts the chat input above the fold. The brief asked for the
universe to come before the technology, so the input moved into the Create door
(`Start with one sentence`, below the first screen). The old chat box was not
reused: it prints invented telemetry (see `audit.md`).

## Analytics

`trackCtaClick` with static slugs, no user text. Events: hero actions, each
journey link, door links, Gate and Godbeast page actions, `trial_start` and
`trial_complete`. No new event types.

## Non-goals

Checkout, payments, auth, API routes, the existing Guardian and Library pages,
localized homepages, and canon files. None were edited.

## Rollback

Revert the merge commit. The only edits to existing files are `app/page.tsx`,
`app/sitemap.ts`, `app/llms.txt/route.ts`, the navbar, the Atlas metadata, one
link on `/lore/gates` and one `package.json` script. No URL was renamed or
removed.
