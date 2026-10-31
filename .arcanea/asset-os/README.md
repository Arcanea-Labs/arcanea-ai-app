# Arcanea Asset OS

Decision + plan for managing all visual assets, prompts, and plans across repos & machines.

## Decisions locked (2026-06-26)
- **Catalog/browse layer:** OSS self-host — **Immich or PhotoPrism** (AI auto-tag, semantic + face search, multi-machine ingest, mobile).
- **Topology:** **Hybrid** — local masters + **Cloudflare R2** full mirror (canonical + provenance).
- **Backbone (build, thin):** **Supabase Postgres + pgvector** manifest; reuse existing `nft-engine/canon-checker.ts`, Prompt Hub, Higgsfield.
- **Not chosen:** Adobe enterprise DAM (closed, no agent hooks); full custom DAM UI (solved problem).

## Architecture
```
CRAWL (repos/OneDrive/machines) -> INDEX (Supabase manifest: sha256 dedup, CLIP embedding,
traits, canon-status, quality, license, published-where; R2 canonical blob)
-> CURATE (agent council: vision-tagger, canon-checker, quality scorer, dedup detective)
-> SURFACE (Immich/PhotoPrism browse + HTML dashboard)
   provenance: prompt + model + seed + plan-id  <-- currently missing everywhere
```

## Phases
- **Phase 0 — DONE (2026-06-26):** read-only census. 3,146 assets, 336 exact-dup clusters (~350 MB), license-gap map. See `phase0/PHASE0-REPORT.md`.
- **Phase 1:** stand up Immich/PhotoPrism + R2 mirror; ingest masters.
- **Phase 2:** CLIP embeddings + agent curation council (tag, canon-check, score).
- **Phase 3:** provenance graph (prompts <-> assets <-> plans) + control dashboard.
- **Phase 4:** IPFS/Arweave pin pipeline + mint (Vanguard 20 first).

## Re-run the census
`bash phase0/asset-audit.sh <out-dir>` (read-only; size-gated sha256 dedup).

## Top Phase-0 findings
- 93% of assets = **Akamoto StarryAI archive (2021)** — needs dedup + license review before any reuse.
- Only the **22 Vanguard** pieces have metadata; none carry prompt/model/seed provenance.
- 336 exact-dup clusters (one StarryAI image exists 7x across folders).
