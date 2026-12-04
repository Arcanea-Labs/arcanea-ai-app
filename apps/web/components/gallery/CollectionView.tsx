"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  buildCollectionJsonLd,
  type ArcaneaCollection,
} from "@/lib/gallery/collection-registry";
import styles from "./collection-view.module.css";

interface CollectionViewProps {
  collection: ArcaneaCollection;
  useUnoptimizedImg?: boolean;
}

export function CollectionView({
  collection,
  useUnoptimizedImg = false,
}: CollectionViewProps) {
  const tags = useMemo(() => {
    const all = new Set<string>(["All"]);
    for (const work of collection.works) {
      for (const tag of work.tags) all.add(tag);
    }
    return [...all];
  }, [collection]);

  const [activeTag, setActiveTag] = useState<string>("All");

  const visibleWorks = useMemo(
    () =>
      activeTag === "All"
        ? collection.works
        : collection.works.filter((work) => work.tags.includes(activeTag)),
    [collection, activeTag],
  );

  const jsonLd = useMemo(() => buildCollectionJsonLd(collection), [collection]);

  return (
    <section className={styles.root} aria-labelledby={`col-${collection.slug}`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>
            {collection.season} · {collection.works.length} works ·{" "}
            {collection.loreCanonSource}
          </p>
          <h1 id={`col-${collection.slug}`} className={styles.title}>
            {collection.title}
          </h1>
          <p className={styles.description}>{collection.description}</p>
        </div>

        <div
          className={styles.filters}
          role="group"
          aria-label={`Filter works in ${collection.title}`}
        >
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              className={styles.filterBtn}
              aria-pressed={activeTag === tag}
              onClick={() => setActiveTag(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      </header>

      <div className={styles.grid}>
        {visibleWorks.map((work) => (
          <article key={work.slug} className={styles.card}>
            <div className={styles.mediaBox}>
              {/* Uses standard responsive dimensions with full alt text and zero floating badge overlap */}
              <Image
                src={work.image.src}
                alt={work.image.alt}
                width={work.image.width}
                height={work.image.height}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                loading={work.order <= 3 ? "eager" : "lazy"}
                unoptimized={useUnoptimizedImg}
              />
            </div>
            <div className={styles.body}>
              <span className={styles.workMeta}>
                #{String(work.order).padStart(2, "0")} · {work.subtitle}
              </span>
              <h2 className={styles.workTitle}>{work.title}</h2>
              <p className={styles.workCaption}>{work.caption}</p>
              <Link href={work.href} className={styles.workLink}>
                Inspect work dossier
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
