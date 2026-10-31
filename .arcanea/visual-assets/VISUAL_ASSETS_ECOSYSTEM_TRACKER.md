# Arcanea Visual Assets Ecosystem Tracker

**Purpose**: Human-readable planning, needs, created, next waves, and learnings for all visual assets (focus: ultra-premium 1:1 face portraits + related heroes/PFPs). Synced with:
- Machine source: `.arcanea/visual-assets/MANIFEST.json` (verbatim prompts, canonRefs, archivedPaths, qualityNotes quoting doctrines).
- High-level: `docs/ARCANEA_SITEMAP_2026-04-04.xlsx` (sitemap/visuals overview).
- Legacy/related: `docs/ARCANEA_VISUAL_INVENTORY.md` (earlier Luminor/heroes focus).
- Factory plan: `planning-with-files/VISUAL_ASSET_FACTORY_L99_PLAN_2026-06-16.md`.
- Doctrines: `DESIGN.md`, `TASTE.md`, `.arcanea/lore/VISUAL_DOCTRINE.md`, `CANON_LOCKED.md`, `.arcanea/lore/*` (guardians, godbeasts, mythology masters, FACTIONS, STARLIGHT_CORPS_CODEX, STELLARIS, VOID_ASCENDANTS, STARBOUND_CREWS, fandoms), `CHARACTER_TEMPLATE.md`.
- Skills: arcanea-asset-forge, imagine, /si (superintelligence), arcanea-design-system, premium-visual, nft-pfp.

**Ecosystem Scope** (all we need visuals for):
- Repos: main arcanea-ai-app (apps/web heroes/faces/cards, book/ covers/interiors, design-system), arcanea-onchain (NFT visuals), frankxai/arcanea (OSS READMEs/heroes), arcanea-nft-forge (PFP samples), book/ (17+ collections), .arcanea/ (diagrams), other constellation (flow, orchestrator, infogenius, mobile, etc.).
- Lore Entities: 10 Guardians (Aiyami Crown, Alera Voice, Draconia Fire, etc.) + Godbeasts (10), Mythology (Abrahamic angels: Seraphim/Ophanim/Cherubim/Thrones/Metatron/Michael etc.; Egyptian: Bast/Horus/Ra/Anubis/Apep; Greek: Zeus/Hera/Athena/Apollo; Norse: Odin/Thor/Fenrir/Loki; Hindu: Shiva/Kali/Garuda; Shinto: Amaterasu + creatures Ziz/Leviathan/Behemoth).
- Starlight Corps + Sentinels: Aspirants, Sentinels, Captains (e.g. Vael Ashara, Seravyn), Archons (Kaelara, Nerissa, Veylan, Thalessa, Seraphel, Marcellis), Stellarch (Aelindra), sectors/crews (Solara, Ninth Flame, Hollow Stars etc.).
- VOID Ascendants: 5 Heralds (Selvyn Ashvale, Thessaly Voidmother, Lorien Silkvoice, Caelum Ironfaith, Veshenka Dawnfallen) + Unbound, constructs.
- Stellaris + variants (Prime + 9 frequency: Ember, Jade, Prism etc.) + mascot uses.
- Superhero/Guardian variants (marvel cross + internal heroic forms).
- Books/Characters: key from chronicles (e.g. Ryn from Stellaris stories, Flagship Team, protagonists), bestiary, realms.
- Other: PFPs/vanguards (20+ genesis), faction cards, marketing, onchain mintables, academy/Luminors if overlap.
- All must have dedicated faces (1:1 close portraits) per "all of them need faces" mandate.

