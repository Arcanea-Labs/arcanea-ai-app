import { buildLocalizedUrl } from "@starlight/multilingual";
import { routing } from "@/i18n/routing";
import { renderArcaneaLlmsTxt } from "@/lib/agent-companion/llms-manifest";

export const dynamic = "force-static";

/**
 * /llms.txt — machine-readable discovery manifest for AI agents (default English).
 * https://llmstxt.org/
 * Curated live public doors and locked canon only. Zero invented counts.
 * Full URL inventory lives at /sitemap.xml.
 */
export function GET() {
  const origin = buildLocalizedUrl(routing, "/", routing.defaultLocale).replace(
    /\/$/,
    "",
  );
  const manifest = renderArcaneaLlmsTxt(origin);
  return new Response(manifest, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}
