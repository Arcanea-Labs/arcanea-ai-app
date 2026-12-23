import type { Metadata } from "next";
import { Suspense } from "react";
import BeginExperience from "@/components/begin/begin-experience";

export const metadata: Metadata = {
  title: "Begin",
  description:
    "Answer three questions, meet your Guardian at one of the Ten Gates, and open the first page of what you will make. No account needed.",
  alternates: { canonical: "/begin" },
  openGraph: {
    title: "Begin at the Ten Gates | Arcanea",
    description:
      "Meet your Guardian and open the first page of what you will make.",
  },
};

export default function BeginPage() {
  return (
    <Suspense
      fallback={<div className="min-h-[100svh] bg-[var(--arc-cosmic-void)]" />}
    >
      <BeginExperience />
    </Suspense>
  );
}
