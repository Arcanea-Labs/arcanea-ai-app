import { Suspense } from "react";
import { getAllTexts, getCollections } from "@/lib/content";
import {
  GateThresholds,
  JourneyDoors,
  ReadListenCollect,
  UniverseHero,
  WorldRows,
} from "@/components/universe/home-sections";
import { PlatformSection } from "@/components/universe/platform-section";
import styles from "@/components/universe/universe.module.css";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "Arcanea",
      url: "https://www.arcanea.ai",
      description:
        "A universe built on ten Gates: read its stories, walk its worlds, learn its crafts, take its trials, and make something of your own inside it.",
      potentialAction: {
        "@type": "SearchAction",
        target: "https://www.arcanea.ai/library?q={search_term_string}",
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "Organization",
      name: "Arcanea",
      url: "https://www.arcanea.ai",
      logo: "https://www.arcanea.ai/icon",
      sameAs: ["https://github.com/frankxai"],
      description:
        "Arcanea is a creative universe with a library, a music label, an academy and tools for building worlds on your own model keys.",
    },
  ],
};

async function PlatformWithData() {
  const collections = await getCollections();
  const allTexts = await getAllTexts();
  const totalWords = allTexts.reduce(
    (sum, text) => sum + (text.frontmatter.wordCount || 0),
    0,
  );
  return (
    <PlatformSection
      collectionsCount={collections.length}
      textsCount={allTexts.length}
      totalWords={totalWords}
    />
  );
}

export default function Page() {
  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <UniverseHero />
      <JourneyDoors />
      <GateThresholds />
      <WorldRows />
      <ReadListenCollect />
      <Suspense fallback={<div className={styles.section} style={{ minHeight: "24rem" }} />}>
        <PlatformWithData />
      </Suspense>
    </div>
  );
}
