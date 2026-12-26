"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  GALLERIES_OF_HOPE,
  editionLabel,
  filterHopeCharacters,
  type HopeKind,
} from "@/lib/visual-encyclopedia/galleries-of-hope";
import { HopePlate } from "./hope-plate";
import styles from "./galleries-of-hope.module.css";

const KINDS: Array<HopeKind | "all"> = [
  "all",
  "Inhabitant",
  "Companion",
  "Animal",
  "Robot",
  "Morphmachine",
  "Cyborg",
  "Superhero",
];

/** Scroll reveals and plate parallax. Skipped entirely under reduced motion. */
function useHopeMotion(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let cancelled = false;
    let revert: (() => void) | undefined;
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils
          .toArray<HTMLElement>("[data-hope-reveal]", el)
          .forEach((node) => {
            gsap.fromTo(
              node,
              { autoAlpha: 0, y: 28 },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.9,
                ease: "power3.out",
                scrollTrigger: { trigger: node, start: "top 88%", once: true },
              },
            );
          });
        gsap.utils
          .toArray<HTMLElement>("[data-hope-parallax]", el)
          .forEach((node) => {
            gsap.fromTo(
              node,
              { yPercent: -4 },
              {
                yPercent: 4,
                ease: "none",
                scrollTrigger: {
                  trigger: node,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          });
      });
      revert = () => mm.revert();
    })();
    return () => {
      cancelled = true;
      revert?.();
    };
  }, [root]);
}

export function HopeGallery() {
  const c = GALLERIES_OF_HOPE;
  const root = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<HopeKind | "all">("all");
  useHopeMotion(root);

  const visible = useMemo(
    () =>
      new Set(filterHopeCharacters(c.characters, query, kind).map((x) => x.id)),
    [c.characters, query, kind],
  );

  return (
    <div ref={root}>
      <section className={styles.controls} aria-label="Find a character">
        <label>
          Find a hope, a fear or a creature
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try octopus, memory or rain"
          />
        </label>
        <label>
          Kind
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as HopeKind | "all")}
          >
            {KINDS.map((k) => (
              <option key={k} value={k}>
                {k === "all" ? "Everyone" : k}
              </option>
            ))}
          </select>
        </label>
        <p role="status">
          {visible.size} of {c.characters.length} characters
        </p>
      </section>

      {c.biotopes.map((b, bi) => {
        const members = c.characters.filter((x) => x.biotopeId === b.id);
        const shown = members.filter((x) => visible.has(x.id));
        if (shown.length === 0) return null;
        return (
          <section
            key={b.id}
            className={styles.room}
            aria-labelledby={`room-${b.id}`}
            style={
              {
                "--hope-a": b.palette[0],
                "--hope-b": b.palette[1],
                "--hope-c": b.palette[2],
              } as React.CSSProperties
            }
          >
            <header className={styles.roomHead} data-hope-reveal>
              <p className={styles.eyebrow}>
                Room {String(bi + 1).padStart(2, "0")} / {b.element} / Hope:{" "}
                {b.hope}
              </p>
              <h2 id={`room-${b.id}`}>{b.name}</h2>
              <p>{b.description}</p>
            </header>
            <div className={styles.keystone} data-hope-parallax-wrap>
              <div data-hope-parallax>
                <HopePlate
                  asset={b.keystone.asset ?? null}
                  alt={b.keystone.alt}
                  palette={b.palette}
                  label={`Keystone panorama / ${b.keystone.title} / ${editionLabel(c, "keystone")}`}
                  numeral={String(bi + 1).padStart(2, "0")}
                  wide
                  sizes="100vw"
                  priority={bi === 0}
                />
              </div>
            </div>
            <ul className={styles.cards}>
              {shown.map((ch) => (
                <li key={ch.id} className={styles.card} data-hope-reveal>
                  <Link
                    href={`/gallery/galleries-of-hope/${ch.slug}`}
                    className={styles.cardLink}
                  >
                    <HopePlate
                      asset={ch.asset}
                      alt={ch.alt}
                      palette={ch.palette}
                      label="Prompt study / artwork pending"
                      numeral={ch.id.replace("goh-", "")}
                    />
                    <p className={styles.eyebrow}>
                      {ch.kind} / {editionLabel(c, ch.rarity)}
                    </p>
                    <h3>{ch.name}</h3>
                    <p className={styles.hope}>Hope: {ch.hope}</p>
                    <p>{ch.insecurity}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {visible.size === 0 && (
        <p className={styles.empty}>
          No one matches that yet. Clear the search or choose Everyone.
        </p>
      )}
    </div>
  );
}
