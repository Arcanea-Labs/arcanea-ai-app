import type { Metadata } from "next";
import { GateTrials } from "@/components/universe/gate-trials";
import {
  CanonBadge,
  JsonLd,
  PageHead,
  SITE_URL,
  breadcrumbLd,
} from "@/components/universe/page-parts";
import styles from "@/components/universe/universe.module.css";
import { GATES } from "@/lib/universe/canon";

const DESCRIPTION =
  "Nine questions, one for each Gate that tests. Hold or yield, then read what the Gate teaches or how it turns. The tenth Gate only receives.";

export const metadata: Metadata = {
  title: "Gate Trials",
  description: DESCRIPTION,
  alternates: { canonical: "/play/gate-trials" },
  openGraph: { title: "Gate Trials | Arcanea", description: DESCRIPTION, url: `${SITE_URL}/play/gate-trials` },
};

export default function GateTrialsPage() {
  const gates = GATES.map((gate) => ({
    slug: gate.slug,
    number: gate.number,
    name: gate.name,
    element: gate.element,
    asks: gate.trial.asks,
    lesson: gate.trial.lesson,
    inversion: gate.trial.inversion,
  }));

  return (
    <div className={styles.page}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebApplication",
              name: "Gate Trials",
              url: `${SITE_URL}/play/gate-trials`,
              description: DESCRIPTION,
              applicationCategory: "GameApplication",
              operatingSystem: "Any",
              isAccessibleForFree: true,
            },
            breadcrumbLd([
              { name: "Play", path: "/play" },
              { name: "Gate Trials", path: "/play/gate-trials" },
            ]),
          ],
        }}
      />
      <PageHead
        crumbs={[{ href: "/play", label: "Play" }, { label: "Gate Trials" }]}
        eyebrow="Play"
        title="Gate Trials"
        badge={<CanonBadge tone="staging" label="Draft adventure, built from the Guardian profiles" />}
        lede="Each Gate asks one question. Hold, and you read what the Gate teaches. Yield, and you read how it turns. Nothing is saved and nothing is scored beyond this page."
      />
      <section className={styles.section}>
        <div className={styles.wrap}>
          <GateTrials gates={gates} />
        </div>
      </section>
    </div>
  );
}
