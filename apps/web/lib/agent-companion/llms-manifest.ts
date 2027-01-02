export interface LlmsEntry {
  readonly title: string;
  readonly path: string;
  readonly description: string;
}

export interface LlmsSection {
  readonly heading: string;
  readonly intro?: string;
  readonly entries: readonly LlmsEntry[];
}

export const ARCANEA_CANONICAL_ORIGIN = "https://www.arcanea.ai";

export const ARCANEA_TEN_GATES = [
  {
    number: 1,
    gate: "Foundation",
    guardian: "Lyssandria",
    godbeast: "Kaelith",
    domain: "Earth, survival",
  },
  {
    number: 2,
    gate: "Flow",
    guardian: "Leyla",
    godbeast: "Veloura",
    domain: "Creativity, emotion",
  },
  {
    number: 3,
    gate: "Fire",
    guardian: "Draconia",
    godbeast: "Draconis",
    domain: "Power, will",
  },
  {
    number: 4,
    gate: "Heart",
    guardian: "Maylinn",
    godbeast: "Laeylinn",
    domain: "Love, healing",
  },
  {
    number: 5,
    gate: "Voice",
    guardian: "Alera",
    godbeast: "Otome",
    domain: "Truth, expression",
  },
  {
    number: 6,
    gate: "Sight",
    guardian: "Lyria",
    godbeast: "Yumiko",
    domain: "Intuition, vision",
  },
  {
    number: 7,
    gate: "Crown",
    guardian: "Aiyami",
    godbeast: "Sol",
    domain: "Enlightenment",
  },
  {
    number: 8,
    gate: "Starweave",
    guardian: "Elara",
    godbeast: "Vaelith",
    domain: "Perspective, transformation",
  },
  {
    number: 9,
    gate: "Unity",
    guardian: "Ino",
    godbeast: "Kyuro",
    domain: "Partnership",
  },
  {
    number: 10,
    gate: "Source",
    guardian: "Shinkami",
    godbeast: "Source",
    domain: "Meta-consciousness",
  },
] as const;

export const ARCANEA_ACADEMY_HOUSES = [
  "House Lumina (Light and creation)",
  "House Nero (Void and potential)",
  "House Pyros (Fire and transformation)",
  "House Aqualis (Water and flow)",
  "House Terra (Earth and foundation)",
  "House Ventus (Wind and freedom)",
  "House Synthesis (Integration of all)",
] as const;

export const ARCANEA_MAGIC_RANKS = [
  "Apprentice (0-2 Gates open)",
  "Mage (3-4 Gates open)",
  "Master (5-6 Gates open)",
  "Archmage (7-8 Gates open)",
  "Luminor (9-10 Gates open — rank, not an entity type)",
] as const;

