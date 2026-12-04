import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import {
  ASCENT_PATH,
  ASCENT_WORKS,
  gateLabel,
} from "@/lib/gallery/the-ascent";
import { ArrowIcon, glowStyle } from "./ascent-ui";
import styles from "./the-ascent.module.css";

const TITLE = "The Ascent: ten Guardians in liquid glass";
const DESCRIPTION =
  "Arcanea's flagship gallery. Ten Guardian portraits in liquid glass, climbing from Foundation to Source, one Gate at a time.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: ASCENT_PATH },
  openGraph: {
    title: "The Ascent",
    description: DESCRIPTION,
    type: "website",
    url: ASCENT_PATH,
  },
  twitter: {
    card: "summary_large_image",
    title: "The Ascent",
    description: DESCRIPTION,
  },
};

const summit = ASCENT_WORKS[ASCENT_WORKS.length - 1];
const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.arcanea.ai";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ImageGallery",
  name: "The Ascent",
  description: DESCRIPTION,
  url: `${baseUrl}${ASCENT_PATH}`,
  numberOfItems: ASCENT_WORKS.length,
  hasPart: ASCENT_WORKS.map((work) => ({
    "@type": "VisualArtwork",
    name: `${work.guardian}, Guardian of the ${work.gate} Gate`,
    url: `${baseUrl}${ASCENT_PATH}/${work.slug}`,
    image: `${baseUrl}${work.image.src}`,
    position: work.order,
  })),
};

export default function TheAscentPage() {
  return (
    <main className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className={styles.hero} aria-labelledby="ascent-title">
        <Image
          className={styles.heroImage}
          src={summit.image.src}
          alt=""
          fill
          priority
          fetchPriority="high"
          quality={78}
          sizes="100vw"
        />
        <div className={styles.wrap}>
          <div className={styles.heroContent}>
            <p className={styles.eyebrow}>
              <strong>Flagship collection</strong> · 10 works · Foundation to
              Source
            </p>
            <h1 id="ascent-title" className={styles.title}>
              The Ascent
            </h1>
            <p className={styles.lede}>
              Ten Guardians rendered in liquid glass, one for each Gate of
              Arcanea. Each portrait holds what its Gate asks of you, and each
              Gate opens the next. Start at the ground. The light gets brighter
              as you climb.
            </p>
            <div className={styles.actions}>
              <a
                className={`${styles.action} ${styles.primary}`}
                href="#gate-01"
              >
                Begin at Foundation
              </a>
              <Link className={styles.action} href="/gallery/guardians">
                Full Guardian archive
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className={styles.wrap}>
        <ol className={styles.climb} aria-label="The ten Gates, in order">
          {ASCENT_WORKS.map((work) => (
            <li
              key={work.slug}
              id={`gate-${String(work.order).padStart(2, "0")}`}
              className={styles.plate}
              style={glowStyle(work.element)}
            >
              <Link
                className={styles.plateLink}
                href={`${ASCENT_PATH}/${work.slug}`}
              >
                <div className={styles.plateMedia}>
                  <Image
                    className={styles.plateImage}
                    src={work.image.src}
                    alt={work.image.alt}
                    fill
                    quality={78}
                    sizes="(max-width: 860px) 100vw, 60vw"
                  />
                </div>
                <div className={`${styles.glass} ${styles.plateCaption}`}>
                  <p className={styles.gateLabel}>
                    {gateLabel(work.order)} <span>{work.gate}</span>
                  </p>
                  <h2 className={styles.plateName} translate="no">
                    {work.guardian}
                  </h2>
                  <p className={styles.plateLine}>{work.line}</p>
                  <p className={styles.plateMeta}>
                    {work.domain} · {work.element} · Bonded to {work.godbeast}
                  </p>
                  <span className={styles.plateCta}>
                    View the work <ArrowIcon />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      </div>

      <section className={styles.summit} aria-labelledby="summit-title">
        <div className={styles.wrap}>
          <p className={styles.eyebrow}>
            <strong>Source reached</strong> · 10 of 10
          </p>
          <h2 id="summit-title" className={styles.summitTitle}>
            Every Gate you opened is still open.
          </h2>
          <div className={styles.actions}>
            <Link className={styles.action} href="/gallery/guardians">
              Explore all Guardian artwork
            </Link>
            <Link className={styles.action} href="/gallery">
              Back to the gallery
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
