# Dragonforge • private edition review
Codex · 13 December 2026 · revision 1 · local test protocol · issue 276

Serve one existing chapter to editors with evidence for each story fact. Stop on a changed source, an unknown commercial grant or a missing independent decision. The only locked mapping in this edition is Foundation on line 55 of .arcanea/lore/CANON_LOCKED.md. The opening comes from book/chronicles-of-arcanea/book-01-the-three-academies/chapter-01-the-first-spark.md at 9cb32729d. Do not copy the private packet into Git.

## Operator
Use Node 24, the workspace install and the package build. From packages/publishing-house-mcp run `node --test test/edition.test.mjs` after compilation. Set ARCANEA_REVIEW_ROOT to the absolute app checkout before starting `node dist/cli.js`. Optionally set ARCANEA_REVIEW_PACKET to the private packet directory containing manifest-v5.json and the eight named files. The manifest maps basenames to lowercase SHA-256 digests of raw bytes. Only the two Git texts normalize CRLF to LF. Reconcile source edits and re-review the mappings before updating either pin.

With either variable set the stdio client must see exactly arcanea_canon_registry. Call with registry equal to characters, locations, timeline, manuscripts, rights or assets. A missing root or mismatched digest suspends the read. Without a packet all derivatives are unverified. Without either variable the original seven-tool publishing profile remains active. Never use that profile for a review. The review client has no publish operation, no approval input and no network dependency. A local checksum proves consistency only. A trusted human validates rights and signatures separately.

## Working assignments
Use the existing publishing-house agents and the publishing profile at frankxai/arcanea-publishing-house revision 08ba9873. These are standing responsibilities. No new services or autonomous sends.

| Desk | Responsible role | Deliverable and rejection test |
|---|---|---|
| Narrative | Scribe | Chapter and redline. Reject a scene that leaves the protagonist with the same choice at the end. |
| Editorial | SunEditor plus a separate reader | Grade the exact text. Reject unearned turns, repeated verbal patterns and unstageable action. No author self-approval. |
| Worldbuilding | Scribe with canon guardian | Map each fact to its authority. Stop on staging promoted to canon. |
| Illustration | Media | Bind the shot to a paragraph, approved reference and likeness grant. Reject inconsistent hands, props or silhouettes. |
| Music | Media | Keep cue, stems, composer and license linked. Test dialogue space and full playback. |
| Animation | Forge with Media | Lock timing and crops. Check captions, motion-free equivalent and actual device playback. |
| Publishing | SunDistributor | Match edition, metadata, territory, rights, disclosure and delivery receipt. Hold if one is missing. |
| Marketing | Herald and SunVoice | Draft channel-specific copy. Require verified destination, consent and written send authorization. |
| Reader intelligence | Scout | Supply dated denominators and reader questions. Reject duplicated events, private quotes or invented totals. |

## Seven-day opening cycle • 13–19 December 2026
1. Freeze chapter, recover earlier records, compare alternatives, draft creative packet and verify the private transport.
2. Resolve remaining line edits with the founder. Record each human contribution separately. Re-run independent evaluation for a changed hash.
3. Reconcile locations, spellings and cast with the following two chapters. Freeze reference choices and commission only approved work.
4. Review the sound mix and the 16:9 cut. Prepare portrait framing independently and check the silent version.
5. Exercise the reader route and an opt-in test inbox after permission. Validate the EPUB on device and test store delivery without money.
6. Run a private read with consent. Record where readers stopped and what they thought the father wanted. Resolve channel and rights exceptions.
7. Frank decides on the exact edition. Record scope, timestamp, hash and destinations separately for each grant. If any gate stays open, keep the packet private. Never interpret elapsed time or editorial acceptance as permission.

Every cycle must leave a readable artifact and a reproducible check. Reuse existing distribution adapters only after approval. Revoke a changed edition by withdrawing authorization and retaining its receipts. No scheduler is installed.
