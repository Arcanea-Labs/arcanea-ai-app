# Arcanea Creative Production Stack Audit
## Installed capability, gaps, safe install order, and world-class team workflow

> **Audit date:** 2026-08-11  
> **Status:** Operational assessment, not a purchasing or public-release decision.  
> **Critical capacity gate:** C: has **42 GB free** (476 GB total, 92% used), below the estate operating floor of **50 GB**. Do not install large local creative/AI software until capacity is restored.

---

## 1. What is already installed and immediately usable

### Intelligence and coding-agent room

| Capability | Verified runtime | Production use |
|---|---|---|
| Codex CLI | `codex-cli 0.144.5` | isolated implementation / critique room; local Windows sandbox error 1312 currently blocks the read-only workflow used in this session |
| Claude Code | `2.1.215` | usable independent story, language, and code critique room |
| OpenCode | `1.14.48` | available; provider/model availability must be verified per run |
| Claude Flow | `@claude-flow/cli 3.5.48` | larger agent-workflow orchestration when a specific task warrants it |
| Hermes delegation | active | bounded parallel research / story / visual QA seats |
| GitHub CLI | `gh 2.88.1` | issues, PRs, reviews, release traces |

**Rule:** Use real cross-model review only when the actual provider/run succeeds. Do not call an unavailable agent a review result.

### Engineering and product platform

| Capability | Verified runtime | Production use |
|---|---|---|
| Node | `v24.14.0` | app/tooling execution |
| npm / pnpm / bun | `11.6.1` / `10.32.1` / `1.3.11` | monorepo, package, isolated experiments |
| Python | `3.11.11` + Python launcher `3.13.7` | scripts, image validation, automation |
| uv | `0.11.28` | clean, fast Python project environments |
| TypeScript / Turbo | present in Arcanea workspace | package builds and type gates |
| Playwright | `1.58.0` | browser route / visual QA |
| FFmpeg + ffprobe | `8.0.1` | deterministic video assembly, transcodes, codec/duration checks |
| Git | `2.55.0` | worktree, review, provenance |

### Arcanea’s existing product libraries — verified runnable

All resolved as `READY` via the live pnpm workspace:

| Package | Existing purpose | Recommended role now |
|---|---|---|
| `@arcanea/creative-pipeline` | prompt engineering, asset vault, curation, creative routing | source of truth for asset briefs, prompt lineage, curation states |
| `@arcanea/media` | local-first catalog, processing, media CLI | media manifest, checksum, dimensions, provenance, catalog |
| `@arcanea/world-engine` | shared worldbuilding logic | world rules / structured lore integration, not freeform canon mutation |
| `@arcanea/author-council` | agent deliberation protocol + MCP | structured story decision rooms / dissent / synthesis |
| `@arcanea/publishing-house` | agentic editorial, scoring, formatting, distribution layers | manuscript → edit → package → approved distribution pipeline |
| `@arcanea/grok-media` | Chrome extension library/export manager | capture and organize approved Grok media outputs |
| `@arcanea/taste-score-action` | scoring action | repeatable KEEP / ITERATE / CUT gates |

The monorepo also contains `apps/web`, `agenthub`, `arcanea-mcp`, `arcanea-flow`, `design-system`, `grok-media`, `publishing-house-mcp`, `swarm-coordinator`, `world-sdk`, and 60+ related packages. The issue is not lack of libraries; it is a need for one production operating rhythm.

### Creative studio assets and governance already present

- Character Studio has production schema/validator, prompt lineage, contact-sheet, score, and release-assurance habits.
- `character-brand-studio` workflow has useful hard stops: three first directions, two controlled refinements maximum, no public release below 88/100, no hard veto, two application wins, and named human approval.
- Existing character asset sprints are present for Arcanea droids, adult-premium studies, competitive casting, brand resets, and Queen experiments.
- Current visual promotion state is correctly **HOLD**, not public/canon approved.
- Pillow is present in a cached Python environment; raw `PIL` is available to system Python.

---

## 2. Missing tools by leverage, not by novelty

### Tier 0 — do not install yet

These are useful but inappropriate while free space is below the 50 GB operating floor:

