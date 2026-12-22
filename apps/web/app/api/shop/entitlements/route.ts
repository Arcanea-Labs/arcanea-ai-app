import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The signed-in user's own entitlements. Row security enforces ownership. */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  const { data, error } = await (
    supabase as unknown as {
      from: (t: string) => {
        select: (c: string) => {
          order: (
            c: string,
            o: { ascending: boolean },
          ) => PromiseLike<{ data: unknown; error: { message: string } | null }>;
        };
      };
    }
  )
    .from("shop_entitlements")
    .select(
      "id, sku, work_id, tier, edition_no, status, license_refs, certificate_id, created_at",
    )
    .order("created_at", { ascending: false });
  if (error)
    return NextResponse.json(
      { error: "Your collection is unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  return NextResponse.json(
    { entitlements: data ?? [] },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
