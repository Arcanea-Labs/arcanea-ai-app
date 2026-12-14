# Cosmographia 0.2 | Scientific and cartographic review

Codex · 14 December 2026 · revision 0.2 · private staging · independent review pending

## Reproduce the survey

Use Node 24 from the repository root. No install or external service is required for these two commands.

```sh
node --test packages/world-engine/tests/cosmographia.test.mjs
node packages/world-engine/scripts/export-cosmographia.mjs ./survey-output
```

Open Atlas.html locally. Select Planetary and turn the two cameras with longitude and latitude. Switch to World sheet for the equirectangular view. Select Living Worlds for the Verithal recovery scenario. Change to Ivo and Hush to see a time before her birth. The survey is empty. Select Architectural to check that local detail stays withheld. Return to Author to inspect the site.

The same renderer is mounted in the Geography & history tab in /atlas. The existing Realm Graph timeline is a separate fixture with its own local coordinates. No registration transform between that fixture and this planet has been approved. The standalone viewer uses the exact TypeScript source with types stripped. It embeds all author data and offers narrative visibility filters. Do not treat it as a spoiler-safe distribution format.

## Source boundaries

- Product base Arcanea-Labs/arcanea-ai-app at 9cb32729d88378e2c2840f83e1bbbebd7a1e3f68. Existing packages/world-engine/src/geography.ts and apps/web/app/atlas keep their original history model. No independently identifiable World Genome module was located in the inspected checkout. The new world-genome.ts lives in that engine and is exported through its source index. Rebuild the package before consuming dist. No locked source edits.
- Locked text .arcanea/lore/CANON_LOCKED.md last changed at 881b074325824c108bb80453b830c8b06ecd2da4, SHA-256 58c9c86fd3b540e274d478b91096523031132388b7b18b2fa1d67dee676bf54f. Gates, Houses and Wisdoms retain separate inventories. Place IDs never derive from Gates. Aetheric Lattice is a protected mystery candidate and hypothesis. No physical or metaphysical edges follow from it.
- [Research command](https://docs.google.com/document/d/18CLPPWS9iMXm1s4jxK_toqOjo57yiFLu6Aq8dBjEOWU/edit) and the supplied v0.2 corrections govern the experiment. No separate Gemini review transcript was verified. [Kingdom of Proof](https://github.com/frankxai/arcanea/blob/40ea21f64c8756082792edacf1d0c05cc47a8b69/.arcanea/lore/KINGDOM_OF_PROOF.md) provides the March, drowned Academy, fishing settlement, Ivo and Stilling. The survey is a proposed setting, with no geographic canon claim.
- The November 28 ChatGPT export includes twin moons in “Lyssandria and the Chakras” and “Shadewolf Within Kaelin’s Soul”. These references resolve neither orbital elements nor names. No verified historical star, planet or moon names emerged from the searched text. Keep names and moon count open. Retain the seven earlier AI views as visual studies. Their identifiers in world.json explicitly supersede them for factual cartography.

## Scientific checks

[Gravity and orbital constants](https://ssd.jpl.nasa.gov/astro_par.html) use SI units. Earth gravity here means terrestrial GM divided by a 6,371 km reference radius squared. Newtonian surface gravity excludes rotation. Mass ratio is 1.15 × (10,800 / 6,371)². Density is mass divided by spherical volume. The circular semimajor axis follows the two-body period law including planetary mass.

| Derived result | Interpretation |
|---|---|
| 3.304686 Earth masses | Sensitivity to adopted Earth radius and gravity definition |
| 3.740264 g/cm³ | About 0.26% below 3.75. No inference about mantle composition |
| 1.193484 AU | About 0.04% below the supplied 1.194 estimate |
| 0.996908 terrestrial irradiance | Albedo, greenhouse response and stellar age remain open |
| 360 periods of 30 hours | Calendar convention. With prograde sidereal rotation, solar days would number 359. Decide which day the calendar means |

## Geometry and assumptions

Seed 731902 defines the v0.2 experiment. Coordinates are longitude east, latitude north, in degrees. The prime meridian is arbitrary. The terrain is seven octaves of 3D value noise on a sphere. Equal increments of longitude and sine of latitude give 180,000 equal-area cells. The top 68,400 samples are land. Ocean occupies 111,600. Areas total 1,465,741,468.46 km². Area statistics count cells. Interpolated contour artwork can deviate at subcell scale. Geodesic polygons use simple smaller interiors with minor-arc edges and no antipodal diagonals.

A west-side coastal cell anchors the Academy at an interpolated crossing of sea level. The regional camera uses azimuthal equidistant coordinates around that anchor. Distances are exact radially. The orthographic bar is projected over a symmetric central arc. The equirectangular bar is valid at the equator. Neither measures the entire sheet at constant scale. The surface grid is coarse (about 8,143 km² per cell). Local placements are authored offsets independent of any claim of survey precision.

The 400 × 240 m Academy proposal uses an east/north engineering plane at two SVG units per metre. The 50 m bar spans 100 units. Archive, court, hall, quay and eight-metre walks share the metropolitan origin. Underwater and subsurface structures are staging inventions. The coastal ruin datum of −6 m describes the flooded level. No geological or construction survey exists.

Discovery ranks land cells by spherical proximity with a relief perturbation. Verithal’s recovery mask covers exactly 23,940 land cells or 35%. The earlier 12%, Ivo’s later 3% and all thresholds are hypothetical. This is a scenario, not a reconstruction of actual expeditions. Physical layers use signed metres relative to sea level and an explicit medium.

## Review request

Check the gravity and calendar conventions, seismic and climate assumptions, historical names, scale bars, terrain seam, site placement, and whether the March should keep this layout. Compare against the original Gemini review if available. Require approval before changing any locked source or promoting an edition. The full app build, browser interaction and independent scientific review remain outstanding.
