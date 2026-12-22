import { NextResponse } from "next/server";
import { verifyCertificate, CERTIFICATE_ID } from "@/lib/shop/entitlements";
import { signCertificate } from "@/lib/shop/certificate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public certificate lookup. Returns the register record, never the owner. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!CERTIFICATE_ID.test(id))
    return NextResponse.json({ found: false }, { status: 404 });
  try {
    const record = await verifyCertificate(id);
    if (!record.found)
      return NextResponse.json({ found: false }, { status: 404 });
    return NextResponse.json(
      { record, ...signCertificate(record) },
      { headers: { "Cache-Control": "public, max-age=60" } },
    );
  } catch {
    return NextResponse.json(
      { error: "Verification is unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