| Tool | Why useful | Why held |
|---|---|---|
| Blender | real 3D character turnaround, geometry, rigging, camera, render | sizeable install and cache footprint; requires capacity + project choice |
| ComfyUI / local diffusion models | controlled image workflows / image-to-image iteration | model cache can consume tens to hundreds of GB; wrong move at 42 GB free |
| Docker Desktop | reproducible local services, containers, media workers | substantial footprint and background resource cost; no current deployment requirement |
| Local speech/model stacks (Whisper, TTS, LLMs) | offline audio / transcription / models | model weight footprint is the problem, not missing intelligence |

### Tier 1 — install after space is restored above 50 GB

| Tool | Exact role | Why it is worth it |
|---|---|---|
| **ImageMagick** | contact sheets, format conversion, compositing, deterministic visual QA | fills the highest-leverage missing raster utility; FFmpeg does not replace it |
| **Inkscape** | editable SVG marks, maps, sigils, vector diagrams, print-safe exports | lets Arcanea own its vector/graphic language rather than asking image models for exact symbols/text |
| **Python image env** (`numpy`, `opencv-python-headless`, `imageio`, `cairosvg`) | contact sheets, pixel checks, OCR-adjacent visual gates, SVG/raster conversion | compact, reproducible `uv` project—not a global package pile |

### Tier 2 — install only when the production use case is approved

| Tool | Trigger |
|---|---|
| Blender | a named character needs true geometry, turnarounds, rigging, or game-ready asset pipeline |
| GIMP / Krita | hands-on raster retouching becomes a recurring human task |
| Remotion | the team selects a code-first series of social/video assets beyond FFmpeg assembly |
| DaVinci Resolve | editorial-grade longform video and color workflow is active |
| Docker Desktop | a named local service is blocked by absent containers—not simply “good to have” |

### Not a missing tool: image and video generation

Hermes already exposes Grok Imagine image and video generation. A local model stack is **not** the default answer. The production gap is governed art direction, candidate review, provenance, and integration—not another random renderer.

---

## 3. Capacity recovery gate

**Current observed state:** C: 42 GB free, below 50 GB operating floor. Existing Arcanea build assurance also recorded a full dependency-resolved build hold due to available capacity.

Before installation:

1. Identify only removable/re-creatable cache candidates—not source, lore, approved asset libraries, worktrees, credentials, or operating-system data.
2. Present the cleanup candidate list and sizes for approval.
3. Restore at least **8 GB**, preferably **15–25 GB**, to leave room for dependency installs, browser artifacts, generation evidence, and recovery.
4. Re-check `df -h`.
5. Install the Tier 1 tools in a bounded sequence; check free space after each.

Do not solve an asset workflow problem by adding a 100 GB model cache to a nearly full C: drive.

---

## 4. World-class creative team workflow—adapted for Arcanea

Top studios are not defined by a list of tools. They have **a single asset truth, a small number of decision gates, and an artifact-producing loop**.

### A. The franchise story room

**Inputs:** locked canon, staging proposals, a character wound, one event promise.  
**Roles:**

1. **Showrunner / canon lead:** selects the central question and non-negotiable emotional promise.
2. **Story architect:** maps season / book spine and irreversible decisions.
3. **Character room:** owns wants, lies, shame, relationships, scene pressure, and transformations.
4. **Set-piece designer:** creates one drawable impossibility + tactical rule + human choice + permanent aftermath.
5. **Dialogue / prose doctor:** removes abstraction, explains less, makes every line change temperature.
6. **Independent taste room:** critiques but cannot silently rewrite canon.
7. **Canon integrator:** labels KEEP / ADAPT / HOLD, writes only STAGING unless creator stamps.

**Arcanea execution:** Hermes delegation + Claude CLI successful critique + `@arcanea/author-council` protocol + `world-engine` / `CANON_LOCKED` check.

**Cadence:**
`brief → 3 bounded drafts → blind/ruthless review → KEEP/ADAPT/HOLD → one proof scene → creator stamp → library update`

**Assets produced:** event cards, character matrices, quote bank, set-piece library, screenplay proof, canon decision log.

### B. The visual development department

**Inputs:** character/world contract, mood target, application context, explicit non-copy boundaries.  
**Roles:** creative director, prompt/lookdev producer, asset librarian, pixel QA, taste reviewer, human approver.

**Cadence:**
`brief → 3 materially distinct directions → one candidate each → pixel QA/contact sheet → score + veto → up to 2 single-variable refinements → application proof → human approval`

