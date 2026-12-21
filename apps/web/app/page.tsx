/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions, @typescript-eslint/ban-ts-comment, @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-function-type, react-hooks/exhaustive-deps, react-hooks/set-state-in-effect, react-hooks/rules-of-hooks, react-hooks/purity, react-hooks/refs, react-hooks/static-components, react-hooks/immutability, react-hooks/preserve-manual-memoization, jsx-a11y/alt-text, @next/next/no-img-element, @next/next/no-html-link-for-pages, react/no-unescaped-entities */
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getCollections, getAllTexts } from "@/lib/content";
import { HeroShowcase } from "@/app/v3/hero-showcase";
import {
  V3Content as HomeContent,
  V3Loading as HomeLoading,
} from "./v3/v3-content";

export const metadata: Metadata = {
  verification: {
    other: {
      "business-profile-verification":
        "KEZSIm4SL7U8qsvL85EKZYhKBDEsccBS56BNpOwzOzo",
    },
  },
};

const SITE_URL = "https://www.arcanea.ai";
const FOUNDER_ID = "https://www.frankx.ai/#frank-riemer";

/**
 * Server-rendered answer block. The homepage body is a client component whose
 * below-fold chunk is loaded with `ssr: false`, so this section is the plain
 * definition crawlers and text-only readers get in the raw HTML. The copy is
 * the existing Arcanea thesis, not new claims.
 */
const HOME_ANSWER = {
  heading: "What is Arcanea",
  body:
    "Arcanea is a creative multiverse where creators and AI build together. Chat with creative AI partners, build persistent fantasy worlds, share what you make, and turn imagination into products. A philosophy library, a creative Academy, and living lore sit alongside the studio — six layers, one ecosystem, free to start, bring your own model key, with Markdown exports.",
  links: [
    { label: "Build worlds", href: "/worlds" },
    { label: "Read the library", href: "/library" },
    { label: "Enter the Academy", href: "/academy" },
  ],
};

function HomeAnswer() {
  return (
    <section
      aria-labelledby="what-is-arcanea"
      className="mx-auto w-full max-w-4xl px-5 pt-5 sm:px-6 sm:pt-6"
    >
      <div className="rounded-2xl border border-white/[0.06] bg-white/[0.03] px-5 py-4 backdrop-blur-sm sm:px-6 sm:py-5">
        <h2
          id="what-is-arcanea"
          className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--arc-brand-atlantean-teal)]"
        >
          {HOME_ANSWER.heading}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-white/70 sm:text-[15px]">
          {HOME_ANSWER.body}
        </p>
        <nav
          aria-label="Arcanea entry points"
          className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm"
        >
          {HOME_ANSWER.links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[var(--arc-brand-atlantean-teal)] underline-offset-4 transition-colors hover:text-white hover:underline"
            >
              {link.label} →
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Arcanea",
      url: SITE_URL,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#organization` },
      description:
        "A creative multiverse where creators chat with AI, build fantasy worlds, share what they make, and turn imagination into products.",
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/library?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Arcanea",
      url: SITE_URL,
      logo: `${SITE_URL}/icon`,
      founder: { "@id": FOUNDER_ID },
      sameAs: ["https://github.com/frankxai"],
      description:
        "Creative multiverse for builders: chat with AI, build worlds, share creations, and turn imagination into products.",
    },
    {
      "@type": "Person",
      "@id": FOUNDER_ID,
      name: "Frank Riemer",
      url: "https://www.frankx.ai",
      jobTitle: "AI Architect",
      worksFor: { "@id": `${SITE_URL}/#organization` },
      sameAs: ["https://github.com/frankxai"],
    },
  ],
};

async function HomeWithData() {
  const collections = await getCollections();
  const allTexts = await getAllTexts();
  const totalWords = allTexts.reduce(
    (sum, t) => sum + (t.frontmatter.wordCount || 0),
    0,
  );

  return (
    <HomeContent
      showcase={<HeroShowcase />}
      collectionsCount={collections.length}
      textsCount={allTexts.length}
      totalWords={totalWords}
    />
  );
}

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomeAnswer />
      <Suspense fallback={<HomeLoading />}>
        <HomeWithData />
      </Suspense>
    </>
  );
}
