export type McpEndpointMode = "public-reader" | "hosted-gateway";

export type HarnessId =
  | "claude-code"
  | "codex"
  | "opencode"
  | "hermes"
  | "cursor"
  | "grok"
  | "antigravity";

export interface HarnessSnippet {
  readonly id: HarnessId;
  readonly label: string;
  readonly configPath: string;
  readonly command: string;
  readonly note: string;
}

export interface CompanionFaqItem {
  readonly question: string;
  readonly answer: string;
}

export const SUPPORTED_MCP_PROTOCOL_VERSIONS = [
  "2025-11-25",
  "2025-06-18",
  "2025-03-26",
] as const;

export const MCP_ENDPOINTS = {
  "public-reader": {
    label: "Public canon reader (no sign-in)",
    url: "https://arcanea-reader.frankxai.workers.dev/mcp",
    supportedProtocolVersions: ["2025-06-18"] as readonly string[],
    authNotice:
      "No sign-in required. Negotiates MCP 2025-06-18 for read-only access to arcanea_rubric, arcanea_canon_lint, arcanea_score, and arcanea_doctor. Nothing is published, edited, or charged.",
    authority: "Read-only public endpoint",
  },
  "hosted-gateway": {
    label: "Hosted world gateway (account required)",
    url: "https://www.arcanea.ai/api/mcp",
    supportedProtocolVersions: [
      "2025-11-25",
      "2025-06-18",
      "2025-03-26",
    ] as readonly string[],
    authNotice:
      "Requires an Arcanea account Bearer token and returns HTTP 401 without one. Supports MCP 2025-11-25, 2025-06-18, and 2025-03-26 for arcanea_get_world_context owner reads; replace YOUR_ARCANEA_TOKEN with your session token.",
    authority: "Account-authenticated read-only gateway",
  },
} as const;

export function getHarnessSnippets(
  mode: McpEndpointMode,
): readonly HarnessSnippet[] {
  const endpoint = MCP_ENDPOINTS[mode].url;
  const needsAuth = mode === "hosted-gateway";
  const serverName = needsAuth ? "arcanea-world" : "arcanea-reader";

  return [
    {
      id: "claude-code",
      label: "Claude Code",
      configPath: "Terminal in your project",
      command: needsAuth
        ? `claude mcp add --transport http --header "Authorization: Bearer YOUR_ARCANEA_TOKEN" ${serverName} ${endpoint}`
        : `claude mcp add --transport http ${serverName} ${endpoint}`,
      note: "Uses Streamable HTTP transport. Verify with `claude mcp list`.",
    },
    {
      id: "codex",
      label: "Codex",
      configPath: "Terminal or .codex/config.toml",
      command: needsAuth
        ? `[mcp_servers.${serverName}]\nurl = "${endpoint}"\nhttp_headers = { Authorization = "Bearer YOUR_ARCANEA_TOKEN" }`
        : `codex mcp add ${serverName} --url ${endpoint}`,
      note: "Project config loads inside trusted repositories; inspect with `codex mcp list`.",
    },
    {
      id: "opencode",
      label: "OpenCode",
      configPath: "Terminal or opencode.json",
      command: needsAuth
        ? JSON.stringify(
            {
              mcp: {
                [serverName]: {
                  type: "remote",
                  url: endpoint,
                  headers: { Authorization: "Bearer YOUR_ARCANEA_TOKEN" },
                },
              },
            },
            null,
            2,
          )
        : `opencode mcp add ${serverName} --url ${endpoint}`,
      note: "Connects over remote Streamable HTTP without installing a local package.",
    },
    {
      id: "hermes",
      label: "Hermes",
      configPath: "~/.hermes/config.yaml",
      command: needsAuth
        ? `mcp_servers:\n  ${serverName}:\n    url: "${endpoint}"\n    headers:\n      Authorization: "Bearer YOUR_ARCANEA_TOKEN"`
        : `mcp_servers:\n  ${serverName}:\n    url: "${endpoint}"`,
      note: "Add under the top-level `mcp_servers:` key in Hermes config.",
    },
    {
      id: "cursor",
      label: "Cursor",
      configPath: ".cursor/mcp.json",
      command: JSON.stringify(
        {
          mcpServers: {
            [serverName]: needsAuth
              ? {
                  url: endpoint,
                  headers: { Authorization: "Bearer YOUR_ARCANEA_TOKEN" },
                }
              : { url: endpoint },
          },
        },
        null,
        2,
      ),
      note: "Merge into `mcpServers` without replacing existing servers, then reload Cursor.",
    },
    {
      id: "grok",
      label: "Grok",
      configPath: "xAI Responses API tools array",
      command: JSON.stringify(
        {
          type: "mcp",
          server_url: endpoint,
          server_label: serverName,
          ...(needsAuth
            ? { authorization: "Bearer YOUR_ARCANEA_TOKEN" }
            : {}),
        },
        null,
        2,
      ),
      note: "Pass inside the xAI remote MCP `tools` array.",
    },
    {
      id: "antigravity",
      label: "Antigravity",
      configPath: "CLI or ~/.gemini/config/mcp_config.json",
      command: needsAuth
        ? JSON.stringify(
            {
              mcpServers: {
                [serverName]: {
                  serverUrl: endpoint,
                  headers: { Authorization: "Bearer YOUR_ARCANEA_TOKEN" },
                },
              },
            },
            null,
            2,
          )
        : `agy mcp add --type http ${serverName} ${endpoint}`,
      note: "Supports direct CLI registration or `serverUrl` in `~/.gemini/config/mcp_config.json`.",
    },
  ];
}