export const ARCANEA_LLMS_SECTIONS: readonly LlmsSection[] = [
  {
    heading: "Creator Companion and Agent Surfaces",
    intro:
      "Public companion preview runs in deterministic sample mode with zero autonomous external spend or side effects.",
    entries: [
      {
        title: "Creator Companion",
        path: "/companion",
        description:
          "AG-UI 1.0 deterministic sample run workbench, atomic single-use human approval binding preview, trajectory feedback drawer, and MCP quick-connect snippets for Claude Code, Codex, OpenCode, Hermes, Cursor, Grok, and Antigravity.",
      },
      {
        title: "AG-UI 1.0 Stream Endpoint",
        path: "/api/agent/agui",
        description:
          "POST Server-Sent Events stream implementing AG-UI 1.0 lifecycle and custom Starlight events. Fail-closed: defaults to deterministic sample fixtures unless both server provider credentials and a spending guard hook are enabled.",
      },
      {
        title: "Learning Feedback Endpoint",
        path: "/api/agent/learning-feedback",
        description:
          "POST validator for creator workflow and style corrections. Rejects credential-like strings and honestly returns persisted: false until Supabase storage is enabled.",
      },
      {
        title: "Agents Hub",
        path: "/agents",
        description:
          "HTML product hub for Arcanea agent workflows; machine-readable orientation is /agents.md.",
      },
      {
        title: "Living Constellation",
        path: "/constellation",
        description:
          "Public-safe agent blueprints, guardian dossiers, and visual campaign contracts.",
      },
    ],
  },
  {
    heading: "MCP and Machine Discovery",
    intro:
      "Verified MCP protocol versions by remote: hosted /api/mcp supports 2025-11-25, 2025-06-18, and 2025-03-26; public reader arcanea-reader.frankxai.workers.dev/mcp negotiates 2025-06-18.",
    entries: [
      {
        title: "MCP Server Card",
        path: "/.well-known/mcp/server-card.json",
        description:
          "SEP-2127 server card declaring live Streamable HTTP endpoints, per-remote verified protocol versions, and authentication requirements.",
      },
      {
        title: "Hosted MCP Endpoint",
        path: "/api/mcp",
        description:
          "Streamable HTTP World Context Gateway (POST only). Requires an Arcanea account Bearer token and returns 401 without one; exposes arcanea_get_world_context.",
      },
      {
        title: "MCP Connect Guide and Public Reader",
        path: "/mcp",
        description:
          "Client setup guide for the public read-only Arcanea Reader at https://arcanea-reader.frankxai.workers.dev/mcp (no sign-in required; tools: arcanea_rubric, arcanea_canon_lint, arcanea_score, arcanea_doctor).",
      },
      {
        title: "OAuth Protected Resource Metadata",
        path: "/.well-known/oauth-protected-resource/api/mcp",
        description:
          "RFC 9728 metadata returned in WWW-Authenticate challenges for /api/mcp.",
      },
      {
        title: "Agent Discovery Manifest",
        path: "/.well-known/agent.json",
        description:
          "Public routes, discovery links, and human-only execution boundaries.",
      },
      {
        title: "AI Catalog",
        path: "/.well-known/ai-catalog.json",
        description: "Catalog index of Arcanea machine-readable surfaces.",
      },
      {
        title: "Full LLMs Document",
        path: "/llms-full.txt",
        description: "Expanded plain-text reference document.",
      },
      {
        title: "Sitemap",
        path: "/sitemap.xml",
        description: "Full public URL inventory excluding login-gated routes.",
      },
    ],
  },
  {
    heading: "Studio and Worldbuilding",
    entries: [
      {
        title: "Home",
        path: "/",
        description:
          "Create worlds, characters, and stories with AI while preserving continuity across sessions.",
      },
      {
        title: "Worlds",
        path: "/worlds",
        description:
          "Build persistent fictional worlds with characters, places, factions, and exportable Markdown and JSON.",
      },
      {
        title: "Studio",
        path: "/studio",
        description:
          "Authenticated creator workspace for authoring, image, audio, video, and vault management (requires sign-in).",
      },
      {
        title: "Author Studio",
        path: "/author-studio",
        description:
          "Browser-based manuscript and world continuity authoring workspace.",
      },
      {
        title: "Chat",
        path: "/chat",
        description:
          "Interactive creative workspace with bring-your-own-key support.",
      },
      {
        title: "Imagine",
        path: "/imagine",
        description: "Visual generation studio for worlds and characters.",
      },
      {
        title: "Showcase",
        path: "/showcase",
        description: "Connected-world demonstrations built from a single prompt.",
      },
      {
        title: "Gallery",
        path: "/gallery",
        description: "Curated visual archive of inspectable Arcanea worlds.",
      },
    ],
  },
  {
    heading: "Academy, Library, and Canon Lore",
    entries: [
      {
        title: "Academy",
        path: "/academy",
        description:
          "Structured creative progression across the Ten Gates and Seven Academy Houses.",
      },
      {
        title: "Academy Courses",
        path: "/academy/courses",
        description: "Curriculum tracks for worldbuilders and creative builders.",
      },
      {
        title: "Gate Quiz",
        path: "/academy/gate-quiz",
        description: "Interactive placement across Arcanea's Ten Gates.",
      },
      {
        title: "Library",
        path: "/library",
        description:
          "Open philosophy, laws, and craft texts for creators and worldbuilders.",
      },
      {
        title: "Books",
        path: "/books",
        description: "Chronicles and living books rooted in the Arcanea canon.",
      },
      {
        title: "Story",
        path: "/story",
        description:
          "Origin of the Arcanea universe: Lumina (First Light) and Nero (Primordial Darkness).",
      },
      {
        title: "Lore Hub",
        path: "/lore",
        description:
          "Canonical overview of the Primordial Duality, Five Elements, Ten Gates, Guardians, Godbeasts, and Seven Wisdoms.",
      },
      {
        title: "Ten Gates Reference",
        path: "/lore/gates",
        description: "Foundation through Source progression and domains.",
      },
      {
        title: "Guardians Reference",
        path: "/lore/guardians",
        description:
          "The Ten Arcanean Gods acting in their role as Gate-keepers.",
      },
      {
        title: "Godbeasts Reference",
        path: "/lore/godbeasts",
        description:
          "The ten bonded companions paired with the Arcanean Gods.",
      },
    ],
  },
  {
    heading: "Governance, Pricing, and Developers",
    entries: [
      {
        title: "Imagination Charter",
        path: "/imagination-charter",
        description:
          "Commitments for human authorship, provenance, and participatory worldbuilding.",
      },
      {
        title: "Pricing",
        path: "/pricing",
        description:
          "Spark free BYOK tier, credit pack rates, and honest status for planned hosted plans (subscription checkout closed until release gate passes).",
      },
      {
        title: "Developers",
        path: "/developers",
        description:
          "Platform documentation, repositories, and architecture references.",
      },
      {
        title: "Open-Source MCP Package",
        path: "https://github.com/Arcanea-Labs/arcanea-ai-app/tree/main/packages/arcanea-mcp",
        description:
          "Source for @arcanea/mcp-server in the public repository; separate from the hosted /api/mcp gateway.",
      },
      {
        title: "About",
        path: "/about",
        description: "Mission and background of Arcanea.",
      },
      {
        title: "Privacy",
        path: "/privacy",
        description: "Privacy policy.",
      },
      {
        title: "Terms",
        path: "/terms",
        description: "Terms of service.",
      },
    ],
  },
];

