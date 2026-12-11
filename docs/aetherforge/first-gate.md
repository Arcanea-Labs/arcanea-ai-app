# Stage a First Gate prologue for review

A reviewer can place a separate, trusted static export next to the existing
[Aetherforge expedition](https://github.com/Arcanea-Labs/arcanea-ai-app/issues/812)
and check the handoff to Bellwater. This change contains the local tool, its
fixtures and these notes. It leaves the website, canon, game state, payments
and release process unchanged.

## Review and stage

Start at the repository root in an isolated worktree using Node 24. Keep the
export outside the worktree. Stop the local web server before staging.

```sh
node --test docs/aetherforge/verify-first-gate.mjs
node docs/aetherforge/stage-first-gate.mjs "$DIST"
```

Set `DIST` to the directory containing the exported `index.html`. The second
command writes nothing. It prints a sorted inventory of paths, byte counts
and SHA-256 values, with a top-level digest covering that inventory. Review
the files, including scripts, licenses, and the media usage record. Save
the reviewed top-level digest in `REVIEWED_SHA256` separately from the export.
Only then run the following command.

```sh
node docs/aetherforge/stage-first-gate.mjs "$DIST" --stage "$REVIEWED_SHA256"
```

This creates `apps/web/public/showcase/first-gate/` once. It writes the bytes
that were checked, reads them back and places `index.html` last. Any existing
destination, even an empty directory, stops the run. There is no overwrite
mode. No service, package command, CI job or build invokes the tool.

## Scope of verification

- The required list at the top of the tool covers the landing page,
  studio, puzzle, scripts, stylesheet, catalogue, key art, score and two
  films. The tool accepts only named entry files and limited media and
  license formats under `assets/`. The staging limits are 100 files and
  64 MiB total.
- It rejects unexpected files, symlinks inside the export, hard-linked
  files, empty files, linked destination directories, invalid JSON and
  missing simple quoted HTML or CSS references. It checks container
  signatures for WebP, MP4 and M4A. A changed digest stops the copy.
- Use only a trusted, stationary local export and a worktree under your
  control. A digest identifies bytes. It cannot grant rights or establish
  who supplied them. The tool cannot sanitize active content, verify
  remotely hosted assets, inspect computed URLs or decode films. Run a
  browser check before accepting an export. Keep the copied files local.
  Building or serving this worktree can expose every staged file.

## Acceptance for a separate release

1. Record approved asset hashes, licenses, the candidate revision and
   the reviewer. Keep private records, original masters and export
   contents out of this PR.
2. On a restricted review host open `/showcase/first-gate/index.html`.
   Inspect all local requests, install manifest scope, service worker
   scope and the return path from the game. Use top-level navigation
   where framing is disabled.
3. At 375, 768 and 1440 px, test keyboard, touch, reduced motion and muted
   playback. Save the sigil, return to the collection, export a scene,
   then follow the existing Aetherforge link through a complete crossing.
   Confirm the same flow on a physical phone and retain before/after
   evidence. Verify both video files decode.
4. Before release, require the normal repository checks, design review,
   independent acceptance on that revision and a separate deployment
   decision. Verify the served files against the reviewed inventory.
   Keep the existing expedition available throughout.

For rollback, stop the local server and move only the newly staged
`first-gate` directory outside the worktree. After an interrupted run,
inspect any partial output before moving it. Rerun from a fresh destination.

## Local evidence

On Node 24.24.0, the synthetic fixture suite passed 19 tests with zero
failures. It used temporary directories and inert media headers. The four
existing Aetherforge suites passed 38 tests, and the existing Vercel
preview policy suite passed 23 tests, each with zero failures, using the
required source files from `9cb32729d88378e2c2840f83e1bbbebd7a1e3f68`.

```sh
node --test docs/aetherforge/verify.mjs docs/aetherforge/arena-verify.mjs docs/aetherforge/field-journal-verify.mjs docs/aetherforge/verify-creator-art.mjs
node --test scripts/tests/vercel-ignore-build.test.mjs
```

Those checks cover the local staging behavior and existing regression
suites. Browser acceptance, deployment, a real media export and a full
monorepo build require separate evidence.
