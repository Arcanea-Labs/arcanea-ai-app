import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  GALLERIES_OF_HOPE,
  isGalleriesOfHopeVisible,
} from "@/lib/visual-encyclopedia/galleries-of-hope";
import { HopeGallery } from "./hope-gallery";
import styles from "./galleries-of-hope.module.css";

export const metadata: Metadata = {
  title: "Galleries of Hope | Arcanea",
  description:
    "Twelve original characters across six biotopes of Arcanea in 2126, each with a story, a fear overcome and a proposed edition.",
  alternates: { canonical: "/gallery/galleries-of-hope" },
};

export default function GalleriesOfHopePage() {
  if (!isGalleriesOfHopeVisible(GALLERIES_OF_HOPE, process.env.VERCEL_ENV))
    notFound();
  const c = GALLERIES_OF_HOPE;
  const preview = c.releaseState !== "published";
  return (
    <div className={styles.page}>
      {preview && (
        <p className={styles.banner} role="note">
          Character studies · Artwork pending. {process.env.VERCEL_ENV === "preview" && (
            <><a href="/gallery/galleries-of-hope/what-the-bridge-held">What the Bridge Held ↗</a>{" · "}
            <a href="/gallery/galleries-of-hope/a-place-at-the-table">A Place at the Table ↗</a></>
          )}
        </p>
      )}
      <header className={styles.header}>
        <Link href="/gallery">Visual encyclopedia</Link>
        <p className={styles.eyebrow}>Arcanea / Year {c.year} / Original proposals</p>
        <h1>{c.title}</h1>
        <p className={styles.lede}>
          Twelve lives a century from now, each holding one hope and one fear
          they are learning to carry.
        </p>
        <p>
          Walk six rooms. Meet a ferrywoman, a gardener who forgets, a fox that
          restarts fires, a machine that becomes a shelter. Numbered editions are proposed, and every story ends with a door left open for you
          to continue.
        </p>
      </header>
      <div className={styles.wrap}>
        <HopeGallery />
      </div>
      <footer className={styles.footer}>
        <h2>How to read this gallery</h2>
        <p>{c.collectionNote}</p>
        <ul>
          {c.rarityTiers.map((t) => (
            <li key={t.id}>
              <strong>{t.label}</strong> ({t.editionSize === 1 ? "1 of 1" : `1 of ${t.editionSize}`}
              ): {t.note}
            </li>
          ))}
        </ul>
        <p>{c.rights}</p>
        <Link href="/gallery">Explore the visual encyclopedia</Link>
      </footer>
    </div>
  );
}
