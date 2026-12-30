# Arcanea Method and Engineering Architecture

What Arcanea builds, the named techniques it uses, who published them, where our code enforces them, what we have measured, and what we have not measured. Every public Arcanea page that explains how the studio works takes its claims from this document.

Status: proposed 25 December 2026. Aligned with `Starlight-Intelligence/starlight-design-intelligence` `brand-packs/sis/METHOD.md` (`sdi#193`) and Frank's 25 December 2026 directive (`taste-starlight-my2aevc6`).

## 1. The six-step method

Creators generate drafts quickly. The hard part is keeping characters, world rules, tone and visual identity consistent across a full series or production. Arcanea moves consistency to the front: lock canonical facts, write checks before drafting, isolate context per role, keep humans in charge of edits and money, check with an independent model, and export portable files with provenance.

| Step                                       | What happens in Arcanea                                                                                                                                                    | Technique                                                        | Published reference                                                                              | Where our code enforces it                                                                                                      |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| 1. Bounded world schema & canon lock       | Core facts (characters, Gates, frequencies, timeline rules) live in structured schema before any generation starts.                                                        | Schema-constrained context; separation of canon vs. draft        | Anthropic, _Effective context engineering_ (2025)                                                | `.arcanea/lore/CANON_LOCKED.md`, Author Studio world graph (`apps/web/public/author-studio/core/world.js`)                      |
| 2. Acceptance contracts & continuity evals | Define what breaks a chapter or asset before running an agent. Run automated checks on unseen prose and runtime routes.                                                    | Success criteria before the run; task evals from real failures   | Anthropic, _Demystifying evals for AI agents_ (2026)                                             | Author Studio continuity checker (measured Dec 23), `apps/web/lib/gateway/__tests__/no-retiring-models.test.ts` (`#885`/`#887`) |
| 3. Role-isolated context engineering       | Writer, continuity editor, visual director and code reviewer load only the facts and tools required for their job.                                                         | Orchestrator-workers; progressive disclosure via open `SKILL.md` | Anthropic, _Building effective agents_ (2024); Agent Skills (`agentskills.io`)                   | `.agents/skills/`, `.arcanea/agents/`, `AGENTS.md` brief pointers (`#888`)                                                      |
| 4. Containment & human gates               | AI editors suggest changes and record decisions; nothing silently rewrites a manuscript. Money, publishing, auth, billing and workflows fail closed behind human approval. | Containment first; approval by risk                              | Anthropic, _How we contain Claude_ (2026); OpenAI, _A practical guide to building agents_ (2026) | Doctrine 0 (`FRANK_PATHS`), `pr-gate.mjs`, Author Studio three author rules                                                     |
| 5. Cross-provider independent review       | A different AI provider checks the exact commit SHA or draft before promotion. No self-approval.                                                                           | Evaluator separate from generator                                | Anthropic, _Harness design for long-running apps_ (2026)                                         | `C:/Users/frank/starlight/tools/pr-gate.mjs` (`maker != checker`)                                                               |
| 6. Portable artifacts & signed provenance  | Export real files the creator owns (`.md`, `.epub`, `.docx`, spoiler-safe world pages) paired with visual sidecar provenance receipts.                                     | Traces to evals; open portable formats                           | OpenAI traces-to-evals cookbook (2026); Model Context Protocol (`modelcontextprotocol.io`)       | Author Studio EPUB/Word/Markdown export, `*.vis.provenance.json` sidecars, `TASTE_FEEDBACK_LEDGER.jsonl`                        |

## 2. Technology and standards we use

Use exact relationship wording: **"we use"**, **"we follow"**, and **"built on"**. Never use "partner", "certified", or "endorsed by" without written acceptance from that vendor.

- **Web & app runtime:** Next.js App Router, React, TypeScript, `@arcanea/design-system` tokens.
- **AI transport & models:** Vercel AI SDK, OpenRouter, Google Gemini (`gemini-3.8-flash`, `gemini-3.1-pro-preview`, `gemini-3.1-flash-image` / Nano Banana 2, `gemini-3-pro-image` — verified live 2026-12-25), Anthropic Claude (BYOK-first architecture).
- **Edge, storage & analytics:** Cloudflare Pages/Workers (DNS, 301s, preview deployments, Web Analytics beacon gated by DNT/GPC in `#855`), Cloudflare R2 (media storage target).
- **Data & auth:** Supabase Postgres with Row Level Security (RLS).
- **Open standards:** Model Context Protocol (`modelcontextprotocol.io`, Linux Foundation governance), Agent Skills (`agentskills.io`).

## 3. Evidence we may quote (always with conditions)

- **Author Studio continuity checker (measured 2026-12-23):** Caught **6 of 8** hidden continuity mistakes on the first cold run with unseen text, **39 of 41** after tuning. False alarms: **1 in 119,192 words**, then **3 in ~511,000 words**. _(Internal benchmark; not yet validated by external published authors.)_
- **Model cutover verification (measured 2026-12-25):** OpenRouter `/api/v1/models` confirmed `google/gemini-3.1-flash-image` and `google/gemini-3-pro-image` carry no expiry date, while both `-preview` variants expire `2026-12-28` (`#887`).
- **Published multi-agent evidence (via `sdi#193`):** Google Research / Google DeepMind / MIT (`arXiv:2512.08296`, v3, 8 Apr 2026) measured coordinated teams scoring **80.8% higher** on a finance benchmark and **39%–70% lower** on a sequential planning benchmark across 260 setups. Use single-agent or deterministic checks when steps depend on each other.
- **Published self-grading bias (via `sdi#193`):** Anthropic (_Harness design for long-running apps_, 24 Mar 2026) found agents skew positive when grading their own work.

## 4. What we have not measured

- Conversion lift from the new front door or key-free `/begin` funnel with real external visitors.
- Real-account side-by-side comparison inside Sudowrite or Novelcrafter (requires founder accounts).
- Whether cross-provider review catches strictly more defects than same-provider review on Arcanea prose specifically.
- Commercial demand or willingness to pay for the Luminous Oil collector gallery editions (checkout rail pending Whop €1 test → Paddle SaaS).

## 5. Slogan-to-authority rewrite rules (all Arcanea pages)

| Banned pattern          | Example to delete                          | Write instead (method + mechanism)                                                          |
| ----------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------- |
| Gimmick imperative      | "Take one thing out, see what breaks."     | "Continuity checks run before export against locked character and timeline rules."          |
| Poetic memory riddle    | "Build a world that remembers."            | "Create worlds, characters and stories. Keep every decision in one versioned workspace."    |
| Vague AI hype           | "Next-gen living intelligence."            | "BYOK creative workspace using Gemini 3.8 Flash, Claude, and local Markdown/EPUB export."   |
| Invented filler lore    | "Salt Gate", "Kestrel", fake client quotes | Verified Arcanea canon (`Lumina & Nero`, Ten Gates) or clearly labeled public-domain prose. |
| Unsupported affiliation | "Official Google/Anthropic partner"        | "Uses Google Gemini models, Anthropic Claude, and the open Model Context Protocol."         |

## 6. Page structure contract

Every product and landing page follows six clear blocks (order may adapt to the page):

1. **Result** — what the creator owns afterwards, in one plain sentence.
2. **Method** — which steps from Section 1 run on this surface.
3. **Technology** — exact models, standards and export formats used.
4. **Evidence** — measured runs or cited sources with their conditions.
5. **Limits** — what the tool does not do yet, stated plainly beside the claim.
6. **Action** — one clear next step (key-free `/begin`, Author Studio, or Edition preview).
