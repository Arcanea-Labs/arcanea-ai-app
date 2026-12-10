import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { getOAuthRecoveryPath } from "@/lib/auth/redirect";
import { wantsMarkdown } from "@/lib/agent-ready";

export async function proxy(request: NextRequest) {
  // Redirect non-www to www (permanent 308) so all client-side fetches
  // (including streamed POST requests to /api/ai/chat) go directly to
  // the canonical origin without an extra 307 hop.
  if (request.headers.get("host") === "arcanea.ai") {
    const url = request.nextUrl.clone();
    url.host = "www.arcanea.ai";
    return NextResponse.redirect(url, 308);
  }

  // The MCP endpoint authenticates every request itself with an
  // Authorization: Bearer token (lib/mcp/world-context-auth.ts) and answers
  // 401 with WWW-Authenticate + resource_metadata. MCP clients carry no
  // browser cookie, so skip the cookie gate for this exact path only; nested
  // paths and look-alikes (/api/mcp/x, /api/mcpx) still hit updateSession.
  if (request.nextUrl.pathname === "/api/mcp") {
    return NextResponse.next({ request: { headers: request.headers } });
  }

  // Recover Supabase's Site URL fallback before rendering or loading analytics.
  const recovery =
    request.method === "GET" ? getOAuthRecoveryPath(request.nextUrl) : null;
  if (recovery) {
    const response = NextResponse.redirect(new URL(recovery, request.url), 303);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  // This exact compatibility route admits its own customer provider credential;
  // cookie auth here would block external SDK clients before that check runs.
  if (
    request.nextUrl.pathname === "/api/v1/chat/completions" &&
    (request.method === "GET" || request.method === "POST")
  ) {
    return NextResponse.next({ request: { headers: request.headers } });
  }

  // Public submissions and the stateless shop checkout lookup are exact POSTs.
  // Other methods, nested paths, and world generation/save APIs still require auth.
  // The Polar webhook authenticates itself with a signature, not a session.
  if (
    (request.nextUrl.pathname === "/api/waitlist" ||
      request.nextUrl.pathname === "/api/subscribe" ||
      request.nextUrl.pathname === "/api/feedback" ||
      request.nextUrl.pathname === "/api/shop/checkout" ||
      request.nextUrl.pathname === "/api/webhook/polar") &&
    request.method === "POST"
  ) {
    return NextResponse.next({ request: { headers: request.headers } });
  }

  const response = await updateSession(request, {
    protectedPrefixes: [
      "/profile",
      "/onboarding",
      "/dashboard",
      "/settings",
      "/studio",
    ],
    protectedApiPrefixes: [
      "/api/conversations/",
      "/api/creations/",
      "/api/council/",
      "/api/collections/",
      "/api/likes",
      "/api/follows",
      "/api/comments",
      "/api/bonds/",
      "/api/feedback",
      "/api/notifications/",
      "/api/gates/",
      "/api/analytics/",
      "/api/storage/",
      "/api/upload",
      "/api/forge/",
      "/api/create",
      "/api/command/",
      "/api/projects/",
      "/api/profile/",
      "/api/activity/",
      "/api/imagine",
    ],
    publicApiPrefixes: [
      "/api/lore/sovereign-depths",
      "/api/lore/weight-of-wonders",
      "/api/health",
      "/api/stripe/webhook",
      "/api/search/",
      "/api/trending",
      "/api/leaderboard",
      "/api/gallery",
      "/api/community/stats",
      "/api/guardians/",
      "/api/profiles/",
      "/api/registry/search",
      "/api/v1/",
      // Core creation APIs remain public where their own provider controls require it.
      "/api/ai",
      "/api/chat",
      "/api/luminors",
      "/api/media",
      "/api/arcs",
      "/api/apl",
      "/api/studio",
      "/api/voice",
    ],
    authPrefixes: ["/auth/login", "/auth/signup"],
    loginPath: "/auth/login",
    authenticatedRedirectPath: "/chat",
  });

  // Agent content negotiation runs after the auth decision, never before it: a
  // protected page answers with its redirect first, so asking for markdown cannot
  // reach a page the session gate just refused. The rewritten page is the same
  // HTML distiller the pack ships, at /agent-md.
  const redirected = response.status >= 300 && response.status < 400;
  const { pathname } = request.nextUrl;
  if (
    !redirected &&
    (request.method === "GET" || request.method === "HEAD") &&
    wantsMarkdown(request.headers.get("accept")) &&
    !pathname.startsWith("/agent-md") &&
    !pathname.startsWith("/.well-known")
  ) {
    const url = request.nextUrl.clone();
    url.pathname = `/agent-md${pathname === "/" ? "" : pathname}`;
    const rewritten = NextResponse.rewrite(url);
    // updateSession may have refreshed the Supabase session on this request; the
    // rewrite must carry those cookies or the next request re-refreshes.
    const cookies = response.headers.getSetCookie?.() ?? [];
    for (const cookie of cookies) rewritten.headers.append("set-cookie", cookie);
    return rewritten;
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Run on all routes except Next internals and static assets.
     * Supabase recommends middleware for session refresh in SSR apps.
     */
    // Public Worlds already bypass auth in updateSession. Exclude them before
    // loading the edge middleware bundle so it cannot consume the page budget.
    "/((?!worlds(?:/|$)|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map)$).*)",
  ],
};
