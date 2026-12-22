import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  emblemPalette,
  emblemPath,
  emblemPaths,
  emblemViewBox,
  wordmarkPath,
  wordmarkViewBox,
  type EmblemColor,
} from "@arcanea/design-system/emblem";
import crystal from "@/assets/brand/arcanea-emblem-crystal.webp";
import gates from "@/assets/brand/arcanea-gates.webp";
import { DEFAULT_OG_IMAGES } from "@/lib/og-defaults";
import styles from "./brand.module.css";

const description =
  "The Arcanea emblem, wordmark and palette, with files to download and the few rules that keep them recognisable.";

export const metadata: Metadata = {
  title: "Brand",
  description,
  alternates: { canonical: "/brand" },
  openGraph: {
    title: "The Arcanea brand",
    description,
    url: "/brand",
    images: DEFAULT_OG_IMAGES,
  },
};

const FILES = "/brand/emblem";

const FINISHES: {
  name: string;
  use: string;
  color: EmblemColor;
  plate: EmblemColor;
}[] = [
  {
    name: "Champagne",
    use: "Navigation, icons, foil and engraving",
    color: "champagne",
    plate: "obsidian",
  },
  {
    name: "Ivory",
    use: "One colour on dark or on artwork",
    color: "ivory",
    plate: "sapphire",
  },
  {
    name: "Obsidian",
    use: "One colour on paper and light pages",
    color: "obsidian",
    plate: "ivory",
  },
];

const PALETTE: { name: string; color: EmblemColor; role: string }[] = [
  { name: "Obsidian", color: "obsidian", role: "The ground" },
  { name: "Champagne", color: "champagne", role: "Metal and line" },
  { name: "Ivory", color: "ivory", role: "Paper and type" },
  { name: "Sapphire", color: "sapphire", role: "Light in the crystal" },
  { name: "Amethyst", color: "amethyst", role: "Shadow in the crystal" },
  { name: "Aether", color: "aether", role: "Living things" },
];

const SIZES = [16, 24, 32, 48, 72];

const RULES = [
  {
    title: "Give it room",
    body: "Keep a margin as tall as the centre gem on every side.",
  },
  {
    title: "Pick the finish by size",
    body: "Crystal from 40 pixels up. Below that, use a flat colour.",
  },
  {
    title: "Leave the shape alone",
    body: "No stretching, tilting, outlines, or swapping the gem for something else.",
  },
  {
    title: "Say what is yours",
    body: "Use the logo to credit or link to Arcanea. Do not use it as your own mark or to imply we made your work.",
  },
];

function Emblem({ color, size }: { color: EmblemColor; size?: number }) {
  return (
    <svg
      viewBox={emblemViewBox}
      width={size}
      height={size}
      fill={emblemPalette[color]}
      aria-hidden="true"
      focusable="false"
    >
      <path d={emblemPath} />
    </svg>
  );
}

export default function BrandPage() {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <Image
          src={gates}
          alt=""
          fill
          priority
          sizes="100vw"
          className={styles.heroArt}
        />
        <div className={styles.heroCopy}>
          <Image
            src={crystal}
            alt=""
            priority
            sizes="(max-width: 640px) 176px, 256px"
            className={styles.heroEmblem}
          />
          <h1>
            <span className="sr-only">The Arcanea brand</span>
            <svg
              viewBox={wordmarkViewBox}
              className={styles.wordmark}
              aria-hidden="true"
              focusable="false"
            >
              <path fillRule="evenodd" d={wordmarkPath} />
            </svg>
          </h1>
          <p>One emblem, one wordmark, six colours. Take the files you need.</p>
          <a
            className={styles.primary}
            href={`${FILES}/arcanea-logo-pack.zip`}
            download
          >
            Download the logo pack
          </a>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="finishes">
        <h2 id="finishes">Four finishes of the same shape</h2>
        <div className={styles.finishes}>
          <figure className={styles.crystal}>
            <Image
              src={crystal}
              alt="The emblem cut from blue crystal: a tall letter A between two crescents, with a gem at its centre"
              sizes="(max-width: 900px) 80vw, 480px"
            />
            <figcaption>
              <strong>Crystal</strong>
              <span>The signature. Covers, heroes, app icons</span>
              <a href={`${FILES}/arcanea-emblem-crystal.png`} download>
                Download PNG
              </a>
            </figcaption>
          </figure>
          {FINISHES.map(({ name, use, color, plate }) => (
            <figure
              key={name}
              className={styles.flat}
              style={{
                background: emblemPalette[plate],
                color: emblemPalette[color],
              }}
            >
              <Emblem color={color} />
              <figcaption>
                <strong>{name}</strong>
                <span>{use}</span>
                <a href={`${FILES}/arcanea-emblem-${color}.svg`} download>
                  Download SVG
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section
        className={`${styles.section} ${styles.geometry}`}
        aria-labelledby="geometry"
      >
        <svg
          viewBox="0 0 1024 1024"
          className={styles.drawing}
          role="img"
          aria-label="Construction drawing: the crescents sit on one circle, and the letter, gem and cradle share a centre line"
        >
          <g className={styles.guides}>
            <circle cx="512" cy="591" r="399" />
            <path d="M512 20V1004M66 640.9H958M66 66.5H958M66 952.3H958" />
          </g>
          <g className={styles.lines}>
            {Object.entries(emblemPaths).map(([name, d]) => (
              <path key={name} d={d} />
            ))}
          </g>
        </svg>
        <div>
          <h2 id="geometry">Drawn once, sharp at any size</h2>
          <p>
            Two crescents share one circle. The letter breaks through it, and
            the gem sits on the line where they meet. It still reads at 16
            pixels.
          </p>
          <ul className={styles.sizes} aria-label="The emblem at small sizes">
            {SIZES.map((size) => (
              <li key={size}>
                <Emblem color="champagne" size={size} />
                <span>{size}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="palette">
        <h2 id="palette">Six colours</h2>
        <ul className={styles.palette}>
          {PALETTE.map(({ name, color, role }) => (
            <li key={name}>
              <span
                className={styles.swatch}
                style={{ background: emblemPalette[color] }}
              />
              <strong>{name}</strong>
              <code>{emblemPalette[color]}</code>
              <span>{role}</span>
            </li>
          ))}
        </ul>
      </section>

      <section
        className={`${styles.section} ${styles.rules}`}
        aria-labelledby="rules"
      >
        <h2 id="rules">Four rules</h2>
        <dl>
          {RULES.map(({ title, body }) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{body}</dd>
            </div>
          ))}
        </dl>
        <p className={styles.exit}>
          Want to see it in use? <Link href="/gallery">Visit the gallery</Link>
        </p>
      </section>
    </div>
  );
}
