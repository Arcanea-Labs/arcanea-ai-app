import Image from "next/image";
import Link from "next/link";
import { SyntheticContentNotice } from "@/components/compliance/synthetic-content-notice";
import { GATES, OPEN_WORLDS, lede } from "@/lib/universe/canon";
import { DOORS, JOURNEYS } from "@/lib/universe/journeys";
import { GateRing } from "./gate-ring";
import { StartSentence } from "./start-sentence";
import { TrackedLink } from "./tracked-link";
import styles from "./universe.module.css";

export function UniverseHero() {
  return (
    <section className={styles.hero} aria-labelledby="universe-title">
      <div className={styles.heroRing}>
        <GateRing decorative />
      </div>
      <div className={styles.heroScrim} />
      <div className={`${styles.wrap} ${styles.heroBody}`}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>Arcanea</p>
          <h1 id="universe-title" className={styles.h1}>
            A universe built on ten Gates.
          </h1>
          <p className={styles.lede}>
            Read its stories, walk its worlds, learn its crafts and take its
            trials. Then make something of your own inside it.
          </p>
          <div className={styles.actions}>
            <TrackedLink
              href="/lore/gates/foundation"
              cta="begin_first_gate"
              location="home_hero"
              className={`${styles.btn} ${styles.btnPrimary}`}
            >
              Begin at the first Gate
            </TrackedLink>
            <TrackedLink
              href="/atlas"
              cta="open_atlas"
              location="home_hero"
              className={`${styles.btn} ${styles.btnGhost}`}
            >
              Open the atlas
            </TrackedLink>
          </div>
        </div>
      </div>
      <nav className={styles.journeyNav} aria-label="Four ways in">
        {JOURNEYS.map((journey) => (
          <a key={journey.id} href={`#journey-${journey.id}`}>
            <b>{journey.verb}</b>
            <span>{journey.title}</span>
          </a>
        ))}
      </nav>
    </section>
  );
}

