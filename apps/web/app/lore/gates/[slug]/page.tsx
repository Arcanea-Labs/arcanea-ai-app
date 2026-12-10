import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TrackedLink } from "@/components/universe/tracked-link";
import {
  CanonBadge,
  JsonLd,
  PageHead,
  SITE_URL,
  breadcrumbLd,
} from "@/components/universe/page-parts";
import styles from "@/components/universe/universe.module.css";
import {
  GATES,
  gateAfter,
  gateBefore,
  getGate,
  lede,
} from "@/lib/universe/canon";

export const dynamicParams = false;

export function generateStaticParams() {
  return GATES.map((gate) => ({ slug: gate.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const gate = getGate(slug);
  if (!gate) return { title: "Gate not found" };
  const description = `${gate.name}, the ${ordinal(gate.number)} Gate of Arcanea. ${lede(gate.trial.guards, 2)}`;
  return {
    title: `The ${gate.name} Gate`,
    description,
    alternates: { canonical: `/lore/gates/${gate.slug}` },
    openGraph: {
      title: `The ${gate.name} Gate | Arcanea`,
      description,
      url: `${SITE_URL}/lore/gates/${gate.slug}`,
    },
  };
}

const ORDINALS = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"];
const ordinal = (n: number) => ORDINALS[n - 1];

export default async function GatePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const gate = getGate(slug);
  if (!gate) notFound();

  const before = gateBefore(gate);
  const after = gateAfter(gate);
  const receives = gate.trial.asks === null;

  return (
    <div className={`${styles.page} ${styles.accent}`} data-element={gate.element}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              name: `The ${gate.name} Gate`,
              url: `${SITE_URL}/lore/gates/${gate.slug}`,
              description: lede(gate.trial.guards, 2),
              isPartOf: { "@type": "WebSite", name: "Arcanea", url: SITE_URL },
            },
            breadcrumbLd([
              { name: "Lore", path: "/lore" },
              { name: "The Ten Gates", path: "/lore/gates" },
              { name: `${gate.name} Gate`, path: `/lore/gates/${gate.slug}` },
            ]),
          ],
        }}
      />
      <PageHead
        crumbs={[
          { href: "/lore", label: "Lore" },
          { href: "/explore", label: "Explore" },
          { label: `${gate.name} Gate` },
        ]}
        eyebrow={`Gate ${gate.number} of 10 · ${gate.elementLabel}`}
        title={`The ${gate.name} Gate`}
        badge={<CanonBadge tone="locked" label="Locked: name, order, Guardian, Godbeast" />}
        lede={lede(gate.trial.guards, 2)}
      />

      <section className={styles.section}>
        <div className={`${styles.wrap} ${styles.qa}`}>
          <div className={styles.wide}>
            <h2>{receives ? "How it works" : "The trial asks"}</h2>
            <p className={styles.pull}>
              {receives
                ? "The Source Gate does not test. It receives, or it refuses."
                : gate.trial.asks}
            </p>
          </div>
          <div>
            <h2>The lesson</h2>
            <p>{gate.trial.lesson}</p>
          </div>
          <div>
            <h2>When it turns</h2>
            <p>{gate.trial.inversion}</p>
            {gate.trial.dungeon ? (
              <p style={{ marginTop: "0.75rem" }}>
                <strong>The corrupted Gate:</strong> {gate.trial.dungeon}
              </p>
            ) : null}
          </div>
          <div>
            <h2>Domain</h2>
            <p>{gate.domain}.</p>
          </div>
          <div>
            <h2>Who keeps it</h2>
            <p>
              Guardian {gate.guardian.name}, bonded to the Godbeast{" "}
              <Link className={styles.link} href={`/lore/godbeasts/${gate.godbeast.slug}`}>
                {gate.godbeast.name}
              </Link>
              .
            </p>
          </div>
          <div className={styles.wide}>
            <p className={styles.openNote}>
              Arcanea has not fixed what {gate.guardian.name} looks like: no
              source locks a face, a body, an age or a garment. Until that is
              decided, the Guardian appears here through the Gate they keep.
            </p>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.wrap}>
          <div className={styles.actions} style={{ marginTop: 0 }}>
            <TrackedLink
              href="/play/gate-trials"
              cta={`trial_${gate.slug}`}
              location="gate_page"
              className={`${styles.btn} ${styles.btnPrimary}`}
            >
              Take this trial
            </TrackedLink>
            <TrackedLink
              href="/academy/gate-quiz"
              cta={`gate_quiz_${gate.slug}`}
              location="gate_page"
              className={`${styles.btn} ${styles.btnGhost}`}
            >
              Find where you stand
            </TrackedLink>
          </div>
          <nav aria-label="Neighbouring Gates" className={styles.pager} style={{ marginTop: "3rem" }}>
            {before ? (
              <Link href={`/lore/gates/${before.slug}`}>Previous: Gate {before.number}, {before.name}</Link>
            ) : (
              <Link href="/lore/gates">All ten Gates</Link>
            )}
            {after ? (
              <Link href={`/lore/gates/${after.slug}`}>Next: Gate {after.number}, {after.name}</Link>
            ) : (
              <Link href="/explore">Back to Explore</Link>
            )}
          </nav>
        </div>
      </section>
    </div>
  );
}
