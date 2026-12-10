# Production-readiness assessment

Status: **draft PR, not ready to merge.** Build, types, lint and route tests pass
in the build sandbox. Nothing here has been seen on a preview deployment, reviewed
by a second provider, or measured for performance. Per `AGENTS.md`, that review
and the owner decisions below are required before merge.

Implementation owner: Claude (Anthropic). Review should come from a different
provider (Codex or Grok) on the exact head SHA of the PR.

## Verified in this session

| Check | Command | Result |
|---|---|---|
| Canon data matches vault and profiles | `node scripts/build-universe-canon.mjs --check` | current |
| Canon, journey and honesty unit tests | `pnpm --dir apps/web test:universe` | 10 pass, 0 fail |
| Types | `pnpm --dir apps/web run type-check` | exit 0 |
| Lint (whole app, zero warnings allowed) | `pnpm --dir apps/web run lint` | exit 0 |
| Production build | `pnpm --dir apps/web exec next build` | exit 0, 740 static pages (714 before: 10 Gate, 10 Godbeast, 5 journey pages and `canon.json`) |
| Route, journey, canon-honesty, motion and structured-data tests against `next start` | `playwright test e2e/universe.spec.ts` | 41 pass, 0 fail |
| Lore linter on new files | `node .claude/ci/lore-lint.mjs` (from the `arcanea` repo) | clean, 11 files |
| Estate guard (a route handler was added) | `node .claude/ci/estate-guard-scan.mjs --root .` | 0 critical, 0 high; 9 medium and 224 low pre-existing, none in the files of this change |
| Existing tests next to the edits | `__tests__/app/sitemap.test.mjs`, `__tests__/components/lore/gates-preview.test.mjs` | 1 pass, 18 pass |
| Layout | before and after captures at 375, 768, 1440 px | 0 px horizontal overflow on all 27 after-captures |

The Playwright run used the sandbox's preinstalled Chromium through a temporary
config that turned video and trace off (the repo config records video, which
needs an ffmpeg build the sandbox lacks). That config was deleted and is not in
the diff. Console errors from Vercel Analytics and Speed Insights scripts (404
under a local `next start`) are filtered in the spec as environmental.

Screenshots: `screens/`. Home is cropped to its first 7000 px in the evidence
files; the full pages are longer.

## Not verified

- **Performance.** No Lighthouse or Core Web Vitals measurement was taken, so no
  number is claimed. The hero is an inline SVG with CSS animation and no JS
  beyond hydration; the platform section still loads the old 1,886-line chunk
  after the universe sections.
- **A preview deployment.** Nothing was deployed or inspected on Vercel.
- **Analytics receipt.** `trackCtaClick` calls are in place; the sandbox cannot
  receive Vercel Analytics, so delivery was not observed.
- **Assistive technology.** Focus order and live regions were tested with
  keyboard automation only. No screen reader pass.
- **Real devices.** Emulated viewports only.
- **Light theme.** The site has no theme provider; it is dark only.
- **Remote art.** Firstlight 02 images live on a remote blob store that the
  sandbox could not reach.
- **Canon evaluation.** The `canon-evaluation` skill (lore-release-gate phase 5)
  was not run. The new surfaces add interface labels only and reuse Guardian
  profile text, but the scored, adversarially tested evaluation is outstanding.
- **CI wiring.** `.github/workflows` was not touched, so CI does not yet run
  `test:universe` or `e2e/universe.spec.ts`.

## Decisions for Frank

1. **Chat input position.** It moved below the first screen (into Create).
   `TASTE.md` Gate 5 says above the fold. Confirm or revert.
2. **Localized homepages.** `/de` and the other locales still render the old
   hero, including the invented telemetry in the chat box. Needs translations.
3. **`/records`.** Track counts and durations are unverified; the repo has no
   audio. Verify, label as concept, or remove.
4. **Guardian pages.** They show portraits as identity and print frequencies in
   metadata. The canon audit and `TASTE.md` both say not to. Identity is an
   open canon decision; the new Gate pages do not depend on it.
5. **Duplicate image.** `leyla-hero.webp` and `aiyami-hero.webp` are identical
   and unreferenced. Delete is a content call.
6. **Home length.** 39.5k px at 375 px (33.0k before). The new sections sit above
   the old platform section. Trimming that section would shorten it; it was left
   whole to keep the builder funnel.
7. **Gate Trials as canon surface.** Labelled a draft adventure, built from
   existing profile text. Promotion or expansion goes through `/lock-decision`.

## Risks

- `canon.generated.json` is committed and can go stale; `test:universe` catches
  that, but only if something runs it.
- `/lore/gates/[slug]` and `/lore/godbeasts/[slug]` set `dynamicParams = false`,
  so a new Gate slug 404s until the data changes. Intended: the Gate set is locked.
- The floating assistant button on narrow screens overlaps text on some pages
  (visible in `screens/after-gate-trials-375.webp`). It is a global widget and
  was not changed.
- `packages/*/dist` must be built before `apps/web` builds from a clean
  checkout. This branch does not commit rebuilt `dist` files.

## Before merge

1. Mark the PR ready and request an independent review on the final head SHA.
2. Run the Vercel preview and open the six journey pages and one Gate page on a
   phone.
3. Run `canon-evaluation` on the Gate Trials and the Gate and Godbeast pages.
4. Add `test:universe` and the e2e spec to CI.
5. Resolve decisions 1 to 4.
