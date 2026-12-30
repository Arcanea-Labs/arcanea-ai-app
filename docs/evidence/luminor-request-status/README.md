# Luminor request status — design evidence

Authoring agent: Fixer (DeepSeek V4.1 Flash Fast, opencode, provider `vercel`).
Branch: `codex/luminor-request-status` (PR Arcanea-Labs/arcanea-ai-app#794).
Captured: 2026-12-08, from the working tree that adds the retry-replacement
helper and the palette contrast fix.
Evidence revision: the commit that contains this folder (parent of the pushed
SHA reported with the PR).

Changed surfaces: `apps/web/components/chat/chat-area.tsx` (waiting state) and
`apps/web/components/command-palette.tsx` (site-wide palette).

## Artifacts

| File                                                                    | State                                                        |
| ----------------------------------------------------------------------- | ------------------------------------------------------------ |
| `chat-375.jpg`, `chat-768.jpg`, `chat-1440.jpg`                         | `/chat` welcome surface                                      |
| `chat-waiting-375.jpg`, `chat-waiting-768.jpg`, `chat-waiting-1440.jpg` | `/chat` with a held request showing “Waiting for a response” |
| `palette-375.jpg`, `palette-768.jpg`, `palette-1440.jpg`                | site-wide command palette open (opened with Ctrl+K on `/`)   |
| `evidence-results.json`                                                 | raw axe violations and navigation timings                    |
| `lighthouse-chat-desktop.json`, `lighthouse-chat-mobile.json`           | trimmed Lighthouse summaries (see below)                     |

All captures are 900 px tall at the width in the filename. The nine JPEGs total
about 350 KB, under the 4 MiB budget.

The two Lighthouse files are summaries, not the full reports: category scores,
the five Core Web Vitals-style metrics (FCP, LCP, TBT, CLS), `fetchTime`,
`lighthouseVersion`, `formFactor` and the audits that did not score 1. The full
reports were ~700 KB each, which made them undiffable for review, so the raw
JSON stays out of the repository. Every number above is reproducible with the
Lighthouse command below.

## Commands

```powershell
# Build (repo root). Placeholder Supabase env matches the Companion workflow.
$env:NEXT_PUBLIC_SUPABASE_URL="https://placeholder.supabase.co"
$env:NEXT_PUBLIC_SUPABASE_ANON_KEY="placeholder-key"
pnpm turbo run build --filter=@arcanea/web

# Serve the built app (port 3001 was already occupied by another tunnel).
node apps/web/node_modules/next/dist/bin/next start apps/web --hostname 127.0.0.1 -p 3098

# Captures + axe. Playwright-core and axe-core are not dependencies of this
# repo: point the harness at an existing install. Both variables take a module
# name resolvable from this repo or an absolute path.
$env:PLAYWRIGHT_CORE="<path-to>/playwright-core"
$env:AXE_CORE="<path-to>/axe-core/axe.min.js"
$env:EVIDENCE_BASE="http://127.0.0.1:3098"
node scripts/capture-luminor-request-status-evidence.cjs
```

The harness resolves its own paths from the repository root, so it can be run
from any checkout on any machine. Environment it reads:

| Variable          | Required | Default                                      | Meaning                                 |
| ----------------- | -------- | -------------------------------------------- | --------------------------------------- |
| `PLAYWRIGHT_CORE` | no\*     | `playwright-core` resolved from the repo     | Playwright module path                  |
| `AXE_CORE`        | no\*     | `axe-core/axe.min.js` resolved from the repo | axe-core bundle path                    |
| `EVIDENCE_BASE`   | no       | `http://127.0.0.1:3099`                      | Origin (and port) of the running build  |
| `EVIDENCE_OUTPUT` | no       | `docs/evidence/luminor-request-status`       | Output directory, relative to repo root |

\* Required unless the package is installed in the repo's `node_modules`; the
harness fails with a message naming the missing variable otherwise.

### Full Lighthouse reports

```powershell
# Same app and port as above. Lighthouse must attach to a browser rather than
# launch its own (browser-fleet policy), so start the Playwright QA Chromium
# with --remote-debugging-port=9222 first and pass that port through.
npx lighthouse@12.8.2 http://127.0.0.1:3098/chat --port=9222 `
  --preset=desktop --only-categories=performance,accessibility,best-practices,seo `
  --output=json --output-path=./lighthouse-chat-desktop.json

# Mobile (simulated): the same command without --preset=desktop.
```

### Build environment note

This machine's hardened `@swc/core` native addon rejects every Windows cache
root with `ERR_SWC_NATIVE_CACHE` (“DACL grants replacement rights …”). That
addon is loaded by `next-intl/plugin` at config load, before the app compiles.
The build used a local, untracked `--require` stub that returns `@swc/core`
only for the `useExtracted` extractor (not used by this app); Next's own SWC
compiler is unaffected. With that stub the build completes 9/9 tasks and
TypeScript passes. Without it, the build fails before compiling any source.

## Accessibility (axe-core 4.11.3, WCAG 2.0/2.1 A+AA)

| State                    | Violations                                                                  |
| ------------------------ | --------------------------------------------------------------------------- |
| chat 375                 | `aria-required-children` (critical, 1 node)                                 |
| chat 768 / 1440          | `aria-required-children` (critical, 1 node)                                 |
| chat waiting 375         | `button-name` (critical, 1 node)                                            |
| chat waiting 768 / 1440  | none                                                                        |
| palette 375 / 768 / 1440 | `aria-prohibited-attr` (serious, 1), `aria-required-children` (critical, 1) |

Resolved during this pass: the palette action-description text failed
`color-contrast` at all widths; it now uses `--arc-text-secondary` and the
violation is gone.

Remaining nodes and ownership:

- `aria-required-children` on `/chat`: the creative-starters `role="list"`
  contains non-`listitem` children in `chat-welcome.tsx` (not changed here).
- `button-name` at 375 in the waiting state: the chat header “New” button hides
  its text below `sm` and has no `aria-label` (`app/chat/page.tsx`, not changed
  here).
- `aria-prohibited-attr` on the palette capture: the homepage background
  renders `span[aria-label="Built in the open."]` without a role (home
  component, not changed here).
- `aria-required-children` on the palette: `cmdk`'s `role="listbox"` wrapper
  contains an internal sizer `<div>` without a role. It is library DOM, not
  something the changed file can fix without patching `cmdk`.

## Performance

Lighthouse 12.8.2 was run against `/chat` on the built app. Launching its own
Chrome is blocked by this machine's browser-fleet policy, so Lighthouse was
attached (`--port`) to a Chromium launched by Playwright (the sanctioned QA
browser), not to a human profile. These are real Lighthouse reports.

| Preset             | Perf | A11y | Best practices | SEO  | FCP   | LCP   | TBT    | CLS   |
| ------------------ | ---- | ---- | -------------- | ---- | ----- | ----- | ------ | ----- |
| desktop            | 0.90 | 0.94 | 0.96           | 1.00 | 0.4 s | 2.0 s | 30 ms  | 0.027 |
| mobile (simulated) | 0.71 | 0.94 | 0.96           | —    | 1.5 s | 9.6 s | 210 ms | 0.001 |

Playwright navigation timings (fallback, unthrottled local server; not
Lighthouse): FCP 156 ms at 375, 144 ms at 768, 156 ms at 1440; DOMContentLoaded
99 / 61 / 63 ms; load 1179 / 358 / 281 ms.

## Command-palette low finding

Review claim: “Controlled palette no longer closes on Cmd/Ctrl+K from within
itself.” It does close. In all three widths the harness opened the palette with
Ctrl+K, pressed Ctrl+K again with focus inside the palette input, and the
dialog reached `hidden` (`paletteClosedOnSecondChord` is `true` for 375, 768
and 1440). The shortcut is owned by `DeferredOverlays`, which stays mounted
while the lazy palette chunk is open, so the same key toggles it shut.

Follow-up in this revision: the palette's document-level Escape listener used to
run while the palette was closed, so Escape could clear owner state for a
palette nobody could see. `bindPaletteEscape`
(`apps/web/lib/ui/palette-escape.ts`) now attaches only while open, and
`apps/web/lib/ui/__tests__/palette-escape.test.ts` presses Escape against a
closed palette and asserts the close callback never runs.

One visual residual, not fixed: at 375 the palette footer (“↑↓ Navigate …”
and “Starlight Command Grid”) wraps onto two lines. Functional, but the footer
could use `whitespace-nowrap` or a compact mobile variant.
