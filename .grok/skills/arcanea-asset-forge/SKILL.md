---
name: arcanea-asset-forge
description: "Ultra-premium canon-consistent visual asset generation for Arcanea using Grok Build CLI /imagine (primary) or image_gen. Enforces TASTE.md 7 gates, DESIGN.md tokens, .arcanea/lore/VISUAL_DOCTRINE.md, CANON_LOCKED.md, and .claude/skills/arcanea-nft-pfp/SKILL.md PFP DNA when applicable. Use for homepage heroes, book covers/interiors, world/faction/guardian cards, PFP samples, marketing. Always log full metadata to manifest. Trigger phrases: asset, image, hero, cover, pfp, visual, generate art, book illustration, faction reveal."
user-invocable: true
---

# Arcanea Asset Forge

Premium June 2026 AI-lab designer mindset. Restrained cosmic luxury myth-tech. Mythology in content; chrome is research-lab inevitable premium (Anthropic/Linear/Vercel/Apple bar per TASTE).

**Primary engine**: Grok Build CLI (`C:\Users\frank\.grok\bin\grok.exe -p "/imagine <prompt>" --yolo`). Uses your logged-in grok.com account. No extra API key.

**Fallback/parallel**: session image_gen tool (verbatim prompt + correct aspect).

## Mandatory Load Order (before any prompt)
1. TASTE.md (7 gates: first principles pixel justification, spare specific confident voice no banned hype, design restraint + Geist/Instrument/Mono no Space Grotesk/Cinzel/Inter, intentional motion domAnimation, perf, journey, eng tokens only, strategy serves business).
2. DESIGN.md (exact: primary #00bcd4 Atlantean Teal, accent #ffd700 Arcanean Gold, bg #09090b cosmic void; glass cards metaphor; Geist display/body, Instrument editorial, Mono code).
3. .arcanea/lore/VISUAL_DOCTRINE.md (luxury cosmic myth-tech: materials crystal/starlight-metal/living-stone/sacred-obsidian/celestial-gold/liquid-light; noble angularity; cosmic dusk + halo particles + star-ember; central emblem; cinematic high-fashion museum-grade; faction grammars locked).
4. Specific canon ref (CANON_LOCKED or .arcanea/lore/ guardian/godbeast/faction/book chapter).
5. If PFP surface: .claude/skills/arcanea-nft-pfp/SKILL.md full DNA + 10 principles + 6 gates + packs (Lumina/Nero/Pyros/Aqualis/Starlight/Cosmic Luxury) + prompt rules (3/4 angle, flat solid single-color bg, tight 75% crop, 5-7 colors max, studio light warm key UL + cool fill R, bold shapes, cool confident vibe, no narrative, 48px thumbnail readable; ban "masterpiece/best quality/highly detailed"; specify camera/crop/bg/layers/tier).
6. Higgsfield lessons (absorbed): "shot not generated" (for any motion/hero: plan short distinct shots + clear camera moves); Soul ID consistency (canon-ref + style DNA in manifest for recurring characters across book/NFT/site).

## Core Prompt Rules (god-mode)
- Verbatim user prompt if given; otherwise craft final: front-load subject (specific canon), action/pose minimal for PFP, setting (cosmic luxury or flat void), style (restrained AI-lab premium cosmic myth-tech per doctrine + pack/tier), composition, lighting/mood (dusk halo or studio contract), key details (materials, palette limit, aspect).
- 2-5 natural prose sentences. Positive. Concrete. Lead with important.
- Aspect: 16:9 hero/banner, 2:3 or 3:4 book cover, 1:1 PFP square, auto or per need.
- Consistency: base image first for recurring subjects, then image_edit for variants (never fresh gen for same character).
- No text in image unless explicitly needed (and then verify in loop per imagine skill).
- Review at end: confirm matches doctrine + request. Targeted edit or regenerate if fails gate.

## Workflow Steps (always)
1. Confirm surface + canon ref + style pack (if PFP).
2. Craft or use prompt per rules above.
3. Invoke: grok.exe -p "/imagine [prompt]" --yolo (or direct image_gen with verbatim + aspect).
4. Capture output path.
5. Log FULL entry to manifest (see TRACKING section in VISUAL_ASSET_FACTORY_L99_PLAN_2026-06-16.md or .arcanea/visual-assets/MANIFEST.json):
   - id, prompt verbatim, aspect, provider: "grok-cli", canonRefs: ["guardian:xxx" or "book:las-tierras" or "faction:starlight" or "surface:homepage-hero"], surface, timestamp, outputPath, qualityNotes (which gates passed: TASTE 1-7, VISUAL_DOCTRINE, PFP DNA if applicable, Higgsfield shot thinking).
6. Optional: quality gate pass (ImageReward/CLIP/Delta-E or manual vs doctrine; NFT 6 gates for PFP).
7. For video/motion: plan shots → base images → image_to_video or Higgsfield MCP; assemble with ffmpeg copy.
8. Deliver path + manifest entry. Suggest next (variant, edit, site injection, daily batch).

## Daily / Automation
- `/loop 1d "Run arcanea-asset-forge for 3 assets: 1 book cover or interior, 1 homepage hero variant, 1 PFP or faction sample from current lore priority. Log manifest. Use Grok CLI. Obey all doctrine."`
- Or harness scheduler_create for recurring.
- Higgsfield MCP for cinematic variants of statics.
- Output feeds SIS/vault + optional PR to apps/web or book/.

## Manifest & Tracking (visual + metadata)
Central: planning-with-files + .arcanea/visual-assets/ or apps/web public with sidecar .meta.json.
Every asset has provenance (prompt + canon ref + provider + timestamp). Enables compounding + search.

## Examples / Surfaces
- Homepage hero: wide, emerging worlds + subtle guardians, central mark, calm lab awe, 16:9.
- Book cover: portrait editorial, iconic emblem + silhouette, clean title space, cosmic luxury materials.
- PFP: strict DNA above + chosen pack (Cosmic Luxury flagship).
- Guardian/world card: consistent with book + NFT (base + edit).
- Marketing: hook + avatar per Higgsfield Marketing Studio pattern.

## Quality Bar (non-negotiable)
- Passes TASTE 7 gates.
- Exact DESIGN tokens + VISUAL_DOCTRINE grammar.
- PFP DNA if icon surface.
- Canon-locked (no drift).
- June 2026 premium: restrained, inevitable, expensive-feeling, first-principles justified pixels.
- Track everything. No orphan assets.

Run `/arcanea-asset-forge [surface] [canon-ref] [notes]` or just invoke the skill on relevant task.

This turns the massive existing Arcanea ecosystem (lore, skills, agents, design system, dedicated nft-forge repo, Grok CLI account) into daily visible magic. L99 factory.