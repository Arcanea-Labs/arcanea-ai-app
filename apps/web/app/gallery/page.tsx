import { VisualEncyclopedia } from "@/components/visual-encyclopedia/visual-encyclopedia";
import { getVisualEncyclopediaEntries } from "@/lib/visual-encyclopedia/publication";
import {
  CINEMA_USE_MAP,
  VISUAL_GRAPH_EDGES,
} from "@/lib/visual-encyclopedia/catalog";
import Link from "next/link";
import Image from "next/image";
import { CollectionRibbon } from "@/components/gallery/CollectionRibbon";
import { SOVEREIGN_DEPTHS } from "@/lib/visual-encyclopedia/sovereign-depths";
import { WONDER_BY_SLUG } from "@/lib/visual-encyclopedia/weight-of-wonders";
import styles from "./sovereign-depths/sovereign-depths.module.css";
import wonderStyles from "./weight-of-wonders/weight-of-wonders.module.css";
import {
  GALLERIES_OF_HOPE,
  isGalleriesOfHopeVisible,
} from "@/lib/visual-encyclopedia/galleries-of-hope";
import { FirstlightFeature } from "./firstlight-02/feature";
import {
  GENTLE_POWERS,
  isGentlePowersPublished,
} from "@/lib/visual-encyclopedia/gentle-powers";

export const revalidate = 300;

const hopeVisible = isGalleriesOfHopeVisible(
  GALLERIES_OF_HOPE,
  process.env.VERCEL_ENV,
);

export default async function GalleryPage() {
  const entries = await getVisualEncyclopediaEntries();
  const wonder = WONDER_BY_SLUG.get("orvess");

  return (
    <>
      <section
        className={`${styles.hero} ${styles.featured}`}
        aria-labelledby="featured-collection-title"
      >
        <Image
          className={styles.heroImage}
          src={SOVEREIGN_DEPTHS.dungeons[1].image.src}
          alt={SOVEREIGN_DEPTHS.dungeons[1].image.alt}
          fill
          priority
          unoptimized
          sizes="100vw"
        />
        <div className={styles.wrap}>
          <div className={styles.heroContent}>
            <p className={styles.eyebrow}>
              New collection / Worldbuilding concepts
            </p>
            <h2
              id="featured-collection-title"
              className={`${styles.title} ${styles.featuredTitle}`}
            >
              The Sovereign Depths
            </h2>
            <p className={styles.lede}>
              24 bosses. 12 extraordinary dungeons. Ancient power, living worlds
              and consequences that remain.
            </p>
            <div className={styles.actions}>
              <Link
                href="/gallery/sovereign-depths"
                className={`${styles.action} ${styles.primary}`}
              >
                Explore the cinematic collection
              </Link>
            </div>
          </div>
        </div>
      </section>
      {process.env.VERCEL_ENV === "preview" && (
        <section className={wonderStyles.galleryFeature} aria-labelledby="hope-2126">
          <div className={wonderStyles.galleryFeatureArt}>
            <Image className={wonderStyles.cardImage} src="/exhibitions/hope-2126/01.webp"
              alt="A flying ray carries a city over the sea while Ivara watches."
              fill unoptimized sizes="(max-width: 640px) 100vw, 50vw" />
          </div>
          <div className={wonderStyles.galleryFeatureCopy}>
            <p className={wonderStyles.eyebrow}>Arcanea 2126 · Exhibition preview</p>
            <h2 id="hope-2126">Galleries of Hope</h2>
            <p>Two exhibitions from a coastal city. Walk through four collections or follow an invitation to supper.</p>
            <a className={`${wonderStyles.action} ${wonderStyles.primary}`} href="/gallery/galleries-of-hope/what-the-bridge-held">
              What the Bridge Held
            </a>{" "}
            <a className={wonderStyles.action} href="/gallery/galleries-of-hope/a-place-at-the-table">
              A Place at the Table
            </a>
          </div>
        </section>
      )}
      <CollectionRibbon />
      <div className={styles.wrap}>
        <Link
          className={`${styles.action} ${styles.primary}`}
          href="/gallery/the-ascent"
        >
          New: The Ascent, ten Guardians in liquid glass
        </Link>
      </div>
      {hopeVisible && (
        <div className={styles.wrap}>
          <Link
            className={`${styles.action} ${styles.primary}`}
            href="/gallery/galleries-of-hope"
          >
            Galleries of Hope · Six biotopes
          </Link>
        </div>
      )}
      <FirstlightFeature />
      {isGentlePowersPublished(GENTLE_POWERS) && (
        <div className={styles.wrap}>
          <Link className={styles.action} href="/gallery/gentle-powers">
            The Gentle Powers — explore artwork and prompts
          </Link>
        </div>
      )}
      {wonder && (
        <section
          className={wonderStyles.galleryFeature}
          aria-labelledby="weight-of-wonders-feature"
        >
          <div className={wonderStyles.galleryFeatureArt}>
            <Image
              className={wonderStyles.cardImage}
              src={wonder.image.src}
              alt={wonder.image.alt}
              fill
              unoptimized
              sizes="(max-width: 640px) 100vw, 50vw"
            />
          </div>
          <div className={wonderStyles.galleryFeatureCopy}>
            <p className={wonderStyles.eyebrow}>
              EXPERIMENTAL / Twelve connected concepts
            </p>
            <h2 id="weight-of-wonders-feature">The Weight of Wonders</h2>
            <p>
              Follow water from a storm-bird&apos;s nesting ground through a
              living dam and into a registry where displaced people surrender
              their names for sanctuary.
            </p>
            <Link
              className={`${wonderStyles.action} ${wonderStyles.primary}`}
              href="/gallery/weight-of-wonders"
            >
              Explore the atlas and encounter desk
            </Link>
          </div>
        </section>
      )}
      <VisualEncyclopedia
        entries={entries}
        graphEdges={VISUAL_GRAPH_EDGES}
        cinema={CINEMA_USE_MAP}
      />
    </>
  );
}
