# PRD-01: Flagship Front Door (`/`) & Key-Free `/begin` Funnel

- **Milestone:** Q1-2027 · M1 (`#3`)
- **Owner Role:** Growth PM + Principal Designer + Web Engineer
- **Status:** Draft spec (Hero `#872` **MERGED** on `main` at `e9874a69` — 2026-12-24; `/begin` drafts `#868`/`#869` open; SSR SEO `#858` open; 7-chapter story `#871` open).

## 1. User Job

When a cold visitor (fantasy author, game dev, or creative builder) lands on `arcanea.ai`, they want to understand what Arcanea makes in **3 seconds** and leave with a **real, downloadable draft in 60 seconds** — with zero API key wall, zero signup gate, and zero lore riddles.

## 2. Verified Current State (2026-12-24)

- `#872` merged to `main`: plain headline (**"Create worlds, characters and stories."**), strictly **1 logo** in the first screen, Three Gates artwork with provenance sidecar.
- Remaining live gaps:
  - Below-fold `v3-below-fold.tsx` loads with `ssr: false` (~280 raw HTML words for crawlers) — addressed by open draft `#858` + 7-chapter consolidation `#871`.
  - Key-free `/begin` onboarding route is in open drafts `#868`/`#869` (currently conflicting on `#868` — needs rebase onto `#872`).
  - `apps/web/public/robots.txt` conflicts with `apps/web/app/robots.ts`; `/.well-known/brand-context.json` missing (`#879` draft); duplicate unlinked JSON-LD `Organization` nodes; truncated `ai-catalog.json` line 29 (tracked in `#881`).
  - Canonical production domain attachment & verification (`#223`, `#427`).
  - Anonymous `/api/waitlist` reliability (`#514`) & `<main>` landmark/skip-link focus (`#641`).

## 3. Scope

1. Land `#871` (7 story chapters replacing 18 bloated sections) and `#858` (SSR answer block + expanded `/llms.txt`) rebased cleanly onto `#872`.
2. Ship key-free `/begin` (5-step flow: pick canvas → 1-line prompt → watch structured World Sheet assemble → edit & export Markdown → soft optional account save).
3. Close AX defects tracked in `#881` (`brand-context.json`, single `app/robots.ts`, unified JSON-LD `@graph`, valid `ai-catalog.json`).
4. Ensure zero synthetic telemetry (no hardcoded latency/node numbers) and `@arcanea/design-system` tokens only.

## 4. Non-Goals

- Replacing `/author-studio` or `/worlds/create`.
- Putting paid image/video generation behind `/begin`.
- Building a new auth provider or custom CMS.

## 5. Technical Contract & Failure Behavior

- `/api/begin/preview`: server-side route with **per-IP rate limit + daily global token budget cap**, Zod input validation (`<= 500` chars), active non-retiring model from `lib/gateway/catalog.ts` (`#780`).
- On `429`, `503`, or timeout, gracefully fall back to a deterministic curated starter template **explicitly labeled** `"Sample preview (offline fallback)"` — never masquerading as live AI output.
- No prompt text logged to analytics. Plain DOM status strings written for humans and agents (`aria-live="polite"`).

## 6. Acceptance Criteria (Stranger-Verifiable)

- [ ] Incognito load at `1440px` and `375px`: strictly 1 logo, plain H1 (`<= 8` words, sentence case), `>= 16px` body, zero all-caps eyebrows, zero synthetic latency numbers.
- [ ] `/` → `/begin` submits a premise and exports a valid `.md` file with **zero login and zero API key**.
- [ ] `curl https://www.arcanea.ai/` returns HTTP 200 with full SSR H1 + `>= 150`-word entity/answer block without JS.
- [ ] Single canonical `robots.txt` served from `app/robots.ts` pointing to `www.arcanea.ai/sitemap.xml`.
- [ ] Valid JSON at `/.well-known/brand-context.json` and `/.well-known/ai-catalog.json` (no truncated strings).

## 7. Telemetry & Kill Criteria

- **North Star:** Key-free `/begin` Activation Rate (`begin_exported + begin_signup_clicked` / unique `/` visits).
- **Kill Criterion:** If free `/begin` LLM cost breaches daily cap or `< 3%` complete `/begin` after 14 days, disable live LLM calls on `/begin` and serve deterministic templates + waitlist.

## 8. Human Gates

- Frank selects final first-screen concept (A, B, or C from `FRONTIER_UI_UX_AX_REFERENCE_BIBLE.md`) before any further homepage redesign.
- Frank approves daily free LLM budget cap for `/begin`.
