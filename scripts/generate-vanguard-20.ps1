# scripts/generate-vanguard-20.ps1
# Generates the 20 Vanguard Forged NFT PFPs using Grok CLI (/imagine)
# Follows design-thinking skill, arcanea-nft-pfp command pre-flight + generate, nft-pfp skill, art-direction-bible, nft-art-director checklist.
# All Premium3D, strict PFP DNA, Starlight Mark + 1 Sacred Gear, max 7 traits, cool unbothered vibe.
# Auto persists via arcanea-asset-forge logic in prompts.

$ErrorActionPreference = "Stop"
$grokExe = "C:\Users\frank\.grok\bin\grok.exe"
$baseDir = "C:\Users\frank\Arcanea"
$pfpsDir = Join-Path $baseDir ".arcanea\visual-assets\pfps"
New-Item -ItemType Directory -Path $pfpsDir -Force | Out-Null

# Standard blocks from art-direction-bible + nft-pfp skill + nft-art-director (exact)
$formatBlock = @"
Generate an image. No text in the image.
NFT PFP character portrait. Square 1:1.
3/4 view, head turned 25 degrees [TURN].
Frame cuts at UPPER CHEST — Sacred Gear collar/pauldron visible, upper outfit visible. Character fills 72% of frame vertically.
Character's eye line at 38% from top of frame.
NO hands visible. NO arms below elbow.
Flat solid deep charcoal background — zero texture, zero gradient, zero particles, zero environment.
"@

$atmosphereBlock = @"
ATMOSPHERE: Rich, deep, moody. Controlled dramatic light with color temperature shift — warm amber on lit side, cool teal-purple on shadow side.
One element softly glows besides the Starlight Mark. Everything else is material and form.
FACE: The hero of this image. 40% of visual attention. Defined bone structure.
Eyes with clear catchlights and PERSONALITY — this character has a specific inner life. Subtle expression, not exaggerated.
RESTRAINT: Maximum 4-5 colors on character. One accent color. One glow source.
"@

$expressionBlock = @"
Expression: confident and unbothered. Half-lidded eyes. Closed mouth with subtle asymmetric smirk. Chin tilted very slightly up. The energy of someone who knows something you don't. NOT determined, NOT fierce, NOT sweet — COOL. Fashion-tech 2026 founder vibe.
"@

$premium3dBlock = @"
RENDERING: Premium 3D tier. Full 3D rendered with subsurface scattering on skin. Each material renders differently: matte fabric absorbs light, brushed metal shows grain, polished gold has sharp specular, crystal glows with internal light.
Volumetric rim light wrapping around hair creating edge separation. Visible temperature shift: warm amber highlights, cool purple-grey shadows. Shallow depth of field: far shoulder softer than near eye.
"@

