/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions, @typescript-eslint/ban-ts-comment, @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-function-type, react-hooks/exhaustive-deps, react-hooks/set-state-in-effect, react-hooks/rules-of-hooks, react-hooks/purity, react-hooks/refs, react-hooks/static-components, react-hooks/immutability, react-hooks/preserve-manual-memoization, jsx-a11y/alt-text, @next/next/no-img-element, @next/next/no-html-link-for-pages, react/no-unescaped-entities */
import {
  generateLLMsManifest,
  buildLocalizedUrl,
} from "@starlight/multilingual";
import { routing } from "@/i18n/routing";
import { HUB_SECTIONS, type LlmsSection } from "./hubs";

export const dynamic = "force-static";

const MCP_SECTION: LlmsSection = {
  name: "MCP",
  entries: [
    {
      title: "Hosted MCP endpoint",
      path: "/api/mcp",
      description:
        "Requires an Arcanea account and returns 401 without one. Not an open endpoint.",
    },
    {
      title: "Open-source MCP server",
      path: "https://github.com/Arcanea-Labs/arcanea-ai-app/tree/main/packages/arcanea-mcp",
      description:
        "Separate @arcanea/mcp-server package, installed and run locally. This is not the hosted endpoint.",
    },
  ],
};

const MACHINE_SECTION: LlmsSection = {
  name: "Machine-readable surfaces",
  entries: [
    {
      title: "llms.txt",
      path: "/llms.txt",
      description: "This file: the curated entry map for agents",
    },
    {
      title: "llms-full.txt",
      path: "/llms-full.txt",
      description: "Long-form reference, including MCP tool schemas",
    },
    {
      title: "agents.md",
      path: "/agents.md",
      description: "Agent-facing orientation",
    },
    {
      title: "agent.json",
      path: "/.well-known/agent.json",
      description: "Agent discovery card",
    },
    {
      title: "ai-catalog.json",
      path: "/.well-known/ai-catalog.json",
      description: "Catalogue of machine-readable resources",
    },
    {
      title: "MCP server card",
      path: "/.well-known/mcp/server-card.json",
      description: "Server card for the hosted MCP endpoint",
    },
    {
      title: "Sitemap",
      path: "/sitemap.xml",
      description: "Complete inventory of published public URLs",
    },
  ],
};

const LEGAL_SECTION: LlmsSection = {
  name: "Legal",
  entries: [
    {
      title: "Privacy",
      path: "/privacy",
      description: "Privacy policy",
    },
    {
      title: "Terms",
      path: "/terms",
      description: "Terms of service",
    },
  ],
};

const ABOUT_THIS_FILE = [
  "## About this file",
  "",
  "- llms.txt is a documentation convention for agent-assisted retrieval. It is not a Google ranking signal and does not change crawling or indexing.",
  "- This file maps the main hubs and entry-point families only. /sitemap.xml is the full published-URL inventory, and routes written as /{pattern} are child-page templates, not literal URLs.",
  "",
].join("\n");

/**
 * /llms.txt — entry map for AI agents (default English version).
 * https://llmstxt.org/
 * Curated live public doors only. Do not invent counts. Full URL inventory is /sitemap.xml.
 */
export function GET() {
  const locale = routing.defaultLocale;
  const base = buildLocalizedUrl(routing, "/", locale).replace(/\/$/, "");
  const section = (s: LlmsSection) => ({
    name: s.name,
    entries: s.entries.map((e) => ({
      title: e.title,
      url: e.path.startsWith("http")
        ? e.path
        : e.path === "/"
          ? `${base}/`
          : `${base}${e.path}`,
      description: e.description,
    })),
  });

  const manifest = generateLLMsManifest({
    siteName: "Arcanea",
    description:
      "A creative multiverse — chat with AI, build fantasy worlds, share what you make, and turn imagination into products.",
    locale,
    sections: [
      ...HUB_SECTIONS.map(section),
      section(MCP_SECTION),
      section(MACHINE_SECTION),
      section(LEGAL_SECTION),
    ],
  });

  return new Response(`${manifest}\n${ABOUT_THIS_FILE}`, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
