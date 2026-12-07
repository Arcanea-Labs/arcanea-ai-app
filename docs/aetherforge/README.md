# Aetherforge · field edition 1.0.0

[Play Bellwater](https://arcanea-aetherforge.vercel.app/) · [Field codex](https://arcanea-aetherforge.vercel.app/#codex) · [Realm foundry](https://arcanea-aetherforge.vercel.app/#foundry) · [Issue 812](https://github.com/Arcanea-Labs/arcanea-ai-app/issues/812)

## Implementation decision

A first-time player should see a movement, predict a consequence, then choose a tool that changes how they approach the next animal. A creator should be able to change the cosmology, residents, progression cues and destination in data and play immediately. This first edition supports two sequential encounters. Counts of rooms, arbitrary spells and multiplayer are outside its execution model.

The Git-owned static exhibit sits under `apps/web/public/showcase/aetherforge/`. The isolated Vercel exhibit serves these same files. The canonical app's existing showcase convention can serve them at `/showcase/aetherforge/index.html` after review. The runtime uses native ES modules, the repository's framework-neutral design tokens and a procedural field drawing. No inference, database, account, external fonts or payments enter the play path. Rollback consists of reverting the isolated path or reverting the exhibit deployment. Implementation owner: Codex. Source base: `65b58292fe06e960d92532bdd38facbf6c748cae`.

## Canon decision record

| Authority                     | Reconciliation                                                                                                                                                                                                                                                                                                                                                                            |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Product and lore              | Arcanea-Labs/arcanea-ai-app owns product and locked lore. Arcanea-Labs/arcanea-ecosystem owns the World Repo Standard. Arcanea-Labs/Arcanea and frankxai/arcanea describe a public mirror. frankxai/arcanea-world-graph consumes pinned lore and distinguishes proposals from approved records.                                                                                           |
| Locked Tiers 1–2              | Fire, Water, Earth, Wind, Void/Spirit. A Guardian is the Gate-keeping role of a deity. One bonded Godbeast per deity. The codex projects the ten tuples byte-for-value from the current Tier 2 table. Source is both a Gate name and a Godbeast name; distinct fields retain these identities.                                                                                            |
| Dungeon Atlas and Legend VIII | The Atlas describes corrupted Gate temples. Legend VIII describes roots grown from the Worldtree. Both books give ten sites with different names. The codex shows both site names under each Gate and keeps both literary interpretations. Some older texts name the eighth Gate Shift. The locked table supplies Starweave.                                                              |
| Staged Tier 5                 | A realm corridor can carry travelers. An aquifer-corridor carries water and resonance. Bellwater ends on the dry stair beside the aquifer. Standing at a passage grants no spiritual Gate advancement.                                                                                                                                                                                    |
| Staged Tiers 8–9              | Mana already denotes crystallized magical energy in the Synth entry. The substrate catalog contains named Vael crystals, Luminor metals and Nero shards. Saltlight is proposed local material. Echo husk is a cast from an ordinary creature; its pattern and the crystal's stored energy do distinct jobs in the recipe. This releases no new canonical substrate class or origin class. |
| Rank conflict                 | Tier 2 lists Luminor at 9–10 Gates, while the terminology block says all ten. No player rank is assigned by this game. A canon owner can reconcile the source wording independently.                                                                                                                                                                                                      |
| Staged interworld lore        | An independent creator can specify a dimensional fold. Reedglass uses this mechanic in its own cosmology. This supplies no new sister-world, Earth mirror realm or Arcanean interworld law.                                                                                                                                                                                               |
| Serenia and Atelier           | Their artwork, characters and commercial designations have separate custodianship and review records. A local field plate can be earned without an image from either collection. The playable slice does not promote designs or lore from the review collections.                                                                                                                         |

The public `canon.json` contains the revision-pinned links. The ontology and realm schema describe twelve record types, scoped IDs, typed runtime roles and allowed passages. Proposed content lives in its own namespace. Codex search includes the evidence status and both textual dungeon traditions.

## Player and creator contracts

| Depth                      | Ecology and player decision                           | Observable outcome                                                                                               |
| -------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Approach                   | Read the sand or disturb the bed for energy           | Full breath and an opening, or two banked charges at the cost of one breath                                      |
| I · intake grazer          | Learn the difference between folded and parted plates | Bank charge on pressure, loosen grip in an opening. The animal sheds a usable cast                               |
| Bench                      | Bind one crystal and one core to a fork or cuff       | Fork converts a charge and an opening into three movement. Cuff returns two movement on a defended pressure wave |
| II · nesting filter feeder | Apply the chosen fitting to a changed sequence        | Six grip must be cleared, then a dry traveler passage opens                                                      |
| Arrival                    | Cross to Lantern Landing                              | The ending reports the condition of the feeding bed. The player can print the earned expedition plate            |
| Recovery                   | A depleted breath reserve triggers retreat            | A note from the last tell survives. A new expedition resets gear and resources                                   |

Reedglass replaces both species, lore, civilization, material names, destination, setting and late pattern. Open Realm foundry, enter an unused namespace and a title, prepare the independent template, edit its JSON, then validate and play. Import a JSON file or export the selected realm for another browser. Save games remain local and bind to identical cartridge contents. The Foundry refuses conflicting namespace installs and broken links.

For agent authors, start with `reedglass.json`. Fork all IDs as one namespace, including rule roles, links and passage endpoints. Supply both open and closed signals in each pattern; the published JSON Schema plus `validate(pack)` in `engine.mjs` jointly enforce the contract. Pass the exported result back to the creator. The manifest samples use `content.game` to locate the companion file; preserve the existing SDK envelope when integrating.

## Visual standard

Use the Arcanea story-paper, ink, night and rule tokens for the reading surface. Keep the small field legend on a dark plate. The shell is an original contour drawing; its aperture physically opens and closes with the visible movement. A word label and written tell accompany the drawing. Direction comes from the pressure line and negative space. Limit annotations to subject, phase and position. A future plate should be recognizable by silhouette in monochrome and distinguish folded from parted at phone width. Preserve the printable specimen rather than shipping a screenshot of the interface. No automatic audio, flashing or continuous motion. All decisions use native focusable controls.

Etymology: Bellwater joins the tide bell to the waterworks. Silt pleat names the grazer by its sediment and folded plates. Bellmantle names its nesting place and soft mantle. Saltlight names the ebb deposit, Echo husk its acoustic cast. The working community lends functional names to the tide fork, sounding cuff and Keepers of the Draw. Reedglass uses a separate vocabulary of reeds, looms and wind. These are authored local names with a proposal boundary; commercial name clearance is separate.

## Evidence and expansion

From the repository root:

```sh
node --test docs/aetherforge/verify.mjs
python3 -m http.server 8000 --directory apps/web/public/showcase/aetherforge
```

The test suite covers eight winning route/equipment combinations, two defeats, two illegal early moves, a creator fork, nine invalid cartridges and the exact Ten Gates table. Both world manifests were checked with the pinned Arcanea World SDK validator. Both built-in cartridges passed Draft 2020-12 JSON Schema validation.

Observed public playthrough: Bellwater → observe → Silt pleat → Echo husk and Saltlight → Tide fork → reload at Bellmantle with one charge → dry seam → Lantern Landing. Completion showed the intact feeding bed, eight successful reads and the print control. Codex lookup for 1111 returned Shinkami and Source. The working section links are at the top. Automated checks and operator browser exercises do not measure independent player comprehension, sales or traction.

**Proposed expansion threshold.** Observe five first-time players, log the first unexplained action, and count a clear only when a player can articulate the tool tradeoff. Target four independent clears and two independently authored, exported and re-imported realms before commissioning another dungeon. Offer the free earned field plate now. Test one paid folio prototype through the existing Arcanea shop only after art/designation and delivery checks plus evidence of demand. Optional premium product: annotated printable plates, process sketches and editable variants; the base rules remain playable. No checkout or purchase claim accompanies this edition. Public metrics, independent human outcomes, model billing and revenue are unmeasured.

Responsive visual evidence for the new exhibit is in [375 px](evidence/375.webp), [768 px](evidence/768.webp) and [1440 px](evidence/1440.webp). The title, first action and state diagram were inspected at all three widths. The new route has no predecessor screenshot. The independent publication uses an isolated Vercel project so the live Arcanea application can follow its existing release process.
