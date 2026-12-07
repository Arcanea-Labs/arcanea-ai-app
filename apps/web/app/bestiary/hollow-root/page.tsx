import type { Metadata } from "next";
import Link from "next/link";
import { recipes, specimens } from "./field-guide";
import { FieldTrial } from "./FieldTrial";
import styles from "./field.module.css";

export const metadata: Metadata = {
  title: "The Hollow Root | Bestiary field trials",
  description:
    "Read two encounters from the Dungeon Atlas, forge a field kit and test it underground.",
  alternates: {
    canonical: "/bestiary/hollow-root",
    types: { "application/json": "/bestiary/hollow-root/field-guide.json" },
  },
};

export default function HollowRoot() {
  return (
    <main className={styles.page}>
      <Link href="/bestiary" className={styles.back}>
        ← Bestiary of Creation
      </Link>
      <header className={styles.header}>
        <p className={styles.kicker}>Field guide · Foundation Gate</p>
        <h1>The Hollow Root</h1>
        <p>
          Read the ground. Choose what to carry. Test your equipment against two
          creatures of the Ironwood depths.
        </p>
      </header>
      <FieldTrial recipes={recipes} specimens={specimens} />
      <footer className={styles.foot}>
        Encounters from the Dungeon Atlas. Materials are staging lore. Equipment
        and outcomes belong to this playtest.{" "}
        <a href="/bestiary/hollow-root/field-guide.json">Field guide JSON</a>
      </footer>
    </main>
  );
}
