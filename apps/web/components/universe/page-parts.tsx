import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./universe.module.css";

export const SITE_URL = "https://www.arcanea.ai";

export type CanonTone = "locked" | "staging" | "experimental";

const TONE_LABEL: Record<CanonTone, string> = {
  locked: "Locked canon",
  staging: "Staging canon",
  experimental: "Experimental",
};

export function CanonBadge({ tone, label }: { tone: CanonTone; label?: string }) {
  return (
    <span className={styles.badge} data-tone={tone}>
      {label ?? TONE_LABEL[tone]}
    </span>
  );
}

export interface Crumb {
  href?: string;
  label: string;
}

export function PageHead({
  eyebrow,
  title,
  lede,
  crumbs,
  badge,
  children,
}: {
  eyebrow?: string;
  title: string;
  lede?: string;
  crumbs?: Crumb[];
  badge?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className={`${styles.wrap} ${styles.pageHead}`}>
      {crumbs ? (
        <nav aria-label="Breadcrumb" className={styles.crumbs}>
          {crumbs.map((crumb, index) => (
            <span key={crumb.label}>
              {index > 0 ? " / " : null}
              {crumb.href ? <Link href={crumb.href}>{crumb.label}</Link> : crumb.label}
            </span>
          ))}
        </nav>
      ) : null}
      {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
      <h1 className={styles.h1}>{title}</h1>
      {badge ? <div style={{ marginTop: "1.25rem" }}>{badge}</div> : null}
      {lede ? <p className={styles.lede}>{lede}</p> : null}
      {children}
    </header>
  );
}

/** Serialises JSON-LD for a script tag. `<` is escaped so content cannot close the tag. */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}
