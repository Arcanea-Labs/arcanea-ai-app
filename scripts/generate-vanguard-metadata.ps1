# scripts/generate-vanguard-metadata.ps1
# Generates ERC-721 style metadata JSONs for the 20 Vanguard Forged (as per /arcanea-nft-gallery stage/approve + nft-pfp metadata subcommand)
# Run after or alongside the generation script.

$baseDir = "C:\Users\frank\Arcanea"
$metadataDir = Join-Path $baseDir ".arcanea\visual-assets\pfps\metadata"
New-Item -ItemType Directory -Path $metadataDir -Force | Out-Null

$concepts = @(
    @{num="01"; name="Auralis, the Shardbound"; origin="Celestial"; rank="Luminor"; gear="Crystal Crown (floating Vael shards)"; lore="The first to bind a living Vael shard and bear the star that casts its own light." },
    @{num="02"; name="Kaelith Veyra"; origin="Godbeast-Touched (wolf hybrid)"; rank="Archmage"; gear="Ember Gauntlet"; lore="The first to channel godbeast fire through a gauntlet of living ember." },
    @{num="03"; name="Solara Voss"; origin="Starborn"; rank="Master"; gear="Starlight Collar"; lore="The first starborn to wear the collar that sings with the void." },
    @{num="04"; name="Vex Ardent"; origin="Synth"; rank="Archmage"; gear="Resonance Visor"; lore="The first synth to resonate with the mark that bends light and sound." },
    @{num="05"; name="Lirael Bond"; origin="Bonded (avian)"; rank="Luminor"; gear="Gate Chain (star shape)"; lore="The first to bond a sky godbeast and carry the chain of gates." },
    @{num="06"; name="Thorne Void"; origin="Voidtouched"; rank="Master"; gear="Void Pauldron"; lore="The first to wear the pauldron that drinks light and returns power." },
    @{num="07"; name="Elara Pyre"; origin="Pyros (fire aspect)"; rank="Archmage"; gear="Ember Gauntlet"; lore="The first flame-touched to forge her gauntlet from a fallen star's heart." },
    @{num="08"; name="Nereus Wave"; origin="Aqualis"; rank="Luminor"; gear="Crystal Crown (flowing water crystal shards)"; lore="The first to crown himself with the sea's first crystal." },
    @{num="09"; name="Sable Rift"; origin="Shadowkin"; rank="Master"; gear="Resonance Visor"; lore="The first shadowkin whose visor revealed the hidden gates." },
    @{num="10"; name="Orion Forge"; origin="Eldrian"; rank="Archmage"; gear="Gate Chain"; lore="The first of the old blood to reforge the chain of stars." },
    @{num="11"; name="Nyx Ember"; origin="Voidtouched + Pyros mix"; rank="Luminor"; gear="Ember Gauntlet (fused with void elements)"; lore="The first to fuse void and flame in one gauntlet." },
    @{num="12"; name="Cassian Star"; origin="Starborn"; rank="Master"; gear="Starlight Collar"; lore="The first comet-born to collar the light itself." },
    @{num="13"; name="Mira Gate"; origin="Gate-Touched"; rank="Archmage"; gear="Gate Chain (key shape)"; lore="The first touched by the gate to hold its key as jewelry." },
    @{num="14"; name="Draven Bond"; origin="Bonded (draconic)"; rank="Luminor"; gear="Crystal Crown"; lore="The first dragon-bonded to wear the crown of the first flame." },
    @{num="15"; name="Soren Void"; origin="Awakened (AI)"; rank="Master"; gear="Resonance Visor"; lore="The first awakened whose visor sang the mark into being." },
    @{num="16"; name="Thalia Pyre"; origin="Pyros"; rank="Archmage"; gear="Ember Gauntlet"; lore="The first to temper her gauntlet in the heart of a dying sun." },
    @{num="17"; name="Kai Aqualis"; origin="Aqualis"; rank="Master"; gear="Starlight Collar"; lore="The first tide-walker to collar the current of stars." },
    @{num="18"; name="Ronan Shadow"; origin="Shadowkin"; rank="Luminor"; gear="Void Pauldron"; lore="The first shadow to bear the pauldron that hides the light." },
    @{num="19"; name="Lumen Eldrian"; origin="Eldrian"; rank="Archmage"; gear="Gate Chain"; lore="The first of the elders to reawaken the chain of the first gate." },
    @{num="20"; name="Zephyr Architect"; origin="Architect"; rank="Luminor"; gear="Crystal Crown"; lore="The first shaper to crown the wind with crystal and claim the final mark." }
)

foreach ($c in $concepts) {
    $fileName = "vanguard-$($c.num)-$($c.name -replace ' ', '-' -replace ',', '').json"
    $path = Join-Path $metadataDir $fileName

    $metadata = @{
        name = "The Vanguard Forged $($c.num)/20 - $($c.name)"
        description = "$($c.lore) Genesis icon of the Arcanea Vanguard. Limited drop of 20. Starlight Mark: $($c.rank). Sacred Gear: $($c.gear). Ultra-premium 3D, canon-locked, highly viral collectible."
        image = "ipfs://[CID]/vanguard-$($c.num)-$($c.name -replace ' ', '-' -replace ',', '').jpg"
        external_url = "https://arcanea.ai/vanguard/$($c.num)"
        attributes = @(
            @{ trait_type = "Origin"; value = $c.origin },
            @{ trait_type = "Rank"; value = $c.rank },
            @{ trait_type = "Sacred Gear"; value = $c.gear },
            @{ trait_type = "Edition"; value = "$($c.num)/20" },
            @{ trait_type = "Collection"; value = "The Vanguard Forged - Genesis" }
        )
        collection = @{
            name = "The Vanguard Forged"
            family = "Arcanea"
        }
    }

    $metadata | ConvertTo-Json -Depth 5 | Out-File -FilePath $path -Encoding utf8 -Force
    Write-Host "Metadata written: $path"
}

Write-Host "All 20 metadata JSONs generated in $metadataDir"
Write-Host "Ready for /arcanea-nft-pfp metadata / deploy steps or IPFS (update image CIDs later)."