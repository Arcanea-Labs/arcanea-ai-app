import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  FIRSTLIGHT_CHARACTERS,
  publishedFirstlightAsset,
} from "@/lib/visual-encyclopedia/firstlight-02";
import styles from "./firstlight-02.module.css";

export function FirstlightFeature({ children }: { children?: ReactNode }) {
  const character = FIRSTLIGHT_CHARACTERS.find(
    (entry) => entry.slug === "seli",
  );
  const image = character && publishedFirstlightAsset(character, "hero");
  if (!image?.url) return null;
  return (
    <section
      className={styles.galleryFeature}
      aria-labelledby="kindred-feature-title"
    >
      <div className={styles.featureArt}>
        <Image
          src={image.url}
          alt="Seli drops water from a copper bell into a cup held by a child in a sunlit glasshouse."
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
        />
      </div>
      <div className={styles.featureCopy}>
        <p className={styles.eyebrow}>
          Firstlight 02 / Experimental character collection
        </p>
        <h2 id="kindred-feature-title">The Kindred Realms</h2>
        <p>
          Seli carries a raincloud inside a body of sea glass. Its copper bell
          rings when the weather turns. Meet the other nine characters through
          their stories, painted scenes and reference sheets.
        </p>
        <Link className={styles.primary} href="/gallery/firstlight-02">
          Meet the cast and play the trial
        </Link>
        {children}
      </div>
    </section>
  );
}
