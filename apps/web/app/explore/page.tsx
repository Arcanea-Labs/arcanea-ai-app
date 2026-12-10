import type { Metadata } from "next";
import Link from "next/link";
import { GateRing } from "@/components/universe/gate-ring";
import { GateList } from "@/components/universe/home-sections";
import {
  CanonBadge,
  JsonLd,
  PageHead,
  SITE_URL,
  breadcrumbLd,
} from "@/components/universe/page-parts";
import { TrackedLink } from "@/components/universe/tracked-link";
import styles from "@/components/universe/universe.module.css";
import { GATES, HELD_WORLDS, OPEN_WORLDS, lede } from "@/lib/universe/canon";
import { JOURNEYS } from "@/lib/universe/journeys";

const DESCRIPTION =
  "Walk Arcanea: the ten Gates, their Guardians and Godbeasts, and the atlas of worlds. Every entry says what is locked canon and what is still open.";

export const metadata: Metadata = {
  title: "Explore the Arcanea universe",
  description: DESCRIPTION,
  alternates: {
    canonical: "/explore",
    types: { "application/json": "/lore/canon.json" },
  },
  openGraph: { title: "Explore the Arcanea universe", description: DESCRIPTION, url: `${SITE_URL}/explore` },
};

export default function ExplorePage() {
  const explore = JOURNEYS[0];
  return (
    <div className={styles.page}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CollectionPage",
              name: "Explore the Arcanea universe",
              url: `${SITE_URL}/explore`,
              description: DESCRIPTION,
              mainEntity: {
                "@type": "ItemList",
                itemListElement: GATES.map((gate) => ({
                  "@type": "ListItem",
                  position: gate.number,
                  name: `The ${gate.name} Gate`,
                  url: `${SITE_URL}/lore/gates/${gate.slug}`,
                })),
              },
            },
            breadcrumbLd([{ name: "Explore", path: "/explore" }]),
          ],
        }}
      />
      <PageHead
        eyebrow="Explore"
        title="Ten Gates, and the worlds around them."
        lede="Start at the outer ring and walk inward. Each Gate has a Guardian who keeps it and a Godbeast bonded to them."
      >
        <div className={styles.actions}>
          <TrackedLink
            href="/lore/gates/foundation"
            cta="begin_first_gate"
            location="explore_head"
            className={`${styles.btn} ${styles.btnPrimary}`}
          >
            Begin at the first Gate
          </TrackedLink>
          <TrackedLink
            href="/atlas"
            cta="open_atlas"
            location="explore_head"
            className={`${styles.btn} ${styles.btnGhost}`}
          >
            Open the atlas
          </TrackedLink>
        </div>
      </PageHead>

      <section className={styles.section} aria-labelledby="ring-title">
        <div className={`${styles.wrap} ${styles.split}`}>
          <div>
            <h2 id="ring-title" className={styles.h2}>
              The Gates, outer ring to centre.
            </h2>
            <p className={styles.lede}>
              Select a ring to open its Gate. Foundation is the outer ring and
              Source is the lit centre.
            </p>
            <div style={{ maxWidth: "30rem", marginTop: "2rem" }}>
              <GateRing />
            </div>
          </div>
          <GateList />
        </div>
      </section>

      <section className={styles.section} aria-labelledby="guardians-title">
        <div className={styles.wrap}>
          <p className={styles.eyebrow}>Guardians and Godbeasts</p>
          <h2 id="guardians-title" className={styles.h2}>
            Who keeps each Gate.
          </h2>
          <p className={styles.lede}>
            Names, Gates and bonds are locked. What the Guardians and Godbeasts
            look like is not, so each is shown through the Gate they keep.
          </p>
          <ul className={styles.worldRows} style={{ marginTop: "3rem" }}>
            {GATES.map((gate) => (
              <li key={gate.slug} className={styles.accent} data-element={gate.element}>
                <div>
                  <h3 className={styles.worldName}>{gate.guardian.name}</h3>
                  <p className={styles.worldStatus}>
                    {gate.name} Gate · {gate.elementLabel}
                  </p>
                </div>
                <p className={styles.worldText}>
                  {lede(gate.trial.guards, 1)}{" "}
                  <Link className={styles.link} href={`/lore/gates/${gate.slug}`}>
                    Open the Gate
                  </Link>
                  {" · "}
                  <Link className={styles.link} href={`/lore/godbeasts/${gate.godbeast.slug}`}>
                    {gate.godbeast.name}
                  </Link>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="atlas-title">
        <div className={styles.wrap}>
          <p className={styles.eyebrow}>The atlas</p>
          <h2 id="atlas-title" className={styles.h2}>
            {OPEN_WORLDS.length} worlds with a source, {HELD_WORLDS.length} held back.
          </h2>
          <p className={styles.lede}>
            Each world names where its source stands. Held worlds appear by name
            only until their review or canon decision is done.
          </p>
          <ul className={styles.worldRows} style={{ marginTop: "3rem" }}>
            {OPEN_WORLDS.map((world) => (
              <li key={world.id}>
                <div>
                  <h3 className={styles.worldName}>{world.name}</h3>
                  <p className={styles.worldStatus}>{world.status}</p>
                </div>
                <p className={styles.worldText}>{lede(world.thesis ?? "", 2)}</p>
              </li>
            ))}
            {HELD_WORLDS.map((world) => (
              <li key={world.id}>
                <div>
                  <h3 className={styles.worldName}>{world.name}</h3>
                  <p className={styles.worldStatus}>{world.status}</p>
                </div>
                <p className={styles.worldText}>
                  This world is named on the atlas and not described yet.
                </p>
              </li>
            ))}
          </ul>
          <div className={styles.actions}>
            <TrackedLink
              href="/atlas"
              cta="open_atlas"
              location="explore_atlas"
              className={`${styles.btn} ${styles.btnPrimary}`}
            >
              Open the interactive atlas
            </TrackedLink>
            <TrackedLink
              href="/sanctuaries"
              cta="open_sanctuaries"
              location="explore_atlas"
              className={`${styles.btn} ${styles.btnGhost}`}
            >
              Visit the sanctuaries
            </TrackedLink>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="more-title">
        <div className={styles.wrap}>
          <h2 id="more-title" className={styles.h3}>
            More ways through Explore
          </h2>
          <ul className={styles.journeyLinks} style={{ maxWidth: "40rem" }}>
            {explore.links.map((link) => (
              <li key={link.href}>
                <TrackedLink href={link.href} cta="explore_link" location="explore_more">
                  <b>{link.label}</b>
                  <span>{link.note}</span>
                </TrackedLink>
              </li>
            ))}
            <li>
              <TrackedLink href="/library" cta="explore_library" location="explore_more">
                <b>Library</b>
                <span>Read the published novels</span>
              </TrackedLink>
            </li>
          </ul>
          <p className={styles.small} style={{ marginTop: "1.5rem" }}>
            <CanonBadge tone="locked" label="Locked: Gate order, names, bonds" />{" "}
            Worlds marked staging or experimental can change.
          </p>
        </div>
      </section>
    </div>
  );
}
