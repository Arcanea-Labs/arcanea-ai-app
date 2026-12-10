import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SyntheticContentNotice } from "@/components/compliance/synthetic-content-notice";
import {
  CanonBadge,
  JsonLd,
  PageHead,
  SITE_URL,
  breadcrumbLd,
} from "@/components/universe/page-parts";
import { TrackedLink } from "@/components/universe/tracked-link";
import styles from "@/components/universe/universe.module.css";
import {
  WONDER_BY_SLUG,
  WONDER_ENTRIES,
} from "@/lib/visual-encyclopedia/weight-of-wonders";

const DESCRIPTION =
  "Six places along one river system, each kept by a guardian that works from an old definition of safety. Experimental Arcanea settings, open for stories.";

export const metadata: Metadata = {
  title: "Sanctuaries of the Weight of Wonders",
  description: DESCRIPTION,
  alternates: { canonical: "/sanctuaries" },
  openGraph: {
    title: "Sanctuaries of the Weight of Wonders | Arcanea",
    description: DESCRIPTION,
    url: `${SITE_URL}/sanctuaries`,
    images: [{ url: "/images/weight-of-wonders/storm-orchard.webp" }],
  },
};

export default function SanctuariesPage() {
  const places = WONDER_ENTRIES.filter((entry) => entry.kind === "dungeon");

  return (
    <div className={styles.page}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CollectionPage",
              name: "Sanctuaries of the Weight of Wonders",
              url: `${SITE_URL}/sanctuaries`,
              description: DESCRIPTION,
              mainEntity: {
                "@type": "ItemList",
                itemListElement: places.map((place, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  name: place.name,
                  url: `${SITE_URL}/gallery/weight-of-wonders/${place.slug}`,
                })),
              },
            },
            breadcrumbLd([
              { name: "Explore", path: "/explore" },
              { name: "Sanctuaries", path: "/sanctuaries" },
            ]),
          ],
        }}
      />
      <PageHead
        crumbs={[{ href: "/explore", label: "Explore" }, { label: "Sanctuaries" }]}
        eyebrow="Explore · Weight of Wonders"
        title="Places that survive by passing a cost downstream."
        badge={<CanonBadge tone="experimental" label="Experimental setting, not locked canon" />}
        lede="Follow one river through an orchard above the storm, an inhabited dam and a registry that keeps its refugees' names. Each place has a keeper, and each keeper has a reason."
      >
        <div className={styles.actions}>
          <TrackedLink
            href="/gallery/weight-of-wonders/storm-orchard"
            cta="open_storm_orchard"
            location="sanctuaries_head"
            className={`${styles.btn} ${styles.btnPrimary}`}
          >
            Start at the orchard
          </TrackedLink>
          <TrackedLink
            href="/gallery/weight-of-wonders"
            cta="open_collection"
            location="sanctuaries_head"
            className={`${styles.btn} ${styles.btnGhost}`}
          >
            See the whole collection
          </TrackedLink>
        </div>
      </PageHead>

      {places.map((place) => {
        const keeper = place.relatedSlug ? WONDER_BY_SLUG.get(place.relatedSlug) : undefined;
        const scene = place.sessionKit?.prompt;
        return (
          <section key={place.slug} className={styles.section} aria-labelledby={`place-${place.slug}`}>
            <div className={`${styles.wrap} ${styles.split}`}>
              <Link href={`/gallery/weight-of-wonders/${place.slug}`} aria-hidden="true" tabIndex={-1}>
                <Image
                  src={place.image.src}
                  alt={place.image.alt}
                  width={place.image.width}
                  height={place.image.height}
                  sizes="(max-width: 960px) 100vw, 55vw"
                  style={{ width: "100%", height: "auto", borderRadius: "0.5rem" }}
                />
              </Link>
              <div>
                <p className={styles.eyebrow}>{place.title}</p>
                <h2 id={`place-${place.slug}`} className={styles.h2}>
                  {place.name}
                </h2>
                <p className={styles.lede}>{place.summary}</p>
                {keeper ? (
                  <p className={styles.small}>
                    Keeper: <strong>{keeper.name}</strong>, {keeper.title}.
                  </p>
                ) : null}
                <div className={styles.actions}>
                  <TrackedLink
                    href={`/gallery/weight-of-wonders/${place.slug}`}
                    cta={`place_${place.slug}`}
                    location="sanctuaries_list"
                    className={`${styles.btn} ${styles.btnGhost}`}
                  >
                    Read about {place.name}
                  </TrackedLink>
                  {scene ? (
                    <TrackedLink
                      href={`/chat?prompt=${encodeURIComponent(scene)}`}
                      cta={`scene_${place.slug}`}
                      location="sanctuaries_list"
                      className={`${styles.btn} ${styles.btnGhost}`}
                    >
                      Write a scene here
                    </TrackedLink>
                  ) : null}
                </div>
              </div>
            </div>
          </section>
        );
      })}

      <section className={styles.section}>
        <div className={styles.wrap}>
          <SyntheticContentNotice medium="images and text" className={styles.small} />
        </div>
      </section>
    </div>
  );
}
