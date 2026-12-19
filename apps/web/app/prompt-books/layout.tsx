/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions, @typescript-eslint/ban-ts-comment, @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-function-type, react-hooks/exhaustive-deps, react-hooks/set-state-in-effect, react-hooks/rules-of-hooks, react-hooks/purity, react-hooks/refs, react-hooks/static-components, react-hooks/immutability, react-hooks/preserve-manual-memoization, jsx-a11y/alt-text, @next/next/no-img-element, @next/next/no-html-link-for-pages, react/no-unescaped-entities */
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PromptBooksProvider } from "@/components/prompt-books/PromptBooksProvider";
import { DEFAULT_OG_IMAGES } from "@/lib/og-defaults";

const title = "Worldbuilding Prompts & Arcanea Prompt Books";
const description =
  "Copy public Arcanean Prompt Language examples for worlds, characters, and scenes. Keep your own prompt collections in Arcanea Prompt Books.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    images: DEFAULT_OG_IMAGES,
    title,
    description,
  },
  alternates: { canonical: "/prompt-books" },
};

export default function PromptBooksLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <PromptBooksProvider>{children}</PromptBooksProvider>;
}
