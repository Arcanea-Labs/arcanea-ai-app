"use client";

import dynamic from "next/dynamic";
import type { V3BelowFoldProps } from "@/app/v3/v3-below-fold";
import styles from "./universe.module.css";

// The builder funnel that used to open the home page. It loads after the
// universe, as one deferred chunk, exactly as it did before.
const V3BelowFold = dynamic(
  () => import("@/app/v3/v3-below-fold").then((mod) => mod.V3BelowFold),
  {
    ssr: false,
    loading: () => (
      <div className="w-full space-y-4 px-6 py-28">
        <div className="h-96 rounded-2xl bg-white/[0.02]" />
      </div>
    ),
  },
);

export function PlatformSection(props: V3BelowFoldProps) {
  return (
    <section className={styles.section} aria-labelledby="platform-title">
      <div className={styles.wrap}>
        <p className={styles.eyebrow}>For builders</p>
        <h2 id="platform-title" className={styles.h2}>
          The tools behind the universe are yours to use.
        </h2>
        <p className={styles.lede}>
          Worlds, agents and exports run on your own model keys, and every file
          leaves as Markdown.
        </p>
      </div>
      <V3BelowFold {...props} />
    </section>
  );
}
