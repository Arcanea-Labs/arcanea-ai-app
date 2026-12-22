import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { CERTIFICATE_ID } from "@/lib/shop/entitlements";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Licensed download. Gated on ownership of an active entitlement. No edition
 * has a verified file manifest yet, so an owner gets an honest 503 instead of
 * a link to something that is not there.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ certificate: string }> },
) {
  const { certificate } = await params;
  if (!CERTIFICATE_ID.test(certificate))
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  const { data } = await (
    supabase as unknown as {
      from: (t: string) => {
        select: (c: string) => {
          eq: (
            c: string,
            v: string,
          ) => { maybeSingle: () => PromiseLike<{ data: { status: string } | null }> };
        };
      };
    }
  )
    .from("shop_entitlements")
    .select("status")
    .eq("certificate_id", certificate)
    .maybeSingle();
  if (!data || data.status !== "active")
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json(
    {
      error: "Files for this edition are being prepared.",
      code: "files_not_released",
    },
    { status: 503, headers: { "Cache-Control": "no-store" } },
  );
}
