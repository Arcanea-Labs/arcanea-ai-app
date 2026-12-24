# Linear Goals Sync Pack (2026-12-24)

> **Honest limitation:** Neither `LINEAR_API_KEY` nor a Linear MCP server is mounted in this Antigravity session, and estate policy keeps Linear as archive unless Frank asks. **Zero Linear issue IDs were invented.**
>
> Live authoritative tracking sits in **GitHub Milestones `#3`–`#6`** on `Arcanea-Labs/arcanea-ai-app`, mirroring [`linear-goals-sync-2026-12-24.json`](./linear-goals-sync-2026-12-24.json).

## Milestone Mapping (Ready for 1-Script Linear Import)

| GitHub Milestone                                             | Target Date | Outcome Goal                                                                                         | Key Tracked Items                                                                                                |
| ------------------------------------------------------------ | ----------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| **M1 (`#3`)** — 3-Second Front Door & Key-Free Magic         | 2027-01-31  | One logo, plain headline, 7 chapters, SSR SEO, key-free `/begin`, zero expired/broken claims         | `#872` (merged), `#855` (merged), `#873`, `#780`, `#871`, `#868`, `#858`, `#881`, `#883`, `#223`, `#514`, `#641` |
| **M2 (`#4`)** — First Dollar Checkout & Editions             | 2027-02-15  | Unblock checkout post-Polar denial (Whop + Paddle + Stripe; NO Lemon Squeezy) & ship Edition #1      | `#859` (hold), `#856` (legal gate), `#860`, `#864`, `#754`, `#758`, `#720`, `#722`                               |
| **M3 (`#5`)** — Author Studio + Living World Graph           | 2027-02-28  | Pair live `/author-studio` (`#876`/`#878`/`#880`) with Postgres World Graph & continuity reports     | `#724` (P0 Frank), `#702`, `#642`, `#777`, `#802`                                                                |
| **M4 (`#6`)** — Arcanea MCP v1 (TASTE Scorer) & Domain Focus | 2027-03-31  | Publish 1 canonical MCP package (direct Gemini TASTE scorer, no MUAPI SPOF) & redirect portal sprawl | `#882`, `#671`, `#697`, `#699`, `#759` (parked)                                                                  |

## Import Steps (When Frank Wants Linear Synced)

1. Mount `LINEAR_API_KEY` or Linear MCP in an authenticated session.
2. Read `docs/ops/linear-goals-sync-2026-12-24.json`.
3. Upsert each cycle as a Linear Project / Cycle keyed by `githubMilestone` and link each GitHub URL as an attachment (preventing duplicate tickets).
