import type { Metadata } from "next";
import { CreatorCompanionWorkbench } from "@/components/companion/creator-companion-workbench";
import { buildCompanionJsonLd } from "@/lib/agent-companion/companion-data";

export const metadata: Metadata = {
  title: "Creator Companion — AG-UI 1.0 workbench and MCP quick connect",
  description:
    "Run a deterministic canon-checked AG-UI 1.0 preview, inspect atomic single-use human approval bindings, validate feedback, and connect seven MCP coding harnesses.",
  alternates: {
    canonical: "/companion",
  },
  openGraph: {
    title: "Arcanea Creator Companion — AG-UI 1.0 workbench and MCP quick connect",
    description:
      "Deterministic AG-UI 1.0 sample runs, atomic single-use HITL approval binding preview, and MCP setup for Claude Code, Codex, OpenCode, Hermes, Cursor, Grok, and Antigravity.",
    url: "/companion",
    type: "website",
  },
};

export default function CompanionPage() {
  const jsonLd = buildCompanionJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <CreatorCompanionWorkbench />
    </>
  );
}
