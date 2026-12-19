import type { SiteConfig } from './index'

/**
 * Site config for agent-ready. Fields marked _generated are seeds from
 * properties.graph.json and the live page. A human owns the summary and the
 * contact; a guessed inbox here becomes a false disclosure on every manifest.
 */
const config: SiteConfig = {
  "id": "arcanea",
  "name": "Arcanea",
  "canonical": "https://www.arcanea.ai",
  "summary": "A creative multiverse: chat with AI, build fantasy worlds, share what you make, and turn imagination into products. Free to start.",
  "summarySource": "measured:meta-description",
  "audience": "creators, superfans, visual builders, media operators, and co-creation retreat participants",
  "status": "live",
  "contact": null,
  "contactSource": "unpublished",
  "offers": [
    {
      "id": "arcanea-mcp",
      "name": "Arcanea MCP",
      "state": "gated",
      "priceBand": "unpriced",
      "url": "/#waitlist",
      "note": null
    },
    {
      "id": "arcanea-subscription",
      "name": "Arcanea app subscription",
      "state": "waitlist",
      "priceBand": "unpriced",
      "url": "/#waitlist",
      "note": null
    }
  ],
  "pages": [],
  "surfaces": {},
  "_generated": {
    "at": "2026-12-09",
    "from": "properties.graph.json + logs/readiness/latest.json",
    "tier": "tier-1",
    "brand": "Arcanea",
    "repo": "repos/arcanea-ai-app",
    "readinessPct": 77,
    "readinessGrade": "B",
    "note": "summary, audience and contact are seeds. Replace contact with a real inbox before deploying; a config with an unmonitored address is a disclosure that fails."
  }
}

export default config
