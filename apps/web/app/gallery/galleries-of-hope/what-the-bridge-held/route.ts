import { exhibition } from "./exhibition";

export const dynamic = "force-static";

export function GET() {
  return new Response(exhibition, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
