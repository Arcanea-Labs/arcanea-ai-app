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
import { HOUSES, RANKS } from "@/lib/universe/canon";

const DESCRIPTION =
  "How progression works in Arcanea: open Gates, earn ranks from Apprentice to Luminor, and learn in the Academy through its seven Houses.";

export const metadata: Metadata = {
  title: "Become: the Arcanea Academy path",
  description: DESCRIPTION,
  alternates: { canonical: "/become" },
  openGraph: { title: "Become | Arcanea", description: DESCRIPTION, url: `${SITE_URL}/become` },
};

const STEPS = [
  { href: "/academy/gate-quiz", title: "Find where to begin", line: "A short quiz that points you to a first Gate." },
  { href: "/academy/courses", title: "Take a course", line: "Courses turn a Gate into a lesson, an exercise and a next step." },
  { href: "/academy/houses", title: "Choose a House", line: "Seven institutions, each built around an element or an act." },
  { href: "/academy/ranks", title: "Read the ranks", line: "What each rank asks of you, from Apprentice to Luminor." },
  { href: "/studio", title: "Make something", line: "Use what you learned in the Studio." },
];

export default function BecomePage() {
  return (
    <div className={styles.page}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CollectionPage",
              name: "Become: the Arcanea Academy path",
              url: `${SITE_URL}/become`,
              description: DESCRIPTION,
            },
            breadcrumbLd([{ name: "Become", path: "/become" }]),
          ],
        }}
      />
      <PageHead
        eyebrow="Become"
        title="Learn the Gates."
        badge={<CanonBadge tone="locked" label="Locked: ranks and Houses" />}
        lede="The Academy turns each Gate into a practice you can repeat. Progress is counted in Gates opened, and each count has a rank."
      >
        <div className={styles.actions}>
          <TrackedLink
            href="/academy"
            cta="open_academy"
            location="become_head"
            className={`${styles.btn} ${styles.btnPrimary}`}
          >
            Enter the Academy
          </TrackedLink>
          <TrackedLink
            href="/academy/gate-quiz"
            cta="gate_quiz"
            location="become_head"
            className={`${styles.btn} ${styles.btnGhost}`}
          >
            Find your first Gate
          </TrackedLink>
        </div>
      </PageHead>

      <section className={styles.section} aria-labelledby="steps-title">
        <div className={`${styles.wrap} ${styles.split}`}>
          <div className={styles.sticky}>
            <h2 id="steps-title" className={styles.h2}>
              Five steps, in order.
            </h2>
          </div>
          <ol className={styles.gateList}>
            {STEPS.map((step, index) => (
              <li key={step.href}>
                <TrackedLink
                  href={step.href}
                  cta={`become_step_${index + 1}`}
                  location="become_steps"
                  className={styles.gateRow}
                >
                  <span className={styles.gateNum}>{String(index + 1).padStart(2, "0")}</span>
                  <span className={styles.gateName}>{step.title}</span>
                  <span className={styles.gateDomain} />
                  <span className={styles.gateMeta}>{step.line}</span>
                </TrackedLink>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="ranks-title">
        <div className={`${styles.wrap} ${styles.split}`}>
          <div>
            <h2 id="ranks-title" className={styles.h2}>
              Ranks by Gates opened.
            </h2>
            <p className={styles.lede}>
              Luminor is a rank, the highest attainment. It is not a kind of
              being, so anyone who opens all ten Gates holds it.
            </p>
          </div>
          <ul className={styles.journeyLinks}>
            {RANKS.map((entry) => (
              <li key={entry.rank}>
                <div style={{ display: "flex", justifyContent: "space-between", padding: "0.85rem 0" }}>
                  <b>{entry.rank}</b>
                  <span style={{ color: "var(--u-ink-3)" }}>{entry.gates} Gates</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="houses-title">
        <div className={`${styles.wrap} ${styles.split}`}>
          <div>
            <h2 id="houses-title" className={styles.h2}>
              Seven Houses.
            </h2>
            <p className={styles.lede}>
              Houses are institutions, not places. Members come from many
              realms.
            </p>
            <div className={styles.actions}>
              <TrackedLink
                href="/academy/houses"
                cta="open_houses"
                location="become_houses"
                className={`${styles.btn} ${styles.btnGhost}`}
              >
                Read about the Houses
              </TrackedLink>
            </div>
          </div>
          <ul className={styles.journeyLinks}>
            {HOUSES.map((house) => (
              <li key={house.name}>
                <div style={{ display: "flex", justifyContent: "space-between", padding: "0.85rem 0" }}>
                  <b>House {house.name}</b>
                  <span style={{ color: "var(--u-ink-3)" }}>{house.domain}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
