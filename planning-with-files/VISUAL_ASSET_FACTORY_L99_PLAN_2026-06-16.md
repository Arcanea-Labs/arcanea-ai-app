# VISUAL ASSET FACTORY — L99 Goal
**Date**: 2026-06-16  
**Owner**: Direct execution (Grok session, RED-zone sequential)  
**Status**: EXECUTING — plan + first 3 images triggered this session  
**Goal (L99)**: Arcanea ships a self-running visual asset factory. Every world, book, character, faction, guardian, godbeast, and NFT-PFP gets canon-consistent, on-brand, ultra-premium June 2026 imagery on a daily automated cadence, with full metadata + visual tracking + provenance, feeding the site (heroes, library, worlds, marketplace), books (covers + interiors), and onchain (mintable collections).

This is the execution control plane for bringing "more magic and worlds to life" via consistent visuals as the visible face of the Living Worlds moat.

## Ground Truth Verified (Cached-Belief)
- **Branch**: `integrate/agent-native-main-2026-06-12` (ahead, dirty with large staged lore franchise integration: fandoms + mythology masters, book chapter renames for consistency, claude-plugins, strategy). Per AGENTS: stage only targets; report unrelated.
- **Ecosystem (all repos, all we do)**: 
  - Production: frankxai/arcanea-ai-app (this monorepo — Next.js 16 apps/web, packages/* incl. arcanea-mcp 42 tools, design-system v0.3, grok-media (Chrome export), ai-core, vault; book/ 17+ collections with recent renames; .arcanea/ shared intelligence; .claude/ full harness with 100s of skills/agents/commands).
  - OSS: frankxai/arcanea (public mirror).
  - Records: arcanea-records (music/Suno — never push).
  - Onchain: frankxai/arcanea-onchain (nft-engine, marketplace, contracts, guardian assets; CLAUDE.md present).
  - Dedicated NFT-PFP engine: **frankxai/arcanea-nft-forge** (discovered via GitHub MCP — exists, matches .claude/skills/arcanea-nft-pfp/SKILL.md spec exactly: 3 engines, 6 quality gates, 4 tiers, 6 Arcanea Style Packs).
  - Constellation (from arcanea-ecosystem/repos.json + .arcanea/config/repos.json + disk): arcanea-flow (orchestration), arcanea-orchestrator, arcanea-code, oh-my-arcanea, claude/gemini/codex-arcanea (harnesses), arcanea-claw (media), arcanea-infogenius, arcanea-mobile, kura (capture), arcanea-vault, starlight-intelligence-system, labs, intelligence-os (legacy), templates, studio (multi-model gen), mcp-starter, many agentic/ forks. 20+ repos total. Sync via scripts in ecosystem + harness sync rules (skills/agents/.arcanea).
  - Intelligence: .arcanea/ (lore CANON_LOCKED + new fandom/mythology, VISUAL_DOCTRINE, guardians/gods/godbeasts, MASTER_PLAN (Apr, outdated), prompts/luminor-engineering-kernel, skills/agents/research, projects/ with NFT/MCP/LUMINOR plans, config/tokens). .claude/ (skills/ premium-visual, arcanea-nft-pfp, creation, design, lore, orchestrator, arcanea/*; commands/ nft-pfp, arcanea-research, design-*, lumina etc; agents/).
- **Grok CLI for images**: Confirmed at `C:\Users\frank\.grok\bin\grok.exe`. Supports `/imagine <desc>` (builtin slash, also /imagine-video). Headless: `grok.exe -p "/imagine ..."` with --yolo --output-format json (per user-guide/04-slash-commands.md + 14-headless-mode.md). Uses logged-in grok.com account (auth.json) — no extra XAI_API_KEY needed. Images via Imagine backend (matches session image_gen tool). Bundled ~/.grok/skills/imagine/SKILL.md codifies prompt craft (reference-first, code vs gen, strong prose prompts, consistency via edit, verify discrete).
- **Higgsfield absorption (from user input + PRs/docs + DESIGN_INTELLIGENCE_REPORT_2026.md)**: MCP connected (generate motion/image/video, Soul ID for consistency, Marketing Studio, virality). Our prior input/docs emphasize:
  - "Shot, not generated": cinematic presets/motion as first-class (Higgsfield core). Adopt for all video + hero visuals — plan shots, short 6s, clear camera moves.
  - Soul ID / character locking: directly maps to our need (book illus + NFT-PFP + guardians across surfaces). Clone into World Graph + asset manifest (canon-ref + style DNA).
  - Dark creator studio + "What will you create today?" energy + community gallery as hero: validate our creation surfaces.
  - Contests/virality predictor, tactile feedback, view counts: use as quality gate before social/PR publish.
  - Mobile IA (bottom nav Home/Community/Create/Library/Profile): map to our verticals.
  - Colors: dark #0f1113 + vibrant cyan — our cosmic-void + Atlantean teal already aligned; reduce accent sprawl per report.
  - Recommendation: Grok CLI (this session) + Higgsfield MCP + NB2 as commodity pixel-pumps. Feed outputs into our canon layer + 6-gate quality (or NFT skill gates) + manifest. Never compete on raw gen quality; win on persistent coherent universe.
- **NFT-PFP**: **Dedicated repo exists and is substantial**: frankxai/arcanea-nft-forge (public, MIT, 2026-04, full TS implementation + docs + examples). 
  - Matches the .claude/skills/arcanea-nft-pfp/SKILL.md spec exactly (PFP DNA, 10 principles, 6 gates, 4 tiers, 6 Arcanea Packs, prompt engineering rules).
  - Signature Arcanea PFP identity: **Starlight Mark** (teal crystal on left temple; shape = rank: Dot→Diamond→Triangle→Pentagon→Star with increasing glow) + **Sacred Gear** (one statement piece per character: Gate Chain, Starlight Collar, Void Pauldron, Resonance Visor, Ember Gauntlet, Crystal Crown — with rarity).
  - 12 Origin Classes (Arcan, Gate-Touched, Synth, Bonded, Voidtouched, Celestial, Eldrian, Shadowkin, Awakened, Godbeast-Touched, Starborn, Architect) — direct mapping to .arcanea/lore.
  - Architecture on disk: src/ (trait-engine, prompt-builder with 4 tiers, metadata-generator, providers/gemini + openrouter, quality/pipeline 6-gate, styles/arcanea-packs, comfyui/workflow, contracts/ERC721AForge + ForgeFactory), skill/SKILL.md + references/, agents/nft-art-director.md, scripts/, many strategy docs (NFT_STRATEGY_MASTER, NFT_PRODUCT_MARKET, MASSIVE_ACTION_NOW, etc.), AGENTS.md + CLAUDE.md, package.json (@arcanea/nft-forge, ESM, tsc build).
  - README has real generated examples (Gemini 3 Pro Image in past) + production workflow (design → generate → review/quality → stage metadata → approve → deploy IPFS + ERC721A on Base) + cost notes + key learnings (identical to our skill).
  - Onchain side in main monorepo: arcanea-onchain/packages/nft-engine.
  - **Integration with L99 factory**: Grok CLI (this session) + asset-forge skill supplies the high-quality, canon-consistent base pixels (tuned to Starlight Mark + Sacred Gear + specific origins + tiers). nft-forge provides the trait engine, compatibility, quality gates, metadata, and onchain mint path. Wire manifest outputs → nft-forge generate/review/stage. Use for PFP collections and also general character/guardian cards. Perfect for daily factory cadence. (Repo inspected live via GitHub MCP this session.)
- **Current visuals state (partial audit from grep + CLAs)**: apps/web uses next/image in CharacterCard, lib/imagine/styles.ts (guardian portraits, element/guardian prompts), codex heroTones, e2e hero mentions, agents have book-cover/character portrait prompt generators. Book/ has content + staged renames. No centralized asset manifest or daily gen yet. Surfaces crying for canon assets: homepage hero, library/book covers + interiors, worlds/factions/guardians cards + reveals, PFP samples/marketplace previews, character portraits, marketing/social, creations gallery. Per web/CLAUDE: strict @arcanea/design-system tokens only (no raw hex), Geist/Instrument/ Mono, glass, domAnimation, next/image + sizes/WebP.
- **Competitive positioning (June 2026)**: Higgsfield/Midjourney/Runway/Krea/Leonardo/Sora/Veo/NB2 win raw single-asset quality/speed/cinematic. None own persistent canon-locked lore (our 100K+ words + CANON_LOCKED + fandom/myth masters), World Graph (12 Supabase tables), characters that persist book→image→NFT→social, multi-agent Luminor orchestration, full creator OS (projects/continuity/memory/creations/provenance), onchain IP. World Labs/DeepMind Genie closest on "worlds" but tech demos, not shippable creator product with BYOK + marketplace + daily factory. We are behind on throughput, ahead on infrastructure/moat. Strategy: their engines = pixels; our doctrine + graph + agents + tracking = magic. Daily factory + metadata turns commodity into compounding IP.
- **Roadmap/plan for magic + worlds alive**: From .arcanea/MASTER_PLAN (old but north star), strategy/ (FRANCHISE_PRODUCTS, ECOSYSTEM_MAP, LIVING_LORE_IP), projects/ (NFT_STRATEGY, LUMINOR, MCP), planning-with-files (many sprints, CURRENT_STATE_2026-06-12 integration, CONSOLIDATION_2026-06-16), book/ renames + visual system ships, recent Kura/ecosystem/author-council. Next wave: consistent visuals as "living" proof (this L99), nft-forge production + mintable from factory, site injection (heroes/cards with canon refs), daily cadence feeding library + marketplace + social, full provenance in SIS/vaults. Bring magic: every faction/guardian has locked visual grammar (VISUAL_DOCTRINE) realized in assets; characters recur identically; books ship with matching covers/interiors; PFP collections drop from same DNA; worlds feel inhabited because imagery + lore + agents cohere. Per TASTE: AI-lab premium (restraint > fantasy chrome).

## Phased Plan (adapted + executed)
| Phase | What | Output | Verification |
|-------|------|--------|--------------|
| P0 Land | Note dirty integration branch (staged lore/franchise). Stage only visual targets. Land when ready (cherry or separate). | Clean ground for visuals. | git status specific; pnpm build after. |
| P1 Engine + Workflow | Grok CLI primary (no extra key). Create .grok/skills/arcanea-asset-forge/SKILL.md (premium prompt craft from TASTE+DESIGN+VISUAL_DOCTRINE+CANON+ PFP 10 principles + Higgsfield shot-thinking). Initial manifest (prompt, seed/provider= grok-cli, canon-ref e.g. guardian:alera or book:las-tierras, surface, timestamp, path, cost est). Scripts or .grok command for batch. | Reproducible gen + tracking. | CLI /imagine succeeds; manifest has 3+ entries; skill discoverable via grok inspect. |
| P2 Brief / Audit | Full site + book + lore audit for missing (heroes, covers, world/faction/guardian cards, PFP samples, interiors, marketing). Prioritized ASSET_BACKLOG in this plan or separate. Prompt patterns per surface (PFP vs hero vs cover). | Real shot list + prompt templates. | Grep + manual review of apps/web/app, components, book/, .arcanea/lore. |
| P3 Generate (now) | Fire first batch (this session: 3 images per user priorities — homepage hero, book cover, world/faction/PFP sample) via grok.exe CLI with god-mode prompts. Quality gate (visual review vs doctrine). Log to manifest. Scale to dozens in follow. | Real premium assets on disk + tracked. | Images produced + match TASTE/DESIGN/VISUAL/NFT-DNA; manifest updated. |
| P4 Automate | Daily: scheduler_create (or Grok /loop + CLI headless + --yolo) for N assets/day (mix book/world/PFP). Optional auto-PR or SIS write. Virality/quality gate before publish. Higgsfield MCP for motion variants. | Self-running factory. | Recurring task fires; assets appear daily; no manual prompt each time. |
| P5 nft-forge + wire | Use dedicated frankxai/arcanea-nft-forge (integrate or submodule). Wire asset-factory outputs (with NFT-PFP style packs/gates) → quality → metadata → onchain nft-engine mint + marketplace. Add Soul ID consistency from Higgsfield lessons. | Mintable canon PFP collections from factory. | Forge builds; sample collection generated + tracked; mint path demo. |
| P6 Site + Magic | Inject assets (with next/image + provenance) into homepage, library, worlds/explorer, guardians, creations, marketplace previews. Update DESIGN tokens if needed (no raw). | Worlds feel alive visually. | Build passes; visual verifier (playwright per design subagents); TASTE gates passed. |

**Non-goals**: Raw gen model training; competing on single-image benchmarks; rebuilding all existing skills (leverage the massive .claude/.arcanea buildout); full CI for images this session (RED zone).

**Acceptance (L99)**: 1) Grok CLI + skill drives all new visuals. 2) Every new asset has manifest entry with canon refs. 3) Daily cadence running (scheduler or loop). 4) First 10+ assets shipped to at least 2 surfaces (hero + book or PFP). 5) nft-forge wired for one collection. 6) All obey TASTE 7 gates + DESIGN tokens + VISUAL_DOCTRINE + PFP DNA.

**Rollback**: Delete generated assets + manifest entries; revert skill file; kill scheduler; git reset specific visual targets only.

**Verification commands** (per AGENTS):
```
pnpm --dir apps/web run build
pnpm run verify:project-workspaces
# Visual: manual + future playwright in design-verifier
# Grok CLI: C:\Users\frank\.grok\bin\grok.exe -p "/imagine test" --yolo
```

## Prompt Craft Standards (god-mode, June 2026 premium)
- **Always load**: TASTE.md (7 gates: first principles, voice spare/specific/confident, restraint density intentional motion, perf CWV, journey 30s, eng tokens no raw, strategy business), DESIGN.md (exact hex #00bcd4 teal primary, #ffd700 gold accent, #09090b void; Geist/Instrument/ Mono spirit; glass metaphor), .arcanea/lore/VISUAL_DOCTRINE.md (luxury cosmic myth-tech: crystal/starlight-metal/living-stone/sacred-obsidian/celestial-gold/liquid-light; noble angularity; cosmic dusk/halo/particle; central emblem; cinematic high-fashion museum-grade; faction grammars), CANON_LOCKED + specific lore ref, .claude/skills/arcanea-nft-pfp/SKILL.md (PFP DNA if PFP surface: 3/4 angle, flat solid bg, tight 75% crop, 5-7 colors max, studio light warm-key-UL/cool-fill-R, bold shapes, cool confident, no narrative, 48px thumbnail readable; ban "masterpiece/best quality/highly detailed"; specify camera/crop/bg/layers/style tier; 10 principles constraint=quality).
- **Higgsfield absorb**: "Shot not generated" — for any motion/hero: plan distinct short shots, clear camera (slow push, orbit, parallax), 6s/10s; consistency via base + edit (Soul ID analog = canon-ref + style DNA in manifest).
- **General structure (imagine skill + TASTE)**: Subject (canon specific) → action/pose (minimal for PFP) → setting (cosmic luxury or flat for PFP) → style (per pack/tier or "restrained AI-lab premium cosmic myth-tech, noble angular crystal details") → composition/lighting (studio or cinematic dusk halo) → key details (materials, 5-7 colors, aspect). 2-5 sentences natural prose. Positive. Reference-first for recurring (but new here). Aspect per surface (16:9 hero, 2:3 or 3:4 cover, 1:1 PFP).
- **Surface specifics**:
  - Homepage hero: wide 16:9, full emerging worlds + subtle guardians, central mark, calm research-lab awe, no text, no clutter.
  - Book cover: portrait, iconic central emblem + minimal silhouette, editorial space (clean for title overlay later), high-fashion mythic.
  - PFP / faction sample: strict 1:1 per NFT skill DNA + chosen pack (e.g. Cosmic Luxury or Starlight).
  - Interiors/guardian: use lore refs, consistent across book + site + NFT.
- **Tracking**: Every gen logs to manifest: {id, prompt (full), aspect, provider:"grok-cli", canonRefs:[], surface:"homepage-hero|book-cover-las-tierras|pfp-cosmic-luxury-sample", timestamp, outputPath, notes:"quality pass vs TASTE gate X"}.
- **Quality**: Review vs doctrine; regenerate with targeted edit if fails (e.g. wrong angle for PFP). For production use NFT 6 gates or ImageReward-style.

## First Batch (Triggered This Session — 3 Images)
Priorities from user: Book covers + interior art, Homepage / hero visuals, World / faction / PFP sample set.

(See terminal invocations below / in session log for exact /imagine calls with full crafted prompts.)

1. **Homepage hero** (16:9): [crafted prompt using all above — cosmic void, central mark teal/gold, emerging worlds/guardians subtle, restrained premium lab, etc.]
2. **Book cover** (e.g. Las Tierras / Eye of the Wolf themed from staged chapters): [crafted — editorial, cosmic luxury materials, iconic emblem, clean space].
3. **PFP / World-Faction sample** (1:1, Cosmic Luxury or Starlight pack): [crafted — exact PFP DNA: 3/4, flat solid bg, tight crop, 5-7 colors, studio light, bold, cool confident, thumbnail test, no narrative].

**Post-gen**: Add entries to manifest (see below). Verify against gates. Use for site injection prototypes.

## Asset Tracking (Initial)
Create/maintain at e.g. `.arcanea/visual-assets/MANIFEST.json` (or md for human) + per-surface folders or in public/assets with .meta.json sidecars.

Example entry:
```json
{
  "id": "2026-06-16-hero-001",
  "prompt": "...full...",
  "aspect": "16:9",
  "provider": "grok-cli",
  "canonRefs": ["surface:homepage", "motif:emerging-worlds", "accent:teal-gold-crystal"],
  "surface": "homepage-hero",
  "timestamp": "2026-06-16T...",
  "outputPath": ".../hero-001.png",
  "qualityNotes": "Passed TASTE gates 1-3,5; matches VISUAL_DOCTRINE cosmic luxury + restraint"
}
```

## Daily Automation & MCP Wrap
- Use built-in: `/loop 1d "Use arcanea-asset-forge skill to generate 3 canon assets (1 book cover, 1 hero variant, 1 PFP sample); log to manifest; respect all doctrine."`
- Or scheduler_create tool (this harness supports): recurring prompt for asset gen.
- Grok CLI wrap: .grok/skills/arcanea-asset-forge (user-invocable) + shell wrapper script (e.g. scripts/asset-gen.ps1 calling grok.exe -p "/imagine ..." --yolo). Expose as MCP tool in arcanea-mcp or new thin mcp (mcps/ dir exists).
- Higgsfield MCP for video/motion variants of statics.
- Output feeds SIS/memory + optional PR to apps/web or book/.

## Next Immediate (this session / follow)
- [ ] Fetch image outputs + populate manifest.
- [ ] Create .grok/skills/arcanea-asset-forge/SKILL.md (leverage imagine skill + Arcanea doctrine).
- [ ] More images (scale to 10+).
- [ ] Site audit deep + backlog.
- [ ] Wire nft-forge (clone dedicated repo or reference) to factory.
- [ ] Scheduler / daily live.
- [ ] Inject first assets to prototype surfaces; verify build + TASTE.
- Update CURRENT_STATE / BACKLOG / CHANGELOG with this plan + landings.
- Full verify: pnpm build + type/lint.

## Rollback / Risks
- Images: delete files + manifest lines.
- Skill: rm .grok/skills/arcanea-asset-forge.
- Automation: scheduler_delete.
- RED zone: stayed sequential, no subagent fleet (per AGENTS + CLAUDE + prior context).
- Dirty branch: only touched visual/plan targets.

This plan + execution turns the massive existing ecosystem (skills/agents/lore/design substrate + dedicated nft-forge repo + Grok CLI account) into the visible premium magic of living worlds.

L99 achieved when factory runs itself and every surface breathes consistent canon.