function resolveEntryUrl(origin: string, path: string): string {
  if (/^https?:\/\//.test(path)) {
    return path;
  }
  const cleanOrigin = origin.replace(/\/$/, "");
  return path === "/" ? `${cleanOrigin}/` : `${cleanOrigin}${path}`;
}

export function renderArcaneaLlmsTxt(
  origin: string = ARCANEA_CANONICAL_ORIGIN,
): string {
  const cleanOrigin = origin.replace(/\/$/, "");
  const lines: string[] = [
    "# Arcanea",
    "",
    "> Create worlds, characters, and stories with AI while keeping canon and visual continuity across sessions.",
    "",
    `Canonical: ${cleanOrigin}`,
    `Server Card: ${cleanOrigin}/.well-known/mcp/server-card.json`,
    `Creator Companion: ${cleanOrigin}/companion`,
    "Open-source repository: https://github.com/Arcanea-Labs/arcanea-ai-app",
    "",
    "## Canon Overview (Locked Truths)",
    "",
    "- Primordial Duality: Lumina (The First Light — Form-Giver, Creator, Order) and Nero (The Primordial Darkness — Fertile Unknown, Potential, Mystery). Nero is not evil; Shadow is corrupted Void.",
    "- Five Elements: Fire (energy, transformation), Water (flow, healing, memory), Earth (stability, growth), Wind (freedom, speed, change), and Void/Spirit (Void is Nero's aspect of potential; Spirit is Lumina's aspect of transcendence).",
    "- Antagonist: Malachar (formerly Malachar Lumenbright, First Eldrian Luminor), sealed in the Shadowfen after attempting forced fusion with the Source Gate.",
    "- Seven Wisdoms (virtues/aspects, not entities): Sophron (Form), Kardia (Flow), Valora (Transformation), Eudaira (Freedom), Orakis (Mystery), Poiesis (Consciousness), and Enduran (Unity).",
    `- Seven Academy Houses: ${ARCANEA_ACADEMY_HOUSES.join("; ")}.`,
    `- Magic Ranks: ${ARCANEA_MAGIC_RANKS.join("; ")}.`,
    "",
    "### The Ten Gates, Arcanean Gods (Guardians), and Bonded Godbeasts",
    "",
    ...ARCANEA_TEN_GATES.map(
      (g) =>
        `${g.number}. ${g.gate} — ${g.guardian} (Godbeast: ${g.godbeast}) — ${g.domain}`,
    ),
    "",
  ];

  for (const section of ARCANEA_LLMS_SECTIONS) {
    lines.push(`## ${section.heading}`);
    lines.push("");
    if (section.intro) {
      lines.push(section.intro);
      lines.push("");
    }
    for (const entry of section.entries) {
      const url = resolveEntryUrl(cleanOrigin, entry.path);
      lines.push(`- [${entry.title}](${url}): ${entry.description}`);
    }
    lines.push("");
  }

  lines.push("## Honest Limits and Execution Boundaries");
  lines.push("");
  lines.push(
    "- Hosted Creator and Studio subscription checkout is closed until release gates pass; Spark starts free with bring-your-own-key access.",
  );
  lines.push(
    "- The hosted MCP gateway at /api/mcp requires an Arcanea account Bearer token (returns 401 without one). The public read-only reader at https://arcanea-reader.frankxai.workers.dev/mcp requires no sign-in.",
  );
  lines.push(
    "- The Creator Companion at /companion and /api/agent/agui run in deterministic sample preview mode unless server-side provider credentials and a spending guard hook are both configured.",
  );
  lines.push(
    "- /api/agent/learning-feedback validates and redacts corrections without persisting them (persisted: false) until Supabase storage is explicitly enabled.",
  );
  lines.push(
    "- Payments, publishing, credential changes, external sends, and destructive operations never run autonomously; every consequential action requires explicit human approval bound to the exact arguments hash.",
  );
  lines.push("");

  return `${lines.join("\n")}`;
}
