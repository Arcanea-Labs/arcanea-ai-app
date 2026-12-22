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
  "Arcanea logo files, colors and usage rules for press, partners and anyone linking to Arcanea.";

export const metadata: Metadata = {
  title: "Brand",
  description,
  alternates: { canonical: "/brand" },
  openGraph: {
    title: "Arcanea brand resources",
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
    use: "For dark backgrounds and small sizes",
    color: "champagne",
    plate: "obsidian",
  },
  {
    name: "Ivory",
    use: "For photos and colored backgrounds",
    color: "ivory",
    plate: "amethyst",
  },
  {
    name: "Obsidian",
    use: "For light backgrounds and print",
    color: "obsidian",
    plate: "ivory",
  },
];

const PALETTE: { name: string; color: EmblemColor; role: string }[] = [
  { name: "Obsidian", color: "obsidian", role: "Backgrounds" },
  { name: "Champagne", color: "champagne", role: "Flat logo and fine lines" },
  { name: "Ivory", color: "ivory", role: "Text and light backgrounds" },
  { name: "Sapphire", color: "sapphire", role: "Crystal highlights" },
  { name: "Amethyst", color: "amethyst", role: "Crystal shadows" },
  { name: "Aether", color: "aether", role: "Accents" },
];

const FLAT_SIZES = [16, 24, 32];
const CRYSTAL_SIZES = [40, 72];

const LOCKUPS = [
  {
    name: "Horizontal lockup",
    file: "arcanea-lockup",
    width: 1104,
    height: 200,
  },
  { name: "Stacked lockup", file: "arcanea-stacked", width: 1000, height: 899 },
  { name: "Wordmark", file: "arcanea-wordmark", width: 1000, height: 119 },
];

const USAGE = [
  {
    title: "Do",
    items: [
      "Use the logo to refer to Arcanea or link to it.",
      "Pick the version that stands out most from its background.",
      "Keep your own name and logo more prominent than ours.",
    ],
  },
  {
    title: "Don't",
    items: [
      "Redraw, stretch, rotate or recolor the logo.",
      "Use it as your own logo, app icon or profile picture.",
      "Suggest that Arcanea made, sponsors or approves your work.",
    ],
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
            <span className="sr-only">Arcanea brand resources</span>
            <svg
              viewBox={wordmarkViewBox}
              className={styles.wordmark}
              aria-hidden="true"
              focusable="false"
            >
              <path fillRule="evenodd" d={wordmarkPath} />
            </svg>
          </h1>
          <p>
            Logo files, colors and usage rules for press, partners and anyone
            linking to Arcanea.
          </p>
          <a
            className={styles.primary}
            href={`${FILES}/arcanea-logo-pack.zip`}
            download
          >
            Download brand assets
          </a>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="finishes">
        <h2 id="finishes">Logo</h2>
        <p className={styles.intro}>
          A letter A between two crescents, with a gem at its center. Blue
          crystal is the primary version. The flat versions are for small sizes
          and single-color use.
        </p>
        <div className={styles.finishes}>
          <figure className={styles.crystal}>
            <Image
              src={crystal}
              alt="The Arcanea logo in blue crystal"
              sizes="(max-width: 900px) 80vw, 480px"
            />
            <figcaption>
              <strong>Crystal</strong>
              <span>Primary logo, 40 pixels and larger</span>
              <a href={`${FILES}/arcanea-emblem-crystal.png`} download>
                Download PNG<span className="sr-only">, crystal logo</span>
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
                  <span className="sr-only">, {name.toLowerCase()} logo</span>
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
          viewBox="60 12 904 1004"
          className={styles.drawing}
          role="img"
          aria-label="Construction drawing: the crescents sit on one circle, and the letter, gem and cradle share a centre line"
        >
          <g className={styles.guides}>
            <circle cx="512" cy="609.6" r="398.6" />
            <path d="M512 20V1012M66 641.9H958M66 66.5H958M66 952.3H958" />
          </g>
          <g className={styles.lines}>
            {Object.entries(emblemPaths).map(([name, d]) => (
              <path key={name} d={d} />
            ))}
          </g>
        </svg>
        <div>
          <h2 id="geometry">Construction and size</h2>
          <p>
            Both crescents follow one circle, and the gem sits level with their
            notches. Use a flat version from 16 to 39 pixels and the crystal
            from 40 pixels up.
          </p>
          <ul className={styles.sizes} aria-label="Logo sizes in pixels">
            {FLAT_SIZES.map((size) => (
              <li key={size}>
                <Emblem color="champagne" size={size} />
                <span>{size}</span>
              </li>
            ))}
            {CRYSTAL_SIZES.map((size) => (
              <li key={size}>
                <Image src={crystal} alt="" width={size} height={size} />
                <span>{size}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="lockups">
        <h2 id="lockups">Logo with name</h2>
        <p className={styles.intro}>
          Use one of these where people may not know Arcanea yet. The files are
          ivory, for dark backgrounds. The download also has them in champagne
          and obsidian.
        </p>
        <div className={styles.lockups}>
          {LOCKUPS.map(({ name, file, width, height }) => (
            <figure key={file}>
              <Image
                src={`${FILES}/${file}-ivory.svg`}
                alt=""
                width={width}
                height={height}
                unoptimized
              />
              <figcaption>
                <strong>{name}</strong>
                <a href={`${FILES}/${file}-ivory.svg`} download>
                  Download SVG
                  <span className="sr-only">, {name.toLowerCase()}</span>
                </a>
              </figcaption>
            </figure>
          ))}
          <figure>
            <svg
              viewBox="-180 -178 1384 1386"
              role="img"
              aria-label="Clear space: a margin one gem tall on each side of the emblem"
            >
              <g className={styles.guides}>
                <rect x="113" y="67" width="798" height="897" />
                <rect
                  x="-128"
                  y="-174"
                  width="1280"
                  height="1379"
                  strokeDasharray="14 12"
                />
              </g>
              <path d={emblemPath} fill={emblemPalette.ivory} />
              <g fill={emblemPalette.champagne}>
                <path d={emblemPaths.gem} transform="translate(0 -692)" />
                <path d={emblemPaths.gem} transform="translate(0 445)" />
                <path d={emblemPaths.gem} transform="translate(-519 -124)" />
                <path d={emblemPaths.gem} transform="translate(519 -124)" />
              </g>
            </svg>
            <figcaption>
              <strong>Clear space</strong>
              <span>Leave a margin as tall as the gem on every side</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="palette">
        <h2 id="palette">Colors</h2>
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

      <section className={styles.section} aria-labelledby="usage">
        <h2 id="usage">Usage</h2>
        <div className={styles.usage}>
          {USAGE.map(({ title, items }) => (
            <div key={title}>
              <h3>{title}</h3>
              <ul>
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h3>Name</h3>
            <p>
              Write Arcanea as one word with a capital A. It needs no trademark
              symbol.
            </p>
          </div>
          <div>
            <h3>Ownership</h3>
            <p>
              The name and logo belong to Arcanea. The{" "}
              <Link href="/terms">terms</Link> cover any use not listed here.
            </p>
          </div>
        </div>
        <p className={styles.exit}>
          <Link href="/gallery">Browse the gallery</Link>
        </p>
      </section>
    </div>
  );
}
