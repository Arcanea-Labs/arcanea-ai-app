import Link from "next/link";
import { getCollectionNavSummary } from "@/lib/gallery/collection-registry";
import styles from "./collection-view.module.css";

export function CollectionRibbon() {
  const collections = getCollectionNavSummary();

  return (
    <section
      className={styles.ribbonSection}
      aria-labelledby="genesis-collection-ribbon"
    >
      <div className={styles.ribbonHeader}>
        <h2 id="genesis-collection-ribbon" className={styles.ribbonHeading}>
          Genesis Season Collections
        </h2>
        <span className={styles.ribbonCardMeta}>
          {collections.length} curated realms · Unified Registry
        </span>
      </div>

      <div className={styles.ribbonGrid}>
        {collections.map((item) => (
          <Link
            key={item.slug}
            href={item.canonicalPath}
            className={styles.ribbonCard}
          >
            <span className={styles.ribbonCardMeta}>
              {item.season} · {item.workCount}{" "}
              {item.workCount === 1 ? "work" : "works"}
            </span>
            <span className={styles.ribbonCardTitle}>{item.title}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
