import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  GALLERIES_OF_HOPE,
  HOPE_BIOTOPE_BY_ID,
  editionLabel,
  fullHopePrompt,
  hopeOffer,
  isGalleriesOfHopeVisible,
} from "@/lib/visual-encyclopedia/galleries-of-hope";
import { HopePlate } from "../hope-plate";
import { CopyPrompt } from "../copy-prompt";
import styles from "../galleries-of-hope.module.css";

export function generateStaticParams() {
  return GALLERIES_OF_HOPE.characters.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const ch = GALLERIES_OF_HOPE.characters.find((x) => x.slug === slug);
  if (!ch) return {};
  return {
    title: `${ch.name} | Galleries of Hope | Arcanea`,
    description: ch.story.slice(0, 155),
    alternates: { canonical: `/gallery/galleries-of-hope/${ch.slug}` },
  };
}

export default async function HopeCharacterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const c = GALLERIES_OF_HOPE;
  if (!isGalleriesOfHopeVisible(c, process.env.VERCEL_ENV)) notFound();
  const index = c.characters.findIndex((x) => x.slug === slug);
  if (index < 0) notFound();
  const ch = c.characters[index];
  const prev =
    c.characters[(index + c.characters.length - 1) % c.characters.length];
  const next = c.characters[(index + 1) % c.characters.length];
  const biotope = HOPE_BIOTOPE_BY_ID.get(ch.biotopeId)!;
  const offer = hopeOffer(c, ch);
  return (
    <div className={styles.page}>
      <article className={styles.detail}>
        <nav aria-label="Breadcrumb" className={styles.crumbs}>
          <Link href="/gallery/galleries-of-hope">Galleries of Hope</Link>
          <span aria-hidden="true"> / </span>
          <span>{biotope.name}</span>
        </nav>
        <HopePlate
          asset={ch.asset}
          alt={ch.alt}
          palette={ch.palette}
          label="Prompt study / artwork pending"
          numeral={ch.id.replace("goh-", "")}
          priority
          sizes="(max-width: 960px) 100vw, 60vw"
        />
        <div className={styles.detailCopy}>
          <p className={styles.eyebrow}>
            {ch.kind} / {biotope.element} / {editionLabel(c, ch.rarity)}
          </p>
          <h1>{ch.name}</h1>
          <p className={styles.hope}>Hope: {ch.hope}</p>
          <p>{ch.story}</p>
          <h2>The fear they carry</h2>
          <p>{ch.insecurity}</p>
          <h2>A door left open</h2>
          <p>{ch.storySeed}</p>
          <p className={styles.note}>
            Owners will be able to continue this story with the Arcanea Author
            tools. The terms are being finalised and nothing here is for sale
            yet.
          </p>
          <dl className={styles.facts}>
            <dt>Edition</dt>
            <dd>{editionLabel(c, ch.rarity)}</dd>
            <dt>Availability</dt>
            <dd>
              {offer.status === "not-for-sale"
                ? "Not yet available"
                : "Available"}
            </dd>
            <dt>Provenance</dt>
            <dd>
              {ch.asset
                ? `${ch.asset.generator} ${ch.asset.generatorVersion}, generated ${ch.asset.generatedOn}, approved by ${ch.asset.approval.reviewer}`
                : "Prompt study. Artwork not yet generated or approved."}
            </dd>
            <dt>Camera</dt>
            <dd>{ch.camera}</dd>
          </dl>
          <CopyPrompt prompt={fullHopePrompt(c, ch.prompt)} label={ch.name} />
        </div>
        <nav className={styles.pager} aria-label="Other characters">
          <Link href={`/gallery/galleries-of-hope/${prev.slug}`}>
            Previous: {prev.name}
          </Link>
          <Link href={`/gallery/galleries-of-hope/${next.slug}`}>
            Next: {next.name}
          </Link>
        </nav>
      </article>
    </div>
  );
}
