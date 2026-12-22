import type { Metadata } from "next";
import { VerifyForm } from "@/components/shop/verify-form";

export const metadata: Metadata = {
  title: "Verify a certificate",
  description: "Check an Arcanea edition certificate against the public register.",
  alternates: { canonical: "/verify" },
};

export default function VerifyPage() {
  return (
    <main className="sg-page">
      <p className="shop-eyebrow">Provenance register</p>
      <h1>
        Verify a <em>certificate.</em>
      </h1>
      <p className="sg-lede">
        Paste a certificate id to see its public record. The record shows the
        work, tier, edition number and status. It shows no owner.
      </p>
      <VerifyForm />
    </main>
  );
}
