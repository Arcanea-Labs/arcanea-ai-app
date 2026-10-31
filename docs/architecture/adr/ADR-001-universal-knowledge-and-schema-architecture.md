# ADR-001: Universal Knowledge & Schema Architecture (UK-R&D)

- **Status:** Ratified
- **Date:** 2026-10-10
- **Author:** Antigravity / Starlight Central Command
- **Context:** Arcanea spans 30+ repositories and over 80 web routes. Previously, knowledge, R&D findings, and schemas were fragmented between ad-hoc markdown files in `planning-with-files/`, memory logs, and disparate packages.

---

## Decision

1. **Establish `@arcanea/schemas` as Single Source of Truth:**
   - All TypeScript and Zod models for Solfeggio Gates, Guardians, Ranks, Entities, and Living World Graphs live in `packages/schemas`.
   - Packages and apps (`apps/web`, `packages/core`, `packages/world-engine`) import from `@arcanea/schemas` to eliminate interface drift.

2. **Reorganize Knowledge Topology:**
   - **Cosmic Mythos & Canon:** `.arcanea/lore/CANON_LOCKED.md` (Locked, immutable).
   - **Architectural Specs:** `docs/architecture/adr/` (Sequential ADRs for engineering rationale).
   - **Session Handover:** `docs/ops/handover/` (Daily handover files replacing scattered planning notes).
   - **Deep Research:** `docs/research/synthesis/` (Systematic competitive and creative analyses).

3. **Enforce Humanizer Linguistic Standards:**
   - Ban generic AI slop words across user-facing copy and agent outputs.
   - Enforce the Five Sensory Anchor Laws: tactile cost of magic, asymmetrical rhythm, vernacular crack, relatable stakes, and specific artifacts over generic adjectives.

---

## Consequences

- **Positive:** Agents in any environment (Antigravity, Claude Code, Codex, Grok) have a deterministic context ingestion order (Context7). Zero schema duplication.
- **Maintenance:** Handover docs are created per session in `docs/ops/handover/`, keeping the root and `planning-with-files/` pristine.