**Guiding Principles for Excellence** (from /si + doctrines + asset-forge):
- TASTE 7 gates full (restraint, first-principles, voice, design, perf, etc. — AI-lab premium, no slop/hype/fantasy clutter).
- DESIGN.md tokens only (Atlantean Teal #00bcd4, Arcanean Gold #ffd700, void #09090b; Geist/Instrument/Mono; glassmorphic).
- VISUAL_DOCTRINE: luxury cosmic myth-tech (crystal/obsidian/gold/liquid-light materials, noble angularity, cosmic dusk/halo/star-ember, central emblem, museum-grade, franchise eq).
- PFP DNA when portrait: Starlight Mark (left temple, rank glow casting teal), exactly 1 Sacred Gear, 5-7 traits, cool unbothered tech-fashion expression (half-lidded, subtle smirk, chin up), 48px strong silhouette test, flat/controlled bg where needed, premium3D (SSS, per-material, volumetric rim, temp shift, shallow DOF).
- Canon-locked (CHARACTER_TEMPLATE 12 fields + specific lore .md + CANON_LOCKED).
- /si superintelligence: multi-perspective (canon + taste + design + visual + production wiring + learnings iteration).
- arcanea-design-system + imagine: strong prose prompts, consistency, verify, non-orphan.
- Non-orphan always: copy to .arcanea/visual-assets/<cat>/faces/ + apps/web/public/images/<cat>/faces/ (guardians/, mythology/, stellaris/, factions/, etc.) + top faces/ + update MANIFEST.
- Batch: clean session images dir before large gens (100 file cap in .grok/sessions/.../images). Wire + manifest + open folders immediately.
- Open output: explorer .arcanea/visual-assets , apps/web/public/images , session images.

## Current Created (as of 2026-06-17; source: MANIFEST.json + filesystem)
- **Total faces tracked in visual-assets/faces + subs**: ~41+ (top faces/ + subcats).
- **Guardians**: 10 core (Aiyami, Alera, Draconia, Elara, Ino, Leyla, Lyria, Lyssandria, Maylinn, Shinkami) + superhero variants (Aiyami Crown Superhero, others).
- **Godbeasts**: All 10 (Draconis, Kaelith, Kyuro, Laeylinn, Otome, Sol, Source, Vaelith, Veloura, Yumiko).
- **Mythology**: ~18+ (angels: Gabriel (multiple), Michael, Raphael, Seraphim (burning), Ophanim (wheel), Uriel; Egyptian: Anubis (echo+creature), Bast, Athena echoes; creatures: Leviathan (abyss + creature), Apep chaos serpent).
- **Stellaris**: Prime + variants (Ember, Fierce Guardian, Jade, Prism, Wonder) + related (Kaelith Durenna Starlight, Vaelen Ashward, Starlight ranks faces).
- **Factions/Starlight/VOID**: Aspirant, Captain, Sentinel, Archon (e.g. Starlight Corps Archon), House champions (Lumina scholar, Nero, Pyros), VOID (Selvyn Ashvale Herald, Void Ascendant, Void Philosopher).
- **PFPs/Vanguards**: 20+ genesis (Auralis Shardbound etc. with full metadata in pfps/metadata/).
- **Heroes**: Multiple 16:9 (arcanea flow, github main, books library, guardians gathering, infogenius, marketplace, onchain web3, worlds living engine, guardian variant).
- **Other**: Diagrams (ecosystem constellation), faction cards, etc.
- All wired non-orphan where applicable, qualityNotes quote full doctrines + excellence.

Gaps still exist (see Needs).

## Ecosystem Needs (faces + portraits priority)
Pull from full lore + repos (not exhaustive; update as lore grows):
- **Guardians/Gods + Variants**: All 10 core + evolutions/superhero forms (e.g. Draconia Fire, Elara Starweave, Shinkami Source, Leyla Flow, etc. in heroic/tech-fashion cross with marvel/fandom energy).
- **Godbeasts**: All 10 (some hero shots done; dedicated faces if missing variants).
- **Mythology Full**:
  - Abrahamic: Metatron (scribe/chancellor), additional Cherubim/Thrones, more Seraphim variants, Ziz (air bird), Behemoth (earth), extra angels if gaps.
  - Egyptian: Horus (falcon king), Ra (sun barque), Sekhmet, Ammit (if creature), Bennu phoenix.
  - Greek/Roman: Zeus (sovereign), Hera, Poseidon, Apollo, Artemis, Hades echoes.
  - Norse: Odin (Allfather, one-eye), Thor (thunder), Fenrir (wolf ascendant), Loki, Heimdall, Jormungandr.
  - Hindu: Shiva (transformer), Kali/Durga, Garuda (eagle), Vishnu/avatars if key.
  - Shinto: Amaterasu (sun kami), Susanoo, Kitsune spirits, Ryū dragons.
  - Mesopotamian/Celtic/Master: Lamassu, Dagda echoes, more from registry.
- **Starlight Corps + Sentinels**: Full ranks (Aspirant/Sentinel/Captain/Archon/Stellarch); specific Archons (Kaelara Forge-Walker Ember, Nerissa Tidecaller Oceanic, Veylan Rootsong Dream, Thalessa Voidwalker Frontier, Seraphel Celestial, Marcellis Solar); Captains from crews (Seravyn Duskmere Solara, Vael Ashara Ninth Flame, etc.); more sentinels/heralds.
- **VOID Ascendants**: Remaining Heralds (Lorien Silkvoice Silence, Caelum Ironfaith Memory/Synth, Veshenka Dawnfallen Passage); more Unbound, Shadow constructs, Hollowed beasts (faces).
- **Stellaris + Mascots**: All 10 frequency variants + interactions with teams/crews.
- **Superheroes/Crosses**: More guardian-as-superhero (Draconia, Alera, Lyria, etc.); Flagship Team (Ryn Gate-Touched, Velindris Awakened, etc.).
- **Books/Characters**: Key from collections (e.g. Ryn, Flagship 7, protagonists from Las Tierras etc., bestiary entries, realm lords).
- **Factions/Houses**: More Academy House champions/scholars (full 7 houses), Leagues members.
- **Repos/Surfaces**: Additional web faces/cards (luminors if overlap, worlds, academy, gallery), onchain NFT guardian visuals, OSS README heroes, marketing (beyond current heroes), book interiors per chapter.
- **Other**: More PFPs beyond 20 vanguards, creature packs, faction reveals.

Prioritize by impact: high-canon unique (Metatron, Odin, Shiva, Stellarchs, Heralds, superhero variants, key creatures).

## Next Waves Planned (10 immediate + beyond)
**Wave 2026-06-17 (this session — 10 more 1:1 faces) — COMPLETED**:
1. Metatron the Scribe (Abrahamic angelology — chancellor, Enochian geometry).
2. Horus Falcon King (Egyptian — sky/sovereignty).
3. Odin Allfather (Norse — wisdom, runes, one-eye).
4. Thor Thunder Forger (Norse — protector, Mjolnir).
5. Fenrir Bound Wolf (Norse — ascendant primal).
6. Shiva Cosmic Transformer (Hindu — destruction/creation, trishula).
7. Amaterasu Sun Kami (Shinto — radiant ancestress).
8. Ziz (myth bird — air protector, wingspan eclipse).
9. Lorien Silkvoice (VOID Herald of Silence — scholar, memory drowning).
10. Draconia Guardian Superhero Variant (Fire guardian in heroic tech-fashion form).

All 10 generated (session images 1-10.jpg), wired non-orphan to mythology/faces (Metatron/Horus/Odin/Thor/Fenrir/Shiva/Amaterasu/Ziz), factions/faces (Lorien), guardians/faces (Draconia variant) + public mirrors + top faces/. MANIFEST updated with verbatim + full qualityNotes. Counts increased (visual faces now ~54+). 

## Updated Created (post this wave)
- Added 10 new: Metatron, Horus, Odin, Thor, Fenrir, Shiva, Amaterasu, Ziz (mythology), Lorien (factions/VOID), Draconia superhero (guardians).
- Total visual-assets faces ~54 (mythology now ~26, guardians ~13, factions ~9, etc.).
- Public/images faces ~29. Full non-orphan + production ready.

## Additional Learnings from this Wave
- Parallel gen of 10 succeeded post-clean (previous limit issues resolved by rm *.jpg in session images).
- Consistent prompt template across myth/pantheon + faction/herald + superhero variants produces cohesive series (good for franchise).
- Map calls order to jpgs immediately after gen for accurate wiring (1.jpg=Metatron etc. in this batch).
- Tracker MD + MANIFEST now fully cover "needed vs created vs planned + learnings" for faces/ecosystem. Sync with Excel sitemap for high-level, update after every 5-10.
- Next: more Archons/Heralds, remaining myth (Zeus etc.), book chars, then automate via scheduler or loop. Continue excellence iteration.

**Subsequent Waves** (post this):
- Remaining Archons/Captains (Kaelara, Nerissa, Seraphel, more crew leads).
- Remaining VOID (Caelum, Veshenka + constructs).
- More superhero variants (Elara, Leyla, Ino, Shinkami full).
- Additional myth (Ra, Zeus, Hera, Susanoo, Kali, Behemoth dedicated, more angels).
- Book-specific (Ryn, full Flagship Team members).
- Stellaris full set + team interactions.
- House/Luminor extensions, PFP expansions, hero banners per surface.

Daily cadence target (per L99 plan): mix of faces + heroes + PFPs.

## Learnings to Improve Visuals, Prompts & Design Excellence
Compiled from generations (including session limits, wiring, quality):
- **Batch Limits**: .grok session images/ caps ~100 files — always `Get-ChildItem ...images\*.jpg | Remove-Item -Force` (or pre-96 filter) before 10+ batch. Restores capacity immediately. Archive first.
- **Prompt Engineering (/si + imagine + asset-forge + design-system)**: Front-load exact name + title + 2-3 canon physical/lore from CHARACTER_TEMPLATE + specific .md (e.g. "Metatron the Scribe... serene ageless... Enochian sigils"). Embed full: VISUAL_DOCTRINE materials/lighting, TASTE 7 (restraint/AI-lab premium/no hype/slop/fantasy clutter), DESIGN tokens (explicit #00bcd4/#ffd700/#09090b in materials desc), premium3D spec (SSS, per-material response, volumetric rim, temp shift, shallow DOF), PFP DNA (Starlight Mark left + glow cast, *exactly* 1 Sacred Gear, 5-7 traits, cool unbothered tech-fashion expression half-lidded smirk chin-up "founder who knows something you do not", 48px silhouette test, strong readable). End with "No text, no slop, no noise tokens, no emojis. Franchise eq: Arcane + GoW + Destiny2 + premium AI lab. Canon consistent with [refs]. 1:1 aspect." Verbatim in manifest.
- **Canon & Consistency**: Always ground in full lore read (guardians/*.md, mythology/MASTER + specifics, STARLIGHT_CORPS etc., CANON_LOCKED, fandoms for superheroes). Use 12-field template for traits/relationships/power/silhouette. Variants (superhero) explicitly cross with marvel_multiverse + internal heroic energy.
- **Wiring & Non-Orphan (production excellence)**: Immediate pwsh `Copy-Item -Force` to cat-specific (mythology/faces for myth/creatures, guardians/faces for guardian+variants, stellaris/faces or factions/faces for Starlight/VOID/sentinels, godbeasts if needed) + top .arcanea/visual-assets/faces/ + apps/web/public/images/... . Ensures next/image + design-system surfaces + no orphans. Update MANIFEST same turn.
- **Quality Gate**: Every qualityNotes quotes doctrines verbatim + "/si superintelligence multi-perspective + arcanea-design-system + asset-forge + highest excellence + 48px + non-orphan + ready". Manually/mentally verify 48px silhouette, no slop, token use, expression. Open folders (explorer.exe .arcanea\visual-assets ; apps\web\public\images ; session) for review.
- **Design/Taste Iteration**: Restraint wins — emphasize "restrained AI-lab premium" "museum-grade" "no fantasy clutter" "Geist spirit". Materials always tie to VISUAL (crystal internal glow, star-forged grain). For variants: add " + marvel cosmic heroic energy" or "tech-fashion 2026". Learn from failures: session cap, parser issues in pwsh (use simple Copy-Item no pipes for counts sometimes).
- **Ecosystem Planning**: Full map (repos 20+ from plan + config, lore categories from .arcanea/lore/ list_dir + masters, books from book/, characters from lore + CHARACTER_TEMPLATE) prevents orphan work. Update this MD after every wave. Cross with nft-forge for PFP DNA, Higgsfield for future motion if needed.
- **General Approach**: "Track and plan first" (this MD + MANIFEST) before gen. Massive parallel ok but wire sequentially. Excellence = iteration on learnings here. Future: script the clean + gen + wire + MD update.
- **Repo Sync**: Visuals feed main app (public/images subdirs), onchain (NFT), OSS READMEs, book (if extended), .arcanea docs. Keep subdir structure parallel.

**Status**: Tracking established. 10 more faces in this wave will close major gaps (full myth pantheon coverage + key VOID + superhero + sentinel). After: update this file + MANIFEST + counts. Continue daily factory per L99.

## Tracking Format Recommendation (Excel vs MD)

**MD is best for this work.**

- The dedicated human-readable tracker is `.arcanea/visual-assets/VISUAL_ASSETS_ECOSYSTEM_TRACKER.md` (this file). It is focused on:
  - All needed in the ecosystem (repos, lore entities/guardians/godbeasts/mythology/factions/Starlight/VOID/Stellaris, characters, books like Las Tierras de Luz).
  - What has been created (cross-referenced with MANIFEST.json + filesystem counts).
  - Next waves planned.
  - Learnings to improve visuals, prompts, and design excellence/approach.

- **Excel files**: The primary one discovered is `docs/ARCANEA_SITEMAP_2026-04-04.xlsx` (and worktree copy). It is a broader project sitemap that may include high-level visual notes. It is **useful for overall Arcanea ecosystem/repo mapping** but **not needed or best** as the primary tracker for detailed face portraits, specific canon entity coverage, wave planning, and prompt/visual learnings. Fixture/test .xlsx in agent packages are irrelevant.

**Recommendation**: Stick with this MD + the machine MANIFEST.json as the synced system. No need to create/maintain a separate Excel for faces/visual asset faces tracking unless required for other reporting (e.g., high-level sitemap integration). If you want, we can export a summary from this MD into Excel later.

## Capture of Provided Session Images

All images from the session path you provided have been captured:

**Path**: `C:\Users\frank\.grok\sessions\C%3A%5CUsers%5Cfrank%5CArcanea\019ed060-e4fe-7450-a0f1-6befedf20904\images`

**Contents captured (13 JPGs)**:
- 1.jpg–10.jpg: The 10 new ultra-premium 1:1 faces (Metatron, Horus, Odin, Thor, Fenrir, Shiva, Amaterasu, Ziz, Lorien Silkvoice, Draconia superhero variant).
- 11.jpg: Veldoria Arcan Cosmic Luxury PFP (from scheduled asset-forge run).
- 12.jpg: Las Tierras de Luz book cover.
- 13.jpg: Arcanea homepage hero variant.

**Actions taken**:
- Descriptive named copies ensured in:
  - `.arcanea/visual-assets/mythology/faces/` (mythology creatures/deities)
  - `.arcanea/visual-assets/guardians/faces/`
  - `.arcanea/visual-assets/factions/faces/`
  - `.arcanea/visual-assets/pfps/`
  - `.arcanea/visual-assets/book-covers/`
  - `.arcanea/visual-assets/heroes/`
  - Top-level `.arcanea/visual-assets/faces/`
- Full raw backup of all 13 JPGs to `.arcanea/visual-assets/captures/2026-06-17-session/` (preserves original session numbering + timestamps).
- Corresponding public/images mirrors updated where structure matches (for production use with next/image).
- MANIFEST.json already includes entries for the 3 scheduled assets (book/hero/PFP) and prior faces. New capture noted here for provenance.
- These are now permanently archived, non-orphan, and ready alongside the existing excellent set.

**Status update**: All "great" images from the provided session path are captured and integrated. Tracking remains MD-first (best fit) with full Excel reference for broader context.

*Source of truth order respected. Update this MD + MANIFEST after future batches.*
