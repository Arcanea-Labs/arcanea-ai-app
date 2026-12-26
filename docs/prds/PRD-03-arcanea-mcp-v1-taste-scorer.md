# PRD-03: `arcanea-mcp` v1.0 Public Launch (Gemini TASTE Scorer & Direct Multi-Provider Adapters)

- **Milestone:** Q1-2027 · M4 (`#6`)
- **Owner Role:** Developer Platform PM + MCP Architect
- **Status:** Draft spec (tracked in `#517`, `#882`, `#661`, `#278`).

## 1. User Job

As a developer or creator using Claude Code, Claude Desktop, Codex, or Cursor, I want **one** working `npx` command (and HTTPS Streamable HTTP endpoint) that gives my agent automated **output quality/taste scoring**, canon consistency checks, and direct-key image/media generation — without unpublished private deps or a single-vendor aggregator outage.

## 2. Verified Current State (2026-12-24)

- **Fragmentation across 4 surfaces:** `packages/arcanea-mcp` (`@arcanea/mcp-server` v1.0.0), standalone `arcanea-mcp` repo (v2.0.0, 21 tools, **absent from public npm**), Cloudflare Worker reader (`arcanea-reader.frankxai.workers.dev/mcp`), and `apps/web/app/api/mcp/route.ts` (uses **`createInMemoryPreviewAuthority()`** — non-persistent!).
- **Supplier SPOF:** Standalone `arcanea-mcp` routes media through a single `MUAPI_KEY`. Meanwhile MUAPI (100+ models) and fal.ai (600+ models) already offer free official MCP servers — **model count is zero moat**.
- **True differentiator (`TRUTH.md` §3b):** The **Gemini TASTE scorer** — automated visual & narrative quality judgment that no surveyed competitor MCP ships.

## 3. Scope

1. **Pick one canonical npm package** (`#517`), remove private `@starlight-intelligence/*` dependency requirements, verify clean-machine `npx` install with exit code `0`.
2. **Lead with Gemini TASTE scorer** in README, MCP Registry `server.json`, and tool descriptions (`arcanea_score`, `arcanea_canon_lint`, `arcanea_rubric`).
3. **Remove `MUAPI_KEY` single point of failure (`#882`):** define clean `ProviderAdapter` interface supporting direct `GEMINI_API_KEY` + opt-in secondary adapters (Vercel AI Gateway / Anthropic / OpenAI / fal); demote MUAPI to optional plugin.
4. **Streamable HTTP + OAuth 2.1 / RFC 9728:** replace `createInMemoryPreviewAuthority()` in `apps/web/app/api/mcp/route.ts` with persistent Supabase-backed OAuth/entitlement verification before launching hosted writes.
5. **Licensing clarity (`#661`):** explicitly separate MIT wrapper/tooling code from non-MIT Arcanea canon/lore pack (`CANON_LOCKED.md` snapshot SHA-256 drift gate per `#278`).

## 4. Non-Goals

- Storing customer API keys on Arcanea servers.
- Competing on raw model count ("226 models").
- Maintaining four competing MCP endpoints after v1.0 ships.

## 5. Technical Contract & Failure Behavior

- Authenticated `/api/mcp` rejects missing, expired, or wrong-`aud` tokens with `401` + valid RFC 9728 `WWW-Authenticate` header (no `Access-Control-Allow-Origin: *` on authenticated routes).
- Zero credentials logged in telemetry or audit receipts.
- Provider failover only triggers across **user-authorized** adapters — never silently spend on an unconfigured provider.
- Without `GEMINI_API_KEY`, TASTE scorer degrades explicitly to deterministic `canon-lint` (`ship: not granted`).

## 6. Acceptance Criteria (Stranger-Verifiable)

- [ ] Clean container with zero local repos or `.npmrc` tokens runs `npx <canonical-pkg> doctor` successfully.
- [ ] Official MCP Registry lists `server.json` matching the published npm version.
- [ ] Image/taste workflow executes with **zero `MUAPI_KEY` set** using direct `GEMINI_API_KEY`.
- [ ] Authenticated `/api/mcp` write persists across cold-start serverless invocations.
- [ ] `LICENSE` cleanly distinguishes MIT code vs. canon assets.

## 7. Telemetry & Kill Criteria

- **North Star:** Weekly Active npm Installs + Non-Refusal `/api/mcp` Tool Calls (zero prompt payloads logged).
- **Kill Criterion:** If entitlement checks break local BYOK flows, ship the free MIT reader + BYOK direct adapters immediately and decouple paid hosted writes.

## 8. Human Gates

- Frank approves npm publish credentials, canonical package/repo name (`#517`), and open-core canon license split (`#661`).
