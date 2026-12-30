/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions, @typescript-eslint/ban-ts-comment, @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-function-type, react-hooks/exhaustive-deps, react-hooks/set-state-in-effect, react-hooks/rules-of-hooks, react-hooks/purity, react-hooks/refs, react-hooks/static-components, react-hooks/immutability, react-hooks/preserve-manual-memoization, jsx-a11y/alt-text, @next/next/no-img-element, @next/next/no-html-link-for-pages, react/no-unescaped-entities */
import type { Metadata } from "next";
import { DEFAULT_OG_IMAGES } from "@/lib/og-defaults";

export const metadata: Metadata = {
  title: "Forge a Luminor",
  description:
    "Shape a Luminor intelligence to think and create alongside you. Define its personality, expertise, and creative style.",
  openGraph: {
    images: DEFAULT_OG_IMAGES,
    title: "Forge a Luminor",
    description:
      "Shape a Luminor intelligence to think and create alongside you on Arcanea.",
  },
  alternates: { canonical: "/forge/luminor" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
