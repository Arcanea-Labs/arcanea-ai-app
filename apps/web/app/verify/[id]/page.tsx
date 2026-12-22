import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CERTIFICATE_ID, verifyCertificate } from "@/lib/shop/entitlements";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Certificate record",
  robots: { index: false, follow: false },
};

const STATUS: Record<string, string> = {
  active: "Active",
  pending_refund: "Refund in progress",
  revoked: "Revoked",
};

export default async function VerifyRecord({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!CERTIFICATE_ID.test(id)) notFound();
  let rec;
  try {
    rec = await verifyCertificate(id);
  } catch {
    return (
      <main className="sg-page">
        <h1>Register unavailable</h1>
        <p className="sg-lede">The register could not be reached. Try again shortly.</p>
      </main>
    );
  }
  if (!rec.found) notFound();

  const signed = Boolean(rec.registerHash);
  const rows: [string, string][] = [
    ["Certificate", rec.certificateId ?? id],
    ["Work", rec.workId ?? rec.sku ?? "—"],
    ["SKU", rec.sku ?? "—"],
    ["Tier", rec.tier ?? "—"],
    ["Edition number", rec.editionNo != null ? `No. ${rec.editionNo}` : "Open edition"],
    ["Status", STATUS[rec.status ?? ""] ?? rec.status ?? "—"],
    ["Issued", rec.issuedAt ? new Date(rec.issuedAt).toISOString().slice(0, 10) : "—"],
    ["Register entry", rec.registerSeq != null ? `#${rec.registerSeq}` : "—"],
    ["Register hash", rec.registerHash ?? "—"],
    ["Previous hash", rec.registerPrevHash ?? "—"],
    ["Signed", signed ? "Yes, entry is hash-chained" : "No signature on record"],
  ];

  return (
    <main className="sg-page">
      <p className="shop-eyebrow">Provenance register</p>
      <h1>
        Certificate <em>record.</em>
      </h1>
      <p className="sg-lede">This is the public record. It shows no owner.</p>
      <div className="sg-panel">
        <dl className="sg-record">
          {rows.map(([k, v]) => (
            <div key={k} style={{ display: "contents" }}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="sg-actions">
        <Link className="sg-secondary" href="/verify">
          Verify another
        </Link>
      </div>
    </main>
  );
}
