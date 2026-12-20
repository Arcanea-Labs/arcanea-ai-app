import { exhibition } from "./exhibition";

// A self-contained, no-index exhibition. No commerce, cookies or production route.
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
