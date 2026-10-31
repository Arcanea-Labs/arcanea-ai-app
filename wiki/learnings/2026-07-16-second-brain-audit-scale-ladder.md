---
title: How does our second brain actually work today, and how do we scale capture without exploding cost?
created: 2026-07-16
updated: 2026-07-16
type: learning
domain: meta
tags: [second-brain, audit, karpathy, firecrawl, capture, cost]
status: active
sources:
  - https://www.instagram.com/reel/DYcu-OZArsi/
  - wiki/README.md
  - wiki/meta/second-brain-buildout-plan.md
  - wiki/meta/inbox-architecture.md
  - SIS/memory/README.md
  - SIS/verticals/secondbrain/*
confidence: high
---

# How does our second brain actually work today, and how do we scale capture without exploding cost?

## Executive snapshot (2026-07-16, C940)

| Surface | Role | Health |
| --- | --- | --- |
| `Arcanea/wiki/` (~144 md, ~1MB) | **Canonical multi-brand second brain** (Karpathy-inspired) | Structure rich, Karpathy incomplete, intake thin |
| `SIS/memory/vaults/` (6 vaults, ~1.7k lines) | Institutional agent memory | Present; last_consolidated often May; not the personal wiki |
| `SIS/memory/intake/` (6 files) | Knowledge staging | Sparse; Alina reel intake landed 2026-07-16 |
| `C:\Users\frank\_inbox\` | Content-ops L0 media | Schema good, almost empty |
| `Obsidian/FrankX-Vault` | Private daily sidecar | Scaffold only |
| Hermes memory | Session profile notes (2.2k char) | Not the second brain |
| Hermes Firecrawl | `FIRECRAWL_API_KEY` **commented out** | web_extract degraded |
| Hermes Browserbase | Partial env present | Optional paid browser lane |

**Verdict:** You already have a second brain — primarily `Arcanea/wiki` + SIS vaults + skill specs. It is **not** fully wired as Karpathy LLM-wiki (`SCHEMA.md` / `raw/` / `log.md` / `index.md` missing). Architecture docs outrun automation. Capture is still multi-inbox in practice.

## Karpathy checklist vs reality

| Karpathy piece | Expected | Actual |
| --- | --- | --- |
| Immutable raw layer | `raw/` | **Missing** (no dedicated raw/) |
| SCHEMA.md | Conventions + tags | **Missing** at wiki root (only music-is Notion SCHEMA elsewhere) |
| index.md content catalog | One-line summaries | Partial via README + MOCs, not full index |
| log.md append-only | Every ingest/lint | **Missing** |
| Agent-owned wiki pages | entities/concepts | Partial: `05-Atoms/{concepts,frameworks,people}` + domain folders |
| Human curates / agent compiles | Rituals + skills | Skills **specced** (`/capture`, `/inbox-triage`, `/harvest`…); automation incomplete |
| Question-titled notes | Filing rule | **Adopted** 2026-07-14 in SIS `LLM-Wiki-Filing-Best-Practice.md` |

Inspiration is explicit in `wiki/README.md`. Layout is hybrid PARA (`00–09`) + domains — good enough, but missing the **raw → compile → log** loop that makes the brain densify without hand maintenance.

## How the Alina reel was extracted (no video watch)

Not frame OCR of the MP4. Method:

1. Public web search on the shortcode `DYcu-OZArsi`
2. Aggregated caption + OCR text already indexed by search engines / clones
3. Cross-checked same 4-step text across mirrors
4. Mapped to estate surfaces

**Coverage:** framework + rules + stack intent = high. **Missing without cookies/login:** true audio transcript, B-roll nuance, on-screen demos only in video.

## Scale ladder (capability vs cost)

| Tier | Method | What you get | Cost | When to use |
| --- | --- | --- | --- | --- |
| **0 — Now (default)** | Web search + public captions + Hermes paste | Framework reels, articles with public text | **$0** extra | Most IG educational reels, tweets, public pages |
| **1 — Local free** | User pastes caption/share sheet → Telegram Hermes `capture:` | Full text you already saw | **$0** | Always preferred for social |
| **2 — Cookies local** | `yt-dlp --cookies-from-browser` / cookie file | Video file + sometimes metadata; still need ASR for speech | **$0** API; time + auth risk | Rare reels where audio matters |
| **3 — Local ASR** | Whisper/faster-whisper on downloaded media | Full speech transcript | **$0** if local GPU/CPU | After Tier 2 when speech is the insight |
| **4 — Firecrawl** | Set `FIRECRAWL_API_KEY` | Reliable article/PDF extract for agents | **Paid** per page/credit | Articles, docs, JS sites — not first choice for IG |
| **5 — Browserbase / agent-browser** | Remote browser session | Login walls, dynamic UIs | **Paid** session time | Only when headless fetch fails |
| **6 — Apify / scrapers** | Instagram actors etc. | Structured reel metadata at scale | **Paid** per run + ToS risk | Batch research, not daily PKM |
| **7 — Official APIs** | Meta Graph, YouTube Data, etc. | Stable, limited fields | Free tier / paid | Own assets & channels |

**Yes — better crawl access almost always means additional cost** (Firecrawl credits, Browserbase minutes, Apify units) *or* your time maintaining cookies/local ASR. Tier 0–1 already recovered the Alina method completely.

## Keep-now (recommended default)

1. **Drop** knowledge links/text to Hermes Telegram → land in `SIS/memory/intake/` or wiki `raw/` once created  
2. **Drop** media to `_inbox/` for content ops only  
3. **Extract** with agent (llm-wiki skill or `/capture` / `/harvest`)  
4. **Direct** via existing wiki meta + SIS secondbrain + filing rule  
5. **Automate** only after raw/ exists: daily extract + weekly lint  

Do **not** spin a third brain. Advance **Arcanea/wiki** toward Karpathy completeness; keep SIS vaults as institutional layer.

## Advance plan (ordered)

### A. Structure (1 session, $0)

1. Add to `Arcanea/wiki/`:
   - `raw/articles/` `raw/reels/` `raw/transcripts/` `raw/assets/`
   - `SCHEMA.md` (filing rule + tag taxonomy + immutability of raw)
   - `log.md` (append-only)
   - Strengthen root `index.md` or keep README as index with total page count
2. Move Alina raw from `_inbox/document/...` → `wiki/raw/reels/2026-05-17-alinapak-second-brain-4-steps.md`
3. Set Hermes `WIKI_PATH` → `C:\Users\frank\Arcanea\wiki` (or dedicated personal path if brand isolation required)

### B. Rituals (same week, $0)

4. Hermes cron daily: process new `raw/` + intake  
5. Hermes cron weekly: lint orphans, promote ≥3 patterns, inbox zero  
6. Enforce question-title rule on new atoms

### C. Capture upgrade only when needed ($)

7. Prefer share-to-Hermes over scrapers  
8. Enable Firecrawl when article extract fails often  
9. Cookies + Whisper only for high-value video speech  
10. Apify only for deliberate research batches with budget cap

## Non-goals

- New Obsidian vault as SoT  
- Paying for Firecrawl/Apify to re-get captions already public  
- Treating Hermes session memory as the second brain  
- Forcing Linear ARC-INBOX before raw/wiki loop works (Linear is task projection; wiki remains knowledge SoT)

## Related

- [[second-brain-buildout-plan]]
- [[inbox-architecture]]
- SIS `verticals/secondbrain/playbooks/2026-07-16-operationalize-drop-extract-direct-automate.md`
