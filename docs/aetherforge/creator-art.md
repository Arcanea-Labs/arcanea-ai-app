# Aetherforge encounter art

Owning scope [Aetherforge #812](https://github.com/Arcanea-Labs/arcanea-ai-app/issues/812) · [Open Worlds #745](https://github.com/frankxai/agentic-ops/issues/745) · base `c9f2e1ff84f87175310cddd9a4057694732c4241`

A creator can attach original stills to a creature's folded and open movements, see those assets appear at the matching combat beat, and hand the exact bytes and a private receipt to another creator or engine. Aetherforge's realm cartridge continues to hold game records and rules. The World SDK manifest still finds that cartridge through `content.game`. See the [merged field edition](https://github.com/Arcanea-Labs/arcanea-ai-app/pull/813) and the [World Repo Standard](https://github.com/Arcanea-Labs/arcanea-ecosystem/blob/712e552aa430465e64bb7caceeda0a53b528a465/docs/WORLD_REPO_STANDARD.md).

## Create, play and hand off

1. In Realm foundry, prepare and install an independent cartridge. Open **Encounter art** and select an installed creator realm, creature, and movement.
2. Select a still PNG of up to 1,000,000 bytes and 2048 × 2048 pixels. Enter the creator, a description and an optional existing GenCreator DAM reference. Confirm creator authority and save. The browser decodes the image before committing the slot.
3. Enter the expedition. At the selected creature and movement, the current verified asset appears on the field plate beside the unchanged textual combat cue. The procedural plate covers missing art and unavailable storage.
4. Download the cartridge, PNG and receipt. Select the corresponding movement in a second browser, import the original PNG and receipt, then play. The sidecar stays separate from the game JSON and can remain under the creator's private media directory.

The form presents ownership and description fields when creating a receipt and uses the original receipt's values when importing. Both views reuse existing form, typography and field-plate tokens. Existing expedition controls remain the only input for combat. Renderer scope is limited to the four creature/phase pairs in the installed cartridge.

## Receipt and engine boundary

`arcanea.aetherforge.encounter-art.v1` binds a cartridge to one immutable PNG.

| Field                                                         | Meaning                                                                                                                                                                       |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `namespace`, `cartridgeSha256`, `record`, `phase`             | Exact installed cartridge and creature/phase target. The digest hashes UTF‑8 `JSON.stringify` of the parsed cartridge. Keep JSON property order when transferring copies.     |
| `filename`, `mime`, `width`, `height`, `byteLength`, `sha256` | The approved-to-load local bytes and compatible format. The filename is derived from the creature ID and phase.                                                               |
| `creator`, `alt`, `sourceRef`                                 | Creator's attribution, accessible game description, and optional inert provenance reference.                                                                                  |
| `rights`, `visibility`                                        | `creator-owner-declared` and `private-review`. The declaration records the party's claim. Independent rights evidence and a publication decision belong in the source system. |

IndexedDB stores image bytes and receipt in one transaction on the exhibit's origin. Export and backup remain in the creator's hands. The application assembles the current asset into the plate only after confirming the digest and matching the current cue. Hosted DAM registration and Cinematic Foundry ingestion require a receipt from the existing owning integration. `sourceRef` carries a reference to that owner rather than creating a second DAM or a provider fetch. The GenCreator reference implementation keeps originals and rights attached by digest in its [contact-sheet/archive change](https://github.com/frankxai/gencreator.ai/pull/417).

## CLI and Phaser handoff

From the repository root, use `verify` to print the verified receipt and `simulate` to print the action sequence that first reaches the cue. The CLI reports file structure, digest and deterministic play. Browser decode is the image-render acceptance step.

```sh
node docs/aetherforge/creator-art.mjs verify realm.json artwork.png receipt.art.json
node docs/aetherforge/creator-art.mjs simulate realm.json artwork.png receipt.art.json
node docs/aetherforge/creator-art.mjs phaser realm.json artwork.png receipt.art.json > art-pack.json
```

Name the original PNG exactly as `receipt.filename`. Place it in the target project's loader path and load `art-pack.json` with `this.load.pack('encounter-art', 'art-pack.json')`. Retain the original receipt beside the engine package. The exported structure uses Phaser's documented [Pack File](https://docs.phaser.io/api-documentation/3.90.0/class/loader-loaderplugin#pack) format. In a separate Chromium scene, Phaser 3.90.0 loaded the generated pack and rendered the 860 × 660 original with its expected texture key.

## Verification and rollback

```sh
node --test docs/aetherforge/verify-creator-art.mjs
```

At 1440, 768 and 375 CSS pixels, Chromium exercised creation in one context and imported the same cartridge, two original PNGs and receipts into clean contexts. The asset digests, names, open/folded cue swap, accessible descriptions, in-run reload, unmodified download bytes and absence of horizontal overflow were verified. These tests are browser emulation on an executor. Physical-device and first-time creator review remain open.

| Width   | Existing Foundry                                | Saved-art controls                            |
| ------- | ----------------------------------------------- | --------------------------------------------- |
| 375 px  | [Before](evidence/creator-art-before-375.webp)  | [After](evidence/creator-art-after-375.webp)  |
| 768 px  | [Before](evidence/creator-art-before-768.webp)  | [After](evidence/creator-art-after-768.webp)  |
| 1440 px | [Before](evidence/creator-art-before-1440.webp) | [After](evidence/creator-art-after-1440.webp) |

Roll back by reverting the feature commits. The cartridge format and save format are unchanged. Existing creator art stays exportable from a revision that loads its origin's IndexedDB. This path performs no inference calls or metered GPU work.
