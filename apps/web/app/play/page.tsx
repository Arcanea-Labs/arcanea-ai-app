import type { Metadata } from "next";
import {
  CanonBadge,
  JsonLd,
  PageHead,
  SITE_URL,
  breadcrumbLd,
} from "@/components/universe/page-parts";
import { TrackedLink } from "@/components/universe/tracked-link";
import styles from "@/components/universe/universe.module.css";
import { GATES } from "@/lib/universe/canon";

const DESCRIPTION =
  "What you can play in Arcanea today: the Gate Trials, the Firstlight cooperation trial, creative challenges and story arcs.";

export const metadata: Metadata = {
  title: "Play in Arcanea",
  description: DESCRIPTION,
  alternates: { canonical: "/play" },
  openGraph: { title: "Play in Arcanea", description: DESCRIPTION, url: `${SITE_URL}/play` },
};

const PLAYABLES = [
  {
    href: "/play/gate-trials",
    title: "Gate Trials",
    tone: "staging" as const,
    label: "Draft adventure",
    line: `Nine questions, one for each Gate that tests. Hold or yield, then read what the Gate teaches or how it turns. A tenth Gate only receives. About five minutes.`,
    cta: "Start the trials",
  },
  {
    href: "/gallery/firstlight-02",
    title: "Firstlight cooperation trial",
    tone: "experimental" as const,
    label: "Experimental",
    line: "Meet the characters of the Kindred Realms, then play a short cooperation trial with them.",
    cta: "Open Firstlight 02",
  },
  {
    href: "/challenges",
    title: "Creative challenges",
    tone: "locked" as const,
    label: "Open",
    line: "Prompts with a finish line, for writers and world builders who want a reason to start.",
    cta: "See the challenges",
  },
  {
    href: "/arcs",
    title: "Story arcs",
    tone: "locked" as const,
    label: "Open",
    line: "Move through a story as a graph and see how its beats connect.",
    cta: "Open the arcs",
  },
  {
    href: "/academy/gate-quiz",
    title: "Gate quiz",
    tone: "locked" as const,
    label: "Open",
    line: "A short quiz that points you to the Gate to begin with.",
    cta: "Take the quiz",
  },
  {
    href: "/quiz",
    title: "Origin quiz",
    tone: "locked" as const,
    label: "Open",
    line: "Find your creative class.",
    cta: "Take the quiz",
  },
];

export default function PlayPage() {
  return (
    <div className={styles.page}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CollectionPage",
              name: "Play in Arcanea",
              url: `${SITE_URL}/play`,
              description: DESCRIPTION,
              mainEntity: {
                "@type": "ItemList",
                itemListElement: PLAYABLES.map((item, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  name: item.title,
                  url: `${SITE_URL}${item.href}`,
                })),
              },
            },
            breadcrumbLd([{ name: "Play", path: "/play" }]),
          ],
        }}
      />
      <PageHead
        eyebrow="Play"
        title="Take a trial."
        lede={`Ten Gates, nine of which ask a question. Start with ${GATES[0].name}, or jump to whichever pulls at you.`}
      >
        <div className={styles.actions}>
          <TrackedLink
            href="/play/gate-trials"
            cta="start_trials"
            location="play_head"
            className={`${styles.btn} ${styles.btnPrimary}`}
          >
            Start the Gate Trials
          </TrackedLink>
        </div>
      </PageHead>

      <section className={styles.section} aria-labelledby="playables-title">
        <div className={styles.wrap}>
          <h2 id="playables-title" className={styles.h2}>
            Playable now
          </h2>
          <ul className={styles.worldRows} style={{ marginTop: "3rem" }}>
            {PLAYABLES.map((item) => (
              <li key={item.href}>
                <div>
                  <h3 className={styles.worldName}>{item.title}</h3>
                  <p className={styles.worldStatus}>
                    <CanonBadge tone={item.tone} label={item.label} />
                  </p>
                </div>
                <div>
                  <p className={styles.worldText}>{item.line}</p>
                  <div className={styles.actions} style={{ marginTop: "1rem" }}>
                    <TrackedLink
                      href={item.href}
                      cta={`play_${item.href.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "").toLowerCase().slice(0, 50)}`}
                      location="play_list"
                      className={`${styles.btn} ${styles.btnGhost}`}
                    >
                      {item.cta}
                    </TrackedLink>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <p className={styles.small} style={{ marginTop: "2rem" }}>
            Arcanea has no full game yet. Everything listed here runs in the
            browser today.
          </p>
        </div>
      </section>
    </div>
  );
}
