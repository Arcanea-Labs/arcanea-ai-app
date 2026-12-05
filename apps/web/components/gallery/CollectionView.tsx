"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  buildCollectionJsonLd,
  getAdjacentWorks,
  getCollectionNavSummary,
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
  const [inspectSlug, setInspectSlug] = useState<string | null>(null);

  const visibleWorks = useMemo(
    () =>
      activeTag === "All"
        ? collection.works
        : collection.works.filter((work) => work.tags.includes(activeTag)),
    [collection, activeTag],
  );

  const navSummary = useMemo(() => getCollectionNavSummary(), []);
  const lightbox = useMemo(
    () => (inspectSlug ? getAdjacentWorks(collection, inspectSlug) : null),
    [collection, inspectSlug],
  );

  const stepLightbox = useCallback(
    (dir: "prev" | "next") => {
      if (!lightbox) return;
      setInspectSlug(
        dir === "prev" ? lightbox.previous.slug : lightbox.next.slug,
      );
    },
    [lightbox],
  );

  useEffect(() => {
    if (!lightbox) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setInspectSlug(null);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepLightbox("prev");
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        stepLightbox("next");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightbox, stepLightbox]);

  const jsonLd = useMemo(() => buildCollectionJsonLd(collection), [collection]);

  return (
    <section className={styles.root} aria-labelledby={`col-${collection.slug}`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav
        className={styles.switcherBar}
        aria-label="Genesis Season collections"
      >
        {navSummary.map((item) => (
          <Link
            key={item.slug}
            href={item.canonicalPath}
            className={`${styles.switcherLink} ${
              item.slug === collection.slug ? styles.switcherLinkActive : ""
            }`}
          >
            {item.title} ({item.workCount})
          </Link>
        ))}
      </nav>

      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>
            {collection.season} · {collection.works.length} works ·{" "}
            {collection.visualRevision}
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
              <div className={styles.cardActions}>
                <button
                  type="button"
                  className={styles.inspectBtn}
                  onClick={() => setInspectSlug(work.slug)}
                >
                  Quick inspect
                </button>
                <Link href={work.href} className={styles.workLink}>
                  Inspect work dossier
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      {lightbox && (
        <div
          className={styles.lightboxBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="collection-lightbox-title"
          onClick={() => setInspectSlug(null)}
        >
          <div
            className={styles.lightboxPanel}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.lightboxTop}>
              <div>
                <p className={styles.workMeta}>
                  {lightbox.index + 1} / {lightbox.total} ·{" "}
                  {lightbox.current.subtitle}
                </p>
                <h2 id="collection-lightbox-title" className={styles.workTitle}>
                  {lightbox.current.title}
                </h2>
              </div>

              <div className={styles.lightboxNav}>
                <button
                  type="button"
                  className={styles.lightboxBtn}
                  onClick={() => stepLightbox("prev")}
                >
                  ← Previous
                </button>
                <button
                  type="button"
                  className={styles.lightboxBtn}
                  onClick={() => stepLightbox("next")}
                >
                  Next →
                </button>
                <button
                  type="button"
                  className={styles.lightboxBtn}
                  onClick={() => setInspectSlug(null)}
                >
                  Close (Esc)
                </button>
              </div>
            </div>

            <div className={styles.lightboxMedia}>
              <Image
                src={lightbox.current.image.src}
                alt={lightbox.current.image.alt}
                width={lightbox.current.image.width}
                height={lightbox.current.image.height}
                sizes="(max-width: 1024px) 100vw, 960px"
                unoptimized={useUnoptimizedImg}
              />
            </div>

            <p className={styles.workCaption}>{lightbox.current.caption}</p>
            <div className={styles.cardActions}>
              <span className={styles.workMeta}>
                {collection.visualRevision}
              </span>
              <Link href={lightbox.current.href} className={styles.workLink}>
                Open dedicated dossier →
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
