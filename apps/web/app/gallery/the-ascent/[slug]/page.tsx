import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  ASCENT_BY_SLUG,
  ASCENT_PATH,
  ASCENT_WORKS,
  ascentNeighbours,
  gateLabel,
} from "@/lib/gallery/the-ascent";
import { ArrowIcon, glowStyle } from "../ascent-ui";
import styles from "../the-ascent.module.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return ASCENT_WORKS.map((work) => ({ slug: work.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const work = ASCENT_BY_SLUG.get((await params).slug);
  if (!work) return { title: "Work not found" };
  const title = `${work.guardian}, ${work.gate} Gate · The Ascent`;
  const description = `${work.line} ${work.caption}`;
  return {
    title,
    description,
    alternates: { canonical: `${ASCENT_PATH}/${work.slug}` },
    openGraph: {
      title: `${work.guardian} · The Ascent`,
      description: work.line,
      type: "article",
      url: `${ASCENT_PATH}/${work.slug}`,
    },
    twitter: {
      card: "summary_large_image",
      title: `${work.guardian} · The Ascent`,
      description: work.line,
    },
  };
}

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.arcanea.ai";

export default async function AscentWorkPage({ params }: Props) {
  const work = ASCENT_BY_SLUG.get((await params).slug);
  if (!work) notFound();
  const { previous, next } = ascentNeighbours(work.slug);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "VisualArtwork",
      name: `${work.guardian}, Guardian of the ${work.gate} Gate`,
      description: work.caption,
      image: `${baseUrl}${work.image.src}`,
      url: `${baseUrl}${ASCENT_PATH}/${work.slug}`,
      artform: "Digital art",
      isPartOf: {
        "@type": "ImageGallery",
        name: "The Ascent",
        url: `${baseUrl}${ASCENT_PATH}`,
      },
      position: work.order,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Gallery",
          item: `${baseUrl}/gallery`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "The Ascent",
          item: `${baseUrl}${ASCENT_PATH}`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: work.guardian,
          item: `${baseUrl}${ASCENT_PATH}/${work.slug}`,
        },
      ],
    },
  ];

  return (
    <main
      className={`${styles.page} ${styles.detail}`}
      style={glowStyle(work.element)}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className={styles.wrap}>
        <nav aria-label="Breadcrumb">
          <ol className={styles.crumbs}>
            <li>
              <Link href="/gallery">Gallery</Link>
            </li>
            <li>
              <Link href={ASCENT_PATH}>The Ascent</Link>
            </li>
            <li aria-current="page">{work.guardian}</li>
          </ol>
        </nav>

        <div className={styles.detailMedia}>
          <Image
            src={work.image.src}
            alt={work.image.alt}
            fill
            priority
            fetchPriority="high"
            quality={82}
            sizes="(max-width: 1440px) 100vw, 1408px"
            style={{ objectFit: "cover" }}
          />
        </div>

        <div className={styles.detailBody}>
          <article className={`${styles.glass} ${styles.detailCopy}`}>
            <p className={styles.gateLabel}>
              {gateLabel(work.order)} of 10 <span>{work.gate}</span>
            </p>
            <h1 className={styles.detailTitle} translate="no">
              {work.guardian}
            </h1>
            <p className={styles.detailLine}>{work.line}</p>
            <p className={styles.detailCaption}>{work.caption}</p>
            <div className={styles.detailActions}>
              <Link
                className={styles.action}
                href={`${ASCENT_PATH}#gate-${String(work.order).padStart(2, "0")}`}
              >
                <ArrowIcon direction="left" /> Back to the climb
              </Link>
              <Link className={styles.action} href="/gallery/guardians">
                More {work.guardian} artwork
              </Link>
            </div>
          </article>

          <dl className={styles.facts}>
            <div className={styles.fact}>
              <dt>Gate</dt>
              <dd>{work.gate}</dd>
            </div>
            <div className={styles.fact}>
              <dt>Domain</dt>
              <dd>{work.domain}</dd>
            </div>
            <div className={styles.fact}>
              <dt>Element</dt>
              <dd>{work.element}</dd>
            </div>
            <div className={styles.fact}>
              <dt>Godbeast</dt>
              <dd>{work.godbeast}</dd>
            </div>
          </dl>
        </div>

        <nav className={styles.stepNav} aria-label="Neighbouring Gates">
          {previous && (
            <Link
              className={styles.navLink}
              href={`${ASCENT_PATH}/${previous.slug}`}
              rel="prev"
            >
              <span>
                Previous · {gateLabel(previous.order)} {previous.gate}
              </span>
              <strong>{previous.guardian}</strong>
            </Link>
          )}
          {next ? (
            <Link
              className={`${styles.navLink} ${styles.navNext}`}
              href={`${ASCENT_PATH}/${next.slug}`}
              rel="next"
            >
              <span>
                Next · {gateLabel(next.order)} {next.gate}
              </span>
              <strong>{next.guardian}</strong>
            </Link>
          ) : (
            <Link
              className={`${styles.navLink} ${styles.navNext}`}
              href={ASCENT_PATH}
            >
              <span>Source reached</span>
              <strong>Return to the climb</strong>
            </Link>
          )}
        </nav>
      </div>
    </main>
  );
}
