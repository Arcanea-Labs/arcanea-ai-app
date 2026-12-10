import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CanonBadge,
  JsonLd,
  PageHead,
  SITE_URL,
  breadcrumbLd,
} from "@/components/universe/page-parts";
import { TrackedLink } from "@/components/universe/tracked-link";
import styles from "@/components/universe/universe.module.css";
import { GODBEASTS, getGodbeast, lede } from "@/lib/universe/canon";

export const dynamicParams = false;

export function generateStaticParams() {
  return GODBEASTS.map((godbeast) => ({ slug: godbeast.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const godbeast = getGodbeast(slug);
  if (!godbeast) return { title: "Godbeast not found" };
  const description = `${godbeast.name}, Godbeast of the ${godbeast.gate.name} Gate, bonded to ${godbeast.bondedGuardian.name}. ${lede(godbeast.groundedFunction, 1)}`;
  return {
    title: `${godbeast.name}, Godbeast of the ${godbeast.gate.name} Gate`,
    description,
    alternates: { canonical: `/lore/godbeasts/${godbeast.slug}` },
    openGraph: {
      title: `${godbeast.name} | Arcanea Godbeasts`,
      description,
      url: `${SITE_URL}/lore/godbeasts/${godbeast.slug}`,
    },
  };
}

export default async function GodbeastPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const godbeast = getGodbeast(slug);
  if (!godbeast) notFound();
  const { gate } = godbeast;

  return (
    <div className={`${styles.page} ${styles.accent}`} data-element={gate.element}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              name: `${godbeast.name}, Godbeast of the ${gate.name} Gate`,
              url: `${SITE_URL}/lore/godbeasts/${godbeast.slug}`,
              description: lede(godbeast.groundedFunction, 2),
              isPartOf: { "@type": "WebSite", name: "Arcanea", url: SITE_URL },
            },
            breadcrumbLd([
              { name: "Lore", path: "/lore" },
              { name: "Godbeasts", path: "/lore/godbeasts" },
              { name: godbeast.name, path: `/lore/godbeasts/${godbeast.slug}` },
            ]),
          ],
        }}
      />
      <PageHead
        crumbs={[
          { href: "/lore", label: "Lore" },
          { href: "/lore/godbeasts", label: "Godbeasts" },
          { label: godbeast.name },
        ]}
        eyebrow={`Godbeast · ${gate.name} Gate · ${gate.elementLabel}`}
        title={godbeast.name}
        badge={<CanonBadge tone="locked" label="Locked: name, Gate, bond" />}
        lede={`Bonded to ${godbeast.bondedGuardian.name}, keeper of the ${gate.name} Gate.`}
      />

      <section className={styles.section}>
        <div className={`${styles.wrap} ${styles.qa}`}>
          <div className={styles.wide}>
            <h2>What the record grounds</h2>
            <p className={styles.pull}>{godbeast.groundedFunction}</p>
          </div>
          <div>
            <h2>The Gate</h2>
            <p>
              {godbeast.name} stands with the{" "}
              <Link className={styles.link} href={`/lore/gates/${gate.slug}`}>
                {gate.name} Gate
              </Link>
              , which governs {gate.domain.toLowerCase()}.
            </p>
          </div>
          <div>
            <h2>The bond</h2>
            <p>
              Each Guardian has one bonded Godbeast. {godbeast.name} is{" "}
              {godbeast.bondedGuardian.name}&rsquo;s.
            </p>
          </div>
          <div className={styles.wide}>
            <p className={styles.openNote}>
              Arcanea has not decided what {godbeast.name} looks like. The
              record names what it does and whom it is bonded to, and leaves
              its form open.
            </p>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.wrap}>
          <div className={styles.actions} style={{ marginTop: 0 }}>
            <TrackedLink
              href={`/lore/gates/${gate.slug}`}
              cta={`godbeast_${godbeast.slug}`}
              location="godbeast_page"
              className={`${styles.btn} ${styles.btnPrimary}`}
            >
              Open the {gate.name} Gate
            </TrackedLink>
            <TrackedLink
              href="/lore/godbeasts"
              cta="all_godbeasts"
              location="godbeast_page"
              className={`${styles.btn} ${styles.btnGhost}`}
            >
              All Godbeasts
            </TrackedLink>
          </div>
        </div>
      </section>
    </div>
  );
}
