---
name: verify
description: Proves a change in arcanea-ai-app works by running its real checks, opening the affected pages and measuring the targets. Use before saying a change is done, before marking a PR ready, and whenever someone asks "did you check it".
metadata:
  owner: maintainer
  status: active
  defers_to: outside-judge
---

# Verify arcanea-ai-app

`outside-judge` says what counts as proof. This file says which commands produce it here. Reading the diff is rung 1 and is not evidence.

## 1. Setup and static checks (always)

```
pnpm install --frozen-lockfile
pnpm lint
pnpm type-check:web
pnpm agents:bridge:check
```

Do not run `tsc --noEmit` inside `apps/web` on a fresh clone: it fails until the workspace packages are built. `pnpm type-check:web` builds them first.

## 2. Tests for the touched area

Run the narrowest suite that covers the change first, then the default suite when the change crosses an area.

```
node --test scripts/tests/<file>.test.mjs
pnpm test
pnpm test:security
node apps/web/scripts/check-facts-drift.mjs
```

Run `pnpm test:security` for any migration or RLS change.

## 3. See it running

```
pnpm turbo run build --filter=@arcanea/web
pnpm --filter @arcanea/web exec playwright test --grep @smoke
```

Open the affected routes on the Vercel preview. The main paths are `/`, `/create`, `/worlds` and `/apps`. Capture each at 375, 768 and 1440 px and fail on any new console error. Stop every server you started.

## 4. Measure the targets

Run each command in the Targets table of `docs/standards/PRODUCT.md` and paste the number next to its target. A missed target is a failed verification, even when every test is green.

## 5. Report

One block, in this order: what changed, the commands run with their results, the evidence rung, the screenshots or preview URL, the targets measured, and what was not checked. Name anything not run as not run.

## When verification fails

Fix the cause and run the failing step again. After two failed fixes for the same step, stop and report what is known. Add one line to `CLAUDE.md` for each piece of context that would have prevented the miss.
