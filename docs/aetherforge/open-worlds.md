# Arcanea Open Worlds

This review continues [Aetherforge #812](https://github.com/Arcanea-Labs/arcanea-ai-app/issues/812) from the merged field edition and links to the existing [production ledger #723](https://github.com/frankxai/agentic-ops/issues/723) and [Cinematic Foundry #745](https://github.com/frankxai/agentic-ops/issues/745). The product and its locked lore are owned here. The estate owns the World Repo Standard. New encounter art, progression rewards and arena characters are candidates for review.

## Play and create

- `/showcase/aetherforge/index.html#play`: clear Bellwater, craft either fitting, export a crossing receipt and review the local field journal. The journal earns each route and fitting reward once per realm. It derives totals by replaying actions against the current cartridge edition.
- `/showcase/league/index.html`: choose one of three champions at Undertide Court. Forecasts show each bot’s next action. Control the relay, interrupt a rival or move off the predicted attack. Solo only.
- `/showcase/aetherforge/index.html#foundry`: fork an independent realm, attach original PNG cues, play the encounter, and export or re-import the portable review artifact. Use the existing cartridge and World SDK rather than a second world document.

The field journal is a player-local record. Its XP has no effect on a locked Gate, payment, cross-device rank or creator-owned realm. A future receiving world would choose which verified outcome it can map into its own rules.

## Verification

Run the four suites with the repository’s Node version.

```sh
node --test docs/aetherforge/verify.mjs docs/aetherforge/field-journal-verify.mjs docs/aetherforge/arena-verify.mjs docs/aetherforge/verify-creator-art.mjs
```

The two interfaces run through the existing static showcase deployment. Media used in the public field edition retains its established placement. New concept masters and review media stay in the private Foundry and Studio records. The candidate introduces no payment route, dependency, service credential or database migration. Revert the candidate branch to roll back both additions. Existing local saves keep their original keys and format.

## Gates

- The checkpoint for field expansion remains five first-time players, four clears with the player able to explain their fitting tradeoff, and two independently authored realms exported and re-imported. Capture at least one physical Android or iOS run.
- League needs fresh players to interpret the bot forecast and discover the purpose of each role. Evaluate across touch and keyboard before balance expansion. Ranked play and network state are outside this source change.
- Creator exports preserve original bytes and report provenance. Before hosted publishing, verify rights, authenticated production ingest, ownership boundaries, idempotency, revocation and an independent external-engine import.
- #815 contains an independently tested seven-day breach candidate. Its PR closed unmerged. It has no hosted claim in this branch. SDK trial #817 has a separate replay mutability issue to correct before shared adoption.

Review snapshots and original design authorship are in [Starlight Atelier](https://app.notion.com/p/42c26ac2b7f681fda5d8e60dd4ba4cf6). Repository checks and a private preview establish a technical candidate. Founder acceptance, production promotion and commercial rights remain decisions for the existing owners.
