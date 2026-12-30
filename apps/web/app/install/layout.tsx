/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions, @typescript-eslint/ban-ts-comment, @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-function-type, react-hooks/exhaustive-deps, react-hooks/set-state-in-effect, react-hooks/rules-of-hooks, react-hooks/purity, react-hooks/refs, react-hooks/static-components, react-hooks/immutability, react-hooks/preserve-manual-memoization, jsx-a11y/alt-text, @next/next/no-img-element, @next/next/no-html-link-for-pages, react/no-unescaped-entities */
import { Metadata } from "next";
import { DEFAULT_OG_IMAGES } from "@/lib/og-defaults";

export const metadata: Metadata = {
  title: "Install",
  description:
    "Get started with Arcanea — install the platform, CLI tools, and companion apps to begin your creative journey.",
  openGraph: {
    images: DEFAULT_OG_IMAGES,
    title: "Install — Get Started",
    description:
      "Install the Arcanea platform, CLI tools, and companion apps to begin your creative journey.",
  },
  alternates: { canonical: "/install" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
