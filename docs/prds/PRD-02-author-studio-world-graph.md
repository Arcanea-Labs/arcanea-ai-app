# PRD-02: Author Studio (`/author-studio`) + Living World Graph (`/worlds/create`)

- **Milestone:** Q1-2027 · M3 (`#5`)
- **Owner Role:** Product Lead + Full-Stack Systems Architect
- **Status:** `/author-studio` is **LIVE on `origin/main`** (merged via `#876`, `#878`, `#880` — `.docx` round-trip, margin notes, and multi-tab edit preservation). This PRD governs integrating persistent World Graph storage + canon continuity checking.

## 1. User Job

As a novelist, narrative designer, or worldbuilder, I want to write chapters in `.docx`-compatible Author Studio backed by a persistent, queryable World Graph (characters, locations, factions, rules) and catch canon contradictions before exporting — never losing edits across reloads or browser tabs.

## 2. Verified Current State (2026-12-24)

- **Live on `origin/main`:** `/author-studio` (`#876` launch, `#878` Word `.docx` import/export with margin notes, `#880` multi-tab edit sync).
- **Open gaps:**
  - `/worlds/create` still relies heavily on tab/local storage before Postgres persistence.
  - Legacy `Hz` frequency labels appear in some `/worlds` template displays (must remain backend-only per `TASTE.md`).
  - Blocking infra/security issues: `#724` (P0 definer search paths & `anon` profiles RLS), `#702` (clean Supabase empty-DB preview replay), `#642` (canon-aware world studio), `#777` (narrative intelligence / continuity planner).

## 3. Scope

1. Persist World Graph entities (characters, locations, rules, factions, timeline events) in owner-scoped Supabase Postgres tables (`auth.uid() = user_id`), keeping offline `localStorage` fallback + explicit one-click sync on sign-in.
2. Link `/author-studio` documents to a `world_id` so margin notes and continuity checks cite exact World Graph entities.
3. Add **Check Continuity** action (deterministic rule lint + optional BYOK/credit-backed model pass) outputting a portable JSON/Markdown **Continuity Report** alongside `.docx` / Markdown exports.
4. Remove visible `Hz` frequency strings from `/worlds` UI cards.

## 4. Non-Goals

- Real-time multiplayer CRDT co-editing.
- Public storefront publishing inside Author Studio (covered by PRD-04).
- Deleting existing `/books`, `/library`, or `/studio` routes.

## 5. Technical Contract & Failure Behavior

- Strict owner-only RLS policies verified by negative tests (User B gets `403`/`404` on User A's `world_id`).
- Clean empty-DB Supabase migration replay must pass CI (`#702`) before promoting schema changes.
- On Supabase write failure, keep edits in local storage, render explicit **unsaved** banner, and keep one-click `.docx` / JSON / Markdown export active.
- BYOK keys validated per request and never written to Postgres or trace logs.

## 6. Acceptance Criteria (Stranger-Verifiable)

- [ ] Signed-in User A creates a world + 2 characters + 1 rule, opens a book in `/author-studio`, reloads browser → all linked entities persist from Postgres.
- [ ] User B attempting GET/PATCH on User A's `world_id` receives `403` or `404`.
- [ ] Intentional contradiction in a draft chapter triggers a cited continuity flag in the exported report.
- [ ] `/author-studio` multi-tab edit test (`#880` regression) continues to pass.
- [ ] Zero visible `Hz` labels on `/worlds`.

## 7. Telemetry & Kill Criteria

- **North Star:** **Weekly Exported Chapters/Scenes with Continuity Report** + **7-Day Returning World Creators** (edits same `world_id` on ≥ 2 distinct days).
- **Kill Criterion:** If `< 10%` return within 14 days OR continuity false-positive rate `> 25%` on a 20-scene eval set, simplify to deterministic entity cards + rule lint only.

## 8. Human Gates

- Frank applies P0 Supabase security migration (`#724`) in dashboard/production before opening new multi-user persistence writes.
