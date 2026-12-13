# Operation Arcanea | Creator Intelligence Platform
Codex · 13 December 2026 · Revision 1 · Local candidate awaiting independent review

A writer should be able to turn one authorized passage into a character whose decision changes a game, close the project, and recover the same source and consequences. The first implementation proves the file journey. The web journey remains open.

## Ownership and recovery

Baseline Arcanea-Labs/arcanea-ai-app 9cb32729d88378e2c2840f83e1bbbebd7a1e3f68. See product issues #276, #517, #642, #515, #531 and #661. These are candidate decisions for review. No organizational migration is implied.

| Surface | Retain | Boundary |
| --- | --- | --- |
| App and accounts | apps/web, lib/projects/server, /api/projects, /api/projects/[id]/docs and /graph, /api/worlds/[slug]/characters | Resolve identity on the server. Verify owner and membership for both project and world before attaching any snapshot. |
| Universe | world-engine, world-sdk, source rows, project docs, creation graph | World, project, local session and document IDs are distinct. Map them only through authorized records. Immutable files travel independently. |
| Open skills | oss/skills, scripts/build-registry.mjs, packages/skill-registry | Four existing sources extended, eight added. Existing lore item has generated content but no matching directory. Preserve it until its source is established. Review rights before installing externally. |
| Delivery | packages/arcanea-mcp, arcanea-cli, cli, world-sdk | Keep the registry MCP for skill discovery. Keep media generation separate. Resolve package publication and CLI overlap in #517 before distribution. |
| Creation | agent-registry, agent-bus, creative-pipeline, ai-provider, ai-core | Reuse the existing execution lifecycle and receipts. No new scheduler. |
| Design | packages/design-system, .arcanea/config/design-tokens.yaml, apps/web/components/ui | Reuse the current character editor and project shell after checking routes, ownership and accessibility. No new application. |

The locked Gate and Guardian pairs are Foundation/Lyssandria, Flow/Leyla, Fire/Draconia, Heart/Maylinn, Voice/Alera, Sight/Lyria, Crown/Aiyami, Starweave/Elara, Unity/Ino and Source/Shinkami. Authority is .arcanea/lore/CANON_LOCKED.md. The ferry example belongs to a separate original exercise. Neither a model verdict nor a matching checksum promotes lore.

## Interface and workflow

1. A coordinator receives the creator's job, source permission, project reference, allowed actions and cost ceiling. The opt-in arcanea_project_index projects authorized world query results into entity and source IDs, revision and truncation. It never establishes project membership. The original gateway remains read-only by default.
2. A maker uses the twelve entries in oss/skills/creative/creator-examples.json. The production tool compile_creator_card validates each discriminated draft and emits a proposal in the existing bundle format. Use a single character lineage per exercise. The latest character anchors later cards. The previous hash checks the supplied snapshot only. A hosted write needs a compare-and-swap against the authoritative current revision.
3. An independent reader gets a sibling snapshot and the source. Check whether each claim follows from the passage, the price changes play, voice survives anonymization, both branches resolve and the export reopens. Reject any unsupported official claim, rights gap or missing source. Record blind scores for each criterion from zero (absent) to two (demonstrated), with exact excerpts. Require every criterion demonstrated before release. Human approval precedes any publication.
4. Production must persist document versions and asset references through existing project services, preserving source IDs, rights evidence, content hashes and provenance. Resolve conflicts by returning both revisions for review. Mobile and desktop should reuse this API. An engine importer should read a validated export offline without credentials or network fetches.

A second hosted project store would introduce conflicting ownership and deletion rules. The portable graph wins for offline drafts. The authorized project service remains the intended shared registry. The bridge between them has not shipped.

## Economics and provider selection

Keep subscription access separate from spendable compute. Check plan and capability before routing. Filter by region, data permission, active model version, context, tool support and benchmark floors. Compare bounded quotes among eligible routes. Never silently reroute private material or retry beyond the original cap.

| Candidate | USD per million text input / output | 4,000 in and 1,000 out | Third-party p95 first token |
| --- | --- | --- | --- |
| [GPT-4.1 mini](https://developers.openai.com/api/docs/models/gpt-4.1-mini) | 0.40 / 1.60 | USD 0.0032 | [5.00 s](https://llm-stats.com/models/gpt-4.1-mini-2025-04-14) |
| [Gemini 2.5 Flash-Lite](https://ai.google.dev/gemini-api/docs/pricing) | 0.10 / 0.40 | USD 0.0008 | [0.44 s](https://llm-stats.com/models/gemini-2.5-flash-lite) |

Price snapshots and external latency figures are comparison inputs only. Confirm availability against #780 before any trial. Recheck commercial terms, training, retention and region for the selected endpoint. Do not equate time to first token with completion. Exclude tools, storage, audio, images and retries from these text examples. Reject unpriced operations.

The offline calculator uses integer micro-USD. For a GPT fixture reserve 3,200, settle 2,000 for 3,000 input and 500 output, and release 1,200. A hash binds the estimate but cannot authorize a debit. Before enabling dispatch require a server-issued, expiring, single-use grant bound to actor, project, model, job, scope and quote. Require explicit permission at the operator threshold and for media. Atomically reserve against the existing billing ledger, set hard provider limits, deduplicate receipts and settle once. Hold ambiguous timeouts or discrepancies for reconciliation. Never charge for an unconfirmed retry. Set retail conversion only after measured overhead, taxes, refund reserve and margin review.

[Ink](https://github.com/inkle/ink) offers authored branching and a runtime under MIT. [Godot](https://docs.godotengine.org/en/stable/about/complying_with_licenses.html) offers scene and input integration with MIT and third-party notice requirements. Neither was installed or performance-tested. Retain the Node reference until an importer reproduces the three traces in the Field Guide. Do not transfer licenses to music, artwork, characters or model weights by assumption.

## Evidence and remaining work

TypeScript compiled in an isolated copy using local dependencies. Node 24 ran 463 tests with 0 failures, including the guided editor and the opt-in index. The test layout included book/ and an isolated .arcanea data directory. On 100 local runs after five warmups, appending all twelve cards took 7.62 ms median and 8.99 ms p95 without transport or model calls. Synthetic fixtures cannot establish creative quality. No paid benchmark or independent creator evaluation was run.

Start with the Field Guide and Toolkit. The course, Build Your First AI Game, should use three sessions. Write a decision and predict its reachable states. Build and exchange a file with another writer. Run a blind playtest and submit the changed rule, recorded trace and rollback copy. Require the learner to explain an unexpected choice before awarding completion. Founding Guild should use the existing membership path. Start with a private pair critique, opt-in sharing, withdrawal instructions and a second-session revision. No seat claims, pricing or new SKU.

Next verify five creators can finish twice without help. Test keyboard focus return, touch, reduced motion, interruption and recovery on the actual web route. Before sale verify licenses, checkout, signed entitlement delivery, duplicate payment replay, revocation and support. No production authorization follows from these local results.
