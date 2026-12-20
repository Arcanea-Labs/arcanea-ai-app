import { exhibition } from "./exhibition";

// The existing preview exhibition boundary. Raw review assets are non-secret renditions.
export const dynamic = "force-dynamic";
export function GET() {
  if (process.env.VERCEL_ENV !== "preview") {
    return new Response(null, { status: 404 });
  }
  return new Response(exhibition, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