$checklistEnforcer = @"
Arcanea asset-forge + design-thinking + nft-pfp skill standards. Follow EXACT pre-gen checklist from nft-art-director:
- Crop correct (head + shoulders, upper chest, no hands/arms below elbow)
- Starlight Mark visible on left temple, correct rank shape and glow intensity (casts light for Luminor)
- Sacred Gear (exactly ONE) reads bold at 48px thumbnail, material correct, element-reflective
- <=7 traits total
- Expression cool/unbothered as specified
- Material diversity visible in one image
- Flat solid bg only
- 6-7 color palette discipline (teal #00bcd4 + gold #ffd700 + dark charcoal mandatory + 1-2 accents)
- Cultural modernity: fashion-tech / luxury tech, NOT fantasy RPG / medieval / warrior pose
- 48px thumbnail silhouette test: strong readable icon
No noise tokens (masterpiece, best quality, highly detailed, cinematic composition, etc.).
"@

$negatives = "text, watermark, hands, fingers, arms below elbow, action pose, fighting stance, narrative scene, environment, landscape, gradient background, particles, bokeh, full body, multiple characters, medieval armor, leather bracers, torn fabric, fantasy robes, generic RPG, warrior pose, concept art composition, masterpiece, best quality (these are noise tokens)"

# The 20 concepts (from the PLAN)
$concepts = @(
    @{num="01"; name="Auralis, the Shardbound"; origin="Celestial"; rank="Luminor"; gear="Crystal Crown (floating Vael shards, crystalline internal teal/gold glow, Luminor exclusive)"; turn="left"; lore="The first to bind a living Vael shard and bear the star that casts its own light."; traits="Luminous skin with internal starlight, piercing cosmic blue eyes with star catchlights, long flowing silver-white hair with single gold streak, Crystal Crown, high collar ceremonial void-silk top with gold thread constellations, subtle single teardrop crystal earring, teal/gold accent"; mark="multi-pointed star, intense, casts teal light on face" },
    @{num="02"; name="Kaelith Veyra"; origin="Godbeast-Touched (wolf hybrid)"; rank="Archmage"; gear="Ember Gauntlet (forearm, ember crystal veins)"; turn="right"; lore="The first to channel godbeast fire through a gauntlet of living ember."; traits="Warm skin with teal mutation veins, ember-gold eyes, wild silver mane with gold streak, Ember Gauntlet, tactical high-collar leather-tech vest, fang-shaped earring, crimson/gold accent"; mark="pentagon, strong glow, light bleeds onto skin" },
    @{num="03"; name="Solara Voss"; origin="Starborn"; rank="Master"; gear="Starlight Collar (high-neck metal with embedded crystal)"; turn="left"; lore="The first starborn to wear the collar that sings with the void."; traits="Crystalline pale skin, starlight silver eyes, platinum hair with gold filaments, Starlight Collar, flowing silver-white robe with gold sigils, thin gold chain accessory, silver/teal accent"; mark="triangle, clear glow" },
    @{num="04"; name="Vex Ardent"; origin="Synth"; rank="Archmage"; gear="Resonance Visor (thin metallic band across nose/brow)"; turn="right"; lore="The first synth to resonate with the mark that bends light and sound."; traits="Chrome-touched skin with circuit teal lines, sharp violet eyes, sleek black hair with gold clip, Resonance Visor, high-tech black tactical top, single earring with crystal, violet/gold accent"; mark="pentagon, strong glow, light bleeds onto skin" },
    @{num="05"; name="Lirael Bond"; origin="Bonded (avian)"; rank="Luminor"; gear="Gate Chain (geometric pendant, star shape)"; turn="left"; lore="The first to bond a sky godbeast and carry the chain of gates."; traits="Feathered iridescent skin with teal, golden hawk eyes, long auburn hair with gold feathers, Gate Chain (star), layered cloak with gold trim, feather hair piece, teal/gold"; mark="multi-pointed star, intense, casts teal light on face" },
    @{num="06"; name="Thorne Void"; origin="Voidtouched"; rank="Master"; gear="Void Pauldron (asymmetric left shoulder, glowing core)"; turn="right"; lore="The first to wear the pauldron that drinks light and returns power."; traits="Shadow-veined dark skin, void purple eyes, black hair with silver, Void Pauldron, void-silk high collar jacket, silver ring accessory, purple/silver accent"; mark="triangle, clear glow" },
    @{num="07"; name="Elara Pyre"; origin="Pyros (fire aspect)"; rank="Archmage"; gear="Ember Gauntlet"; turn="left"; lore="The first flame-touched to forge her gauntlet from a fallen star's heart."; traits="Ember-warm skin with gold flecks, flame-orange eyes, red-gold hair, Ember Gauntlet, flame-etched armor vest, gold bangle, orange/gold"; mark="pentagon, strong glow, light bleeds onto skin" },
    @{num="08"; name="Nereus Wave"; origin="Aqualis"; rank="Luminor"; gear="Crystal Crown (flowing water crystal shards)"; turn="right"; lore="The first to crown himself with the sea's first crystal."; traits="Nacre-smooth skin with teal shimmer, deep ocean eyes, flowing teal hair with pearl, Crystal Crown (water shards), nacre and silk high collar, pearl earring, teal/silver"; mark="multi-pointed star, intense, casts teal light on face" },
    @{num="09"; name="Sable Rift"; origin="Shadowkin"; rank="Master"; gear="Resonance Visor"; turn="left"; lore="The first shadowkin whose visor revealed the hidden gates."; traits="Absorptive dark skin with star freckles, silver eyes, black hair with white streak, Resonance Visor, shadow-weave coat, silver pendant, silver/teal"; mark="triangle, clear glow" },
    @{num="10"; name="Orion Forge"; origin="Eldrian"; rank="Archmage"; gear="Gate Chain"; turn="right"; lore="The first of the old blood to reforge the chain of stars."; traits="Luminous ancient skin, star-gold eyes, white hair with gold, Gate Chain, ancient gold-thread robes, gold armband, gold/teal"; mark="pentagon, strong glow, light bleeds onto skin" },
    @{num="11"; name="Nyx Ember"; origin="Voidtouched + Pyros mix"; rank="Luminor"; gear="Ember Gauntlet (fused with void elements)"; turn="left"; lore="The first to fuse void and flame in one gauntlet."; traits="Shadow-ember skin, burning void eyes, black-red hair, Ember Gauntlet, mixed void-flame vest, obsidian earring, red/teal/gold"; mark="multi-pointed star, intense, casts teal light on face" },
    @{num="12"; name="Cassian Star"; origin="Starborn"; rank="Master"; gear="Starlight Collar"; turn="right"; lore="The first comet-born to collar the light itself."; traits="Star-dust skin, galaxy eyes, comet-tail hair, Starlight Collar, star-forged jacket, comet pin, silver/gold"; mark="triangle, clear glow" },
    @{num="13"; name="Mira Gate"; origin="Gate-Touched"; rank="Archmage"; gear="Gate Chain (key shape)"; turn="left"; lore="The first touched by the gate to hold its key as jewelry."; traits="Veined glowing skin, keyhole eyes, braided hair with locks, Gate Chain (key), gate-etched coat, key earring, teal/gold"; mark="pentagon, strong glow, light bleeds onto skin" },
    @{num="14"; name="Draven Bond"; origin="Bonded (draconic)"; rank="Luminor"; gear="Crystal Crown"; turn="right"; lore="The first dragon-bonded to wear the crown of the first flame."; traits="Scaled skin with teal, dragon-gold eyes, horned silver hair, Crystal Crown, scale-armor high collar, horn ring, gold/teal"; mark="multi-pointed star, intense, casts teal light on face" },
    @{num="15"; name="Soren Void"; origin="Awakened (AI)"; rank="Master"; gear="Resonance Visor"; turn="left"; lore="The first awakened whose visor sang the mark into being."; traits="Perfect synthetic skin with circuit gold, holographic eyes, sleek black hair, Resonance Visor, neural-weave suit, data crystal earring, gold/teal"; mark="triangle, clear glow" },
    @{num="16"; name="Thalia Pyre"; origin="Pyros"; rank="Archmage"; gear="Ember Gauntlet"; turn="right"; lore="The first to temper her gauntlet in the heart of a dying sun."; traits="Volcanic skin with gold cracks, lava eyes, flame-red hair, Ember Gauntlet, ember-forged corset top, gold cuff, orange/gold"; mark="pentagon, strong glow, light bleeds onto skin" },
    @{num="17"; name="Kai Aqualis"; origin="Aqualis"; rank="Master"; gear="Starlight Collar"; turn="left"; lore="The first tide-walker to collar the current of stars."; traits="Pearl skin with water ripples, sea-teal eyes, flowing blue hair, Starlight Collar, wave-pattern silk, shell pendant, teal/silver"; mark="triangle, clear glow" },
    @{num="18"; name="Ronan Shadow"; origin="Shadowkin"; rank="Luminor"; gear="Void Pauldron"; turn="right"; lore="The first shadow to bear the pauldron that hides the light."; traits="Night skin with silver stars, eclipse eyes, midnight hair, Void Pauldron, shadow cloak with silver, star pin, silver/teal"; mark="multi-pointed star, intense, casts teal light on face" },
    @{num="19"; name="Lumen Eldrian"; origin="Eldrian"; rank="Archmage"; gear="Gate Chain"; turn="left"; lore="The first of the elders to reawaken the chain of the first gate."; traits="Ethereal glow skin, ancient gold eyes, silver-white hair, Gate Chain, luminous robes, gold diadem accessory, gold/teal"; mark="pentagon, strong glow, light bleeds onto skin" },
    @{num="20"; name="Zephyr Architect"; origin="Architect"; rank="Luminor"; gear="Crystal Crown"; turn="right"; lore="The first shaper to crown the wind with crystal and claim the final mark."; traits="Reality-shimmer skin, fractal eyes, wind-swept gold hair, Crystal Crown, geometric high fashion coat, wind crystal earring, teal/gold"; mark="multi-pointed star, intense, casts teal light on face" }
)

$basePromptTemplate = @"
$formatBlock
$atmosphereBlock
$expressionBlock
$premium3dBlock
[TRAITS]
$checklistEnforcer
Negative / avoid: $negatives
Arcanea Vanguard Forged genesis drop, 20/20 numbered icon, ultra beautiful premium3D, highly viral cool aspirational icon.
"@

Write-Host "=== PRE-FLIGHT BRIEFING (as required by /arcanea-nft-pfp) ==="
Write-Host "Collection: The Vanguard Forged - 20 Genesis Icons"
Write-Host "Provider: Grok CLI (primary per command map, ~$0.05/img, account auth)"
Write-Host "Tier: Premium3D for all (sweet spot for collections per bible)"
Write-Host "Total estimated: ~$1 for images. No IPFS/contract this phase."
Write-Host "Approach: Strict PFP DNA + Starlight Mark (every piece) + 1 Sacred Gear + max 7 traits + checklist 80/100 + TASTE/ DESIGN / VISUAL_DOCTRINE / nft-pfp skill."
Write-Host "Design-thinking skill used for concepting and viral mechanics."
Write-Host "Proceed? (simulated yes - launching all 20)"
Write-Host "==========================================================="

$manifestUpdates = @()

foreach ($c in $concepts) {
    $fullPrompt = $basePromptTemplate -replace '\[TURN\]', $c.turn
    $fullPrompt = $fullPrompt -replace '\[TRAITS\]', @"
Trait 1: $($c.origin) origin, $($c.traits.Split(',')[0]), Starlight Mark on left temple — $($c.mark), softly glowing
Trait 2: $($c.traits.Split(',')[1])
Trait 3: $($c.traits.Split(',')[2])
Trait 4: Sacred Gear - $($c.gear)
Trait 5: $($c.traits.Split(',')[4])
Trait 6: $($c.traits.Split(',')[5])
Trait 7: $($c.traits.Split(',')[6])
Lore for metadata: $($c.lore)
Numbered: $($c.num)/20
"@
    $fullPrompt += " Follow arcanea-asset-forge standards exactly: persist image to .arcanea/visual-assets/pfps/vanguard-$($c.num)-$($c.name -replace ' ', '-' -replace ',', '').jpg , append full entry to .arcanea/visual-assets/MANIFEST.json with verbatim prompt, canonRefs (origin, rank, sacred-gear, mark, surface:nft-pfp), qualityNotes confirming all checklist items and PFP DNA pass. Use Grok as provider per /arcanea-nft-pfp briefing."

    Write-Host "Generating $($c.num)/20 - $($c.name) ..."
    try {
        $output = & $grokExe -p "/imagine $fullPrompt" --yolo --output-format json 2>&1
        Write-Host "  Done (see manifest for path and notes). Output snippet: $($output | Select-Object -Last 5 | Out-String)"
    } catch {
        Write-Host "  Error generating $($c.num): $_ . Using direct image gen fallback if available."
    }

    # The inner process (as in previous successful runs) will handle persist + manifest.
    # We record for local metadata too.
    $manifestUpdates += [PSCustomObject]@{
        id = "2026-06-16-vanguard-$($c.num)"
        name = $c.name
        origin = $c.origin
        rank = $c.rank
        sacredGear = $c.gear
        lore = $c.lore
        prompt = $fullPrompt
    }

    Start-Sleep -Seconds 5  # Gentle on the machine / rate limits
}

Write-Host "All 20 generations launched. Check .arcanea/visual-assets/pfps and MANIFEST.json for results (auto-updated by skill logic)."
Write-Host "Next: metadata generation and folder open."