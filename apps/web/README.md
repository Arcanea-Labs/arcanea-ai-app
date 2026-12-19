# Arcanea Web (apps/web)

Marketing site for arcanea.ai

- Next.js 16 (App Router), React 19, strict TypeScript
- Tailwind for styling

Run locally (from the repo root):

```
pnpm install --frozen-lockfile
pnpm --filter @arcanea/web dev
```

Verify (from the repo root):

```
pnpm type-check:web   # builds the workspace packages apps/web imports, then next typegen + tsc --noEmit
pnpm --filter @arcanea/web lint
pnpm --filter @arcanea/web build
```

Workspace packages such as `@arcanea/design-system`, `@arcanea/mcp-server/gateway`,
`@arcanea/world-engine` and `@starlight/multilingual` export types from `dist/`. On a fresh
clone, `tsc --noEmit` inside `apps/web` fails until they are built. `pnpm type-check:web`
builds them first (Turbo `^build`); or run `pnpm build:web-deps` once.

Static showcases are served from `/showcase/*`.

## Key routes

- `/` - hub overview with quick links to Chat, Studio, Gallery, and Library
- `/library` - immersive Arcanea Library with multi-tome support drawing from `Arcanean Library/experience/book/arcanea-codex.json`, `Arcanean Library/experience/book/arcanea-atelier-codex.json`, and `Arcanean Library/experience/book/arcanea-oracles-codex.json`