export function JourneyDoors() {
  return (
    <section className={`${styles.section}`} aria-labelledby="journeys-title">
      <div className={styles.wrap}>
        <p className={styles.eyebrow}>Four ways in</p>
        <h2 id="journeys-title" className={styles.h2}>
          Pick the door that fits the hour.
        </h2>
        <div className={styles.journeys}>
          {JOURNEYS.map((journey) => (
            <article
              key={journey.id}
              id={`journey-${journey.id}`}
              className={styles.journey}
              data-journey={journey.id}
            >
              <p className={styles.journeyVerb}>{journey.verb}</p>
              <h3 className={styles.h3}>{journey.title}</h3>
              <p className={styles.journeyLine}>{journey.line}</p>
              {journey.id === "create" ? <StartSentence location="home_create" /> : null}
              <ul className={styles.journeyLinks}>
                {journey.links.map((link) => (
                  <li key={link.href}>
                    <TrackedLink
                      href={link.href}
                      cta={`journey_${journey.id}`}
                      location="home_journeys"
                    >
                      <b>{link.label}</b>
                      <span>{link.note}</span>
                    </TrackedLink>
                  </li>
                ))}
              </ul>
              <div className={styles.actions}>
                <TrackedLink
                  href={journey.primary.href}
                  cta={`${journey.id}_primary`}
                  location="home_journeys"
                  className={`${styles.btn} ${styles.btnGhost}`}
                >
                  {journey.primary.label}
                </TrackedLink>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function GateList({ activeSlug }: { activeSlug?: string }) {
  return (
    <ol className={styles.gateList}>
      {GATES.map((gate) => (
        <li key={gate.slug} className={styles.accent} data-element={gate.element}>
          <Link
            href={`/lore/gates/${gate.slug}`}
            className={styles.gateRow}
            aria-current={gate.slug === activeSlug ? "page" : undefined}
          >
            <span className={styles.gateNum}>{String(gate.number).padStart(2, "0")}</span>
            <span className={styles.gateName}>{gate.name}</span>
            <span className={styles.gateDomain}>{gate.domain}</span>
            <span className={styles.gateMeta}>
              Guardian {gate.guardian.name} · Godbeast {gate.godbeast.name}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

export function GateThresholds() {
  return (
    <section className={styles.section} aria-labelledby="gates-title">
      <div className={`${styles.wrap} ${styles.split}`}>
        <div className={styles.sticky}>
          <p className={styles.eyebrow}>The Ten Gates</p>
          <h2 id="gates-title" className={styles.h2}>
            Each Gate asks one thing.
          </h2>
          <p className={styles.lede}>
            Foundation asks whether you can stay. Source does not ask at all.
            Open a Gate to meet its Guardian, its Godbeast and the trial it sets.
          </p>
          <div className={styles.actions}>
            <TrackedLink
              href="/play/gate-trials"
              cta="gate_trials"
              location="home_gates"
              className={`${styles.btn} ${styles.btnPrimary}`}
            >
              Take the Gate Trials
            </TrackedLink>
          </div>
        </div>
        <GateList />
      </div>
    </section>
  );
}

const FEATURED_WORLDS = ["crystalpeak", "pyrathis", "mar-arcano"];

export function WorldRows() {
  const featured = FEATURED_WORLDS.map((id) =>
    OPEN_WORLDS.find((world) => world.id === id),
  ).filter((world): world is (typeof OPEN_WORLDS)[number] => Boolean(world));
  return (
    <section className={styles.section} aria-labelledby="worlds-title">
      <div className={styles.wrap}>
        <p className={styles.eyebrow}>The atlas</p>
        <h2 id="worlds-title" className={styles.h2}>
          {OPEN_WORLDS.length} worlds on the map so far.
        </h2>
        <p className={styles.lede}>
          Each entry names where its source stands, so you can tell what the
          books define from what is still being drawn.
        </p>
        <ul className={styles.worldRows} style={{ marginTop: "3rem" }}>
          {featured.map((world) => (
            <li key={world.id}>
              <div>
                <h3 className={styles.worldName}>{world.name}</h3>
                <p className={styles.worldStatus}>{world.status}</p>
              </div>
              <p className={styles.worldText}>{lede(world.thesis ?? "", 2)}</p>
            </li>
          ))}
        </ul>
        <div className={styles.actions}>
          <TrackedLink
            href="/atlas"
            cta="open_atlas"
            location="home_worlds"
            className={`${styles.btn} ${styles.btnGhost}`}
          >
            Open the atlas
          </TrackedLink>
        </div>
      </div>
    </section>
  );
}

export function ReadListenCollect() {
  const [read, listen, collect] = DOORS;
  return (
    <section className={styles.section} aria-labelledby="doors-title">
      <div className={styles.wrap}>
        <p className={styles.eyebrow}>Stories, music, editions</p>
        <h2 id="doors-title" className={styles.h2}>
          Stay a while.
        </h2>
        <ul className={styles.doorRows} style={{ marginTop: "3rem" }}>
          <li>
            <h3 className={styles.doorWord}>{read.title}</h3>
            <div className={styles.bookRow}>
              <Link href="/books/las-tierras-de-luz" aria-label="Las Tierras de Luz">
                <Image
                  src="/images/books/las-tierras-de-luz-cover-v2.png"
                  alt="Cover of Las Tierras de Luz"
                  width={848}
                  height={1264}
                  sizes="(max-width: 640px) 42vw, 168px"
                  className={styles.cover}
                />
              </Link>
              <div>
                <p className={styles.doorBody}>
                  {read.line} Start with <em>Las Tierras de Luz</em>, a twelve
                  chapter novel set in Veldoria.
                </p>
                <TrackedLink
                  href={read.href}
                  cta="open_library"
                  location="home_doors"
                  className={`${styles.btn} ${styles.btnGhost}`}
                >
                  {read.cta}
                </TrackedLink>
              </div>
            </div>
          </li>
          <li>
            <h3 className={styles.doorWord}>{listen.title}</h3>
            <div>
              <p className={styles.doorBody}>{listen.line}</p>
              <div className={styles.actions} style={{ marginTop: 0 }}>
                <TrackedLink
                  href={listen.href}
                  cta="open_records"
                  location="home_doors"
                  className={`${styles.btn} ${styles.btnGhost}`}
                >
                  {listen.cta}
                </TrackedLink>
                <a
                  className={`${styles.btn} ${styles.btnGhost}`}
                  href="https://suno.com/playlist/898c6c67-1b25-495f-82ce-53d9139d9a25"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Hear the Arcanean Choir on Suno
                </a>
              </div>
              <SyntheticContentNotice medium="music" className={styles.small} />
            </div>
          </li>
          <li>
            <h3 className={styles.doorWord}>{collect.title}</h3>
            <div>
              <p className={styles.doorBody}>{collect.line}</p>
              <TrackedLink
                href={collect.href}
                cta="open_shop"
                location="home_doors"
                className={`${styles.btn} ${styles.btnGhost}`}
              >
                {collect.cta}
              </TrackedLink>
            </div>
          </li>
        </ul>
      </div>
    </section>
  );
}