**Arcanea execution:** `character-brand-studio` rules, Grok Imagine, image workflow orchestrator, `@arcanea/media`, image receipts, contact sheets, named approval.

**Non-negotiables:**
- exact text/logos/diagrams are code or vector assets, never image-prompted;
- fresh visual identity uses a model sheet / authored-vector root where topology matters;
- no generated asset becomes canon just because it is attractive;
- candidate / reviewed / approved / integrated / published remain separate states.

### C. Motion, trailer, and social craft

**Inputs:** approved story beat + approved still/character contract + audio plan.  
**Workflow:**

1. Script a 15–30 second visual beat with one emotional turn.
2. Generate or select 1–3 approved stills / short motion candidates.
3. Assemble deterministically with FFmpeg: subtitles, sound, pacing, platform crops, title cards built as vectors/HTML.
4. Inspect real output with `ffprobe` plus visual review.
5. Publish only after human approval of claims, on-screen copy, brand, and platform disclosure.

**Current tooling:** FFmpeg/ffprobe already enable this. Video generation is a candidate source, not proof of release quality.

### D. Publishing and audience system

**Inputs:** approved draft, source/canon checks, art, metadata, launch hypothesis.  
**Workflow:**
`draft → structural edit → prose edit → continuity/canon check → sensitivity/legal/public review as needed → layout/format → arc page + metadata → launch package → human approval → release receipt → response learning`

**Arcanea execution:** `@arcanea/publishing-house`, content-swarm-production standards, `@arcanea/media`, GitHub review and release gates. Keep direct social posting approval-gated.

---

## 5. The single production control plane to add—not a new app

Create a lightweight, versioned **Franchise Asset Ledger** in the existing repository rather than a new dashboard first.

Each asset needs:

```yaml
id: ARC-STORY-BLACK-GOLD-ATTENDANCE-V1
kind: scene | event_card | character | key_art | map | trailer | social_cut
status: brief | candidate | reviewed | approved | integrated | published | rejected
canon_status: LOCKED | STAGING | PROPOSED
owner: named human / named agent lane
source_of_truth: repository path
input_contract: brief path + canon version
renderer_or_tool: Hermes/Grok/FFmpeg/Inkscape/etc.
provenance: prompt hash / source files / output hash
quality_gate: scores + hard-veto status
rights_and_release: internal | public-cleared | unknown
next_decision: creator stamp / revise / integrate / archive
```

This lets writing, image, video, product, and publishing tools compound rather than create a pile of folders.

---

## 6. Recommended 30-day build order

### Week 1 — stabilize and centralize
- Restore disk capacity above 50 GB before any new install.
- Install Tier 1 tools only after gate passes.
- Add the Franchise Asset Ledger schema and register existing flagship scene/story assets.
- Build a contact-sheet + checksum + metadata receipt command around current Pillow/FFmpeg or `@arcanea/media`.

### Week 2 — create repeatable flagship proof
- Draft and independently review three P0 story scenes:
  1. Black-Gold Attendance (already drafted; run taste review)
  2. Kaelindra ↔ Selvyn private negotiation + public confrontation
  3. Glass Bridge pair test—two pairing variants, no canon commitment
- Produce one controlled visual-development sheet for the Black-Gold Attendance event (no canon promotion).

### Week 3 — move from story to public package
- Generate an event key-art shortlist using the governed candidate process.
- Create a 15–30 second deterministic animatic/trailer proof using approved stills and FFmpeg.
- Write a series/experience landing-page narrative module using live HTML for copy and accessible visual fallback.

### Week 4 — publishing-grade release rehearsal
- Create a sample story package: scene excerpt, event card, art brief, source/canon status, metadata, review receipt.
- Run independent language, canon, and visual review.
- Choose one non-public audience test or internal review packet; do not auto-publish.

---

## 7. Exact installation decision

**Do now:** no large installs. Existing stack is enough to build story assets, image candidates, contact sheets using existing tools/scripts, media catalog entries, web prototypes, browser QA, and FFmpeg trailers.

**Do immediately after 50 GB capacity restored:** ImageMagick, Inkscape, and a project-local `uv` visual-QA environment.

**Do later with an explicit project brief:** Blender, ComfyUI/local models, Docker, Resolve/Remotion, or local audio models.

The best teams do not win by installing everything. They win by making each approved asset leave behind a reusable contract, source record, quality score, and launch-ready derivative.