export const COMPANION_FAQ_ITEMS: readonly CompanionFaqItem[] = [
  {
    question: "Which coding harnesses can connect to Arcanea over MCP?",
    answer:
      "Claude Code, Codex, OpenCode, Hermes, Cursor, Grok, and Antigravity can connect over Streamable HTTP. The hosted world context endpoint at /api/mcp supports MCP 2025-11-25, 2025-06-18, and 2025-03-26 with an Arcanea account Bearer token; the public canon reader negotiates MCP 2025-06-18 with no sign-in.",
  },
  {
    question: "Is the Creator Companion run on this page live or a sample?",
    answer:
      "It runs in deterministic sample preview mode by default. Live model execution stays off on /api/agent/agui unless both server-side provider credentials and a server-side spending guard hook are explicitly enabled. Sample receipts use sample_ identifiers and incur zero model spend.",
  },
  {
    question: "What can a connected agent do without human approval?",
    answer:
      "Read-only canon and world context lookups can run without a gate. External sends, destructive actions, credential changes, publishing, and money actions fail closed and require an explicit, atomic single-use human approval bound to runId, toolCallId, actionIndex, toolName, argsHash, envelopeHash, and the authenticated account.",
  },
  {
    question: "Are workflow and style corrections saved to a database today?",
    answer:
      "No. The /api/agent/learning-feedback endpoint validates input bounds, rejects credential-like strings before echoing anything back, and honestly returns persisted: false until Supabase learning storage is enabled.",
  },
] as const;

export function buildCompanionJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "@id": "https://www.arcanea.ai/companion#software",
        name: "Arcanea Creator Companion",
        applicationCategory: "CreativeWork",
        operatingSystem: "Web",
        url: "https://www.arcanea.ai/companion",
        description:
          "Canon-grounded AG-UI 1.0 creator companion workbench with deterministic sample runs, atomic single-use human approval previews, learning feedback validation, and MCP quick-connect setup.",
        dateModified: "2027-01-02",
        publisher: {
          "@type": "Organization",
          name: "Arcanea",
          url: "https://www.arcanea.ai",
        },
        featureList: [
          "Deterministic AG-UI 1.0 Server-Sent Events run viewer",
          "Atomic single-use human-in-the-loop approval binding preview",
          "Secret-redacting trajectory feedback validator",
          "Streamable HTTP MCP quick-connect snippets for seven coding harnesses",
        ],
        softwareHelp: {
          "@type": "CreativeWork",
          url: "https://www.arcanea.ai/mcp",
        },
      },
      {
        "@type": "FAQPage",
        "@id": "https://www.arcanea.ai/companion#faq",
        mainEntity: COMPANION_FAQ_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };
}
