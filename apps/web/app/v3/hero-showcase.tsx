/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions, @typescript-eslint/ban-ts-comment, @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-function-type, react-hooks/exhaustive-deps, react-hooks/set-state-in-effect, react-hooks/rules-of-hooks, react-hooks/purity, react-hooks/refs, react-hooks/static-components, react-hooks/immutability, react-hooks/preserve-manual-memoization, jsx-a11y/alt-text, @next/next/no-img-element, @next/next/no-html-link-for-pages, react/no-unescaped-entities */
"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { brand, guardianAccents } from "@arcanea/design-system";

// ---------------------------------------------------------------------------
// HeroShowcase — "Created in 30 seconds" specimen proof strip
// Grounded in Refero Lock: Alethia instrument tags [01]-[06] + Pryzm
// charcoal specimen frames with dark editorial scrims. Zero baked-in text.
// ---------------------------------------------------------------------------

const WIND_NEUTRAL = "var(--arc-text-primary)";

const CARDS = [
  {
    index: "01",
    type: "Portal",
    title: "Realm Gate",
    subtitle: "world graph · canon seed",
    elements: [brand.atlanteanTeal, brand.arcaneanGold, guardianAccents.lyria],
    gradient:
      "from-[var(--arc-brand-cosmic-blue)]/40 via-[var(--arc-brand-cosmic-blue)]/30 to-[var(--arc-brand-cosmic-blue)]/40",
    status: "Ready now",
    badge: "World OS",
    badgeColor: brand.atlanteanTeal,
    href: "/worlds/create",
    image: "/brand/arcanea-dashboard-hero-premium.png",
  },
  {
    index: "02",
    type: "Godbeast",
    title: "Draconis Bond",
    subtitle: "fire gate · scale system",
    elements: [guardianAccents.draconia, brand.arcaneanGold],
    gradient:
      "from-[var(--arc-fire)]/45 via-[var(--arc-brand-arcanean-gold)]/20 to-[var(--arc-cosmic-void)]/45",
    status: "Canon guide",
    badge: "Canon",
    badgeColor: brand.arcaneanGold,
    href: "/lore/godbeasts",
    image: "/guardians/v4/draconia-hero-v4.webp",
  },
  {
    index: "03",
    type: "Saga",
    title: "Dragon Rider",
    subtitle: "episodes · game loop",
    elements: [guardianAccents.draconia, brand.aquamarine, brand.arcaneanGold],
    gradient:
      "from-[var(--arc-fire)]/40 via-[var(--arc-brand-cosmic-blue)]/30 to-[var(--arc-brand-atlantean-teal)]/25",
    status: "Preview",
    badge: "Rider",
    badgeColor: brand.aquamarine,
    href: "/cinema-studio",
    image: "/images/books/heart-of-pyrathis-cover-v2.png",
  },
  {
    index: "04",
    type: "Canon",
    title: "Living Lore",
    subtitle: "rules · factions · memory",
    elements: [guardianAccents.lyria, WIND_NEUTRAL, brand.arcaneanGold],
    gradient:
      "from-[var(--arc-void)]/40 via-[var(--arc-brand-cosmic-blue)]/30 to-[var(--arc-brand-arcanean-gold)]/20",
    status: "Canon guide",
    badge: "Memory",
    badgeColor: brand.aquamarine,
    href: "/living-lore",
    image: "/guardians/v4/lyria-hero-v4.webp",
  },
  {
    index: "05",
    type: "Cinema",
    title: "Portal Trailer",
    subtitle: "Shot list · render prompts",
    elements: [brand.arcaneanGold, brand.atlanteanTeal],
    gradient:
      "from-[var(--arc-brand-cosmic-blue)]/50 via-[var(--arc-brand-atlantean-teal)]/30 to-[var(--arc-fire)]/40",
    status: "Preview",
    badge: "Cinematic",
    badgeColor: brand.arcaneanGold,
    href: "/cinema-studio",
    image: "/images/forge/sky/007-ironclad-airship.png",
  },
  {
    index: "06",
    type: "Agent OS",
    title: "Lab Handoff",
    subtitle: "tools · agents · context",
    elements: [brand.arcaneanGold, brand.aquamarine],
    gradient:
      "from-[var(--arc-brand-arcanean-gold)]/38 via-[var(--arc-cosmic-void)]/45 to-[var(--arc-brand-atlantean-teal)]/28",
    status: "Dev preview",
    badge: "Agent OS",
    badgeColor: brand.atlanteanTeal,
    href: "/mcp",
    image: "/images/forge/space/004-dreadnought-nebula.png",
  },
] as const;

function ShowcaseCard({ card }: { card: (typeof CARDS)[number] }) {
  return (
    <Link href={card.href} className="block h-full" data-showcase-card>
      {/* Hover lift is CSS only and is skipped under reduced motion. */}
      <div className="group relative h-full w-full rounded-2xl overflow-hidden cursor-pointer border border-white/[0.06] bg-white/[0.03] backdrop-blur-sm transition-[transform,border-color] duration-200 ease-out hover:border-white/[0.14] motion-safe:hover:-translate-y-1 motion-safe:active:scale-[0.99]">
        {/* Specimen art stage with dark editorial scrim */}
        <div
          className={`relative h-[168px] bg-gradient-to-br ${card.gradient} overflow-hidden`}
        >
          <Image
            src={card.image}
            alt={`${card.title} preview`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 320px"
            className="object-cover object-center opacity-85 transition-transform duration-700 motion-safe:group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[var(--arc-cosmic-void)]/75 via-transparent to-[var(--arc-cosmic-void)]/90" />
          {/* Instrument index + type label */}
          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded border border-white/[0.1] bg-[var(--arc-cosmic-void)]/75 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white/75 backdrop-blur-md">
            <span className="text-[var(--arc-brand-atlantean-teal)]">[{card.index}]</span>
            <span>{card.type}</span>
          </span>
          <span
            className="absolute right-3 top-3 rounded-full border px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.12em] leading-none backdrop-blur-md"
            style={{
              color: card.badgeColor,
              borderColor: `${card.badgeColor}40`,
              backgroundColor: "rgba(9, 9, 11, 0.72)",
            }}
          >
            {card.status}
          </span>
        </div>

        {/* Card info */}
        <div className="relative px-4 py-4">
          <p className="text-sm font-display font-semibold text-white/90 leading-tight mb-1.5">
            {card.title}
          </p>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {card.elements.length > 0 && (
                <div className="flex -space-x-0.5">
                  {card.elements.map((color, i) => (
                    <span
                      key={i}
                      className="w-2 h-2 rounded-full ring-1 ring-[var(--arc-cosmic-void)]/60"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              )}
              <span className="text-[11px] text-white/45 font-mono">
                {card.subtitle}
              </span>
            </div>
            <span
              className="inline-block rounded-full border px-2 py-0.5 text-[10px] font-mono uppercase tracking-[0.08em]"
              style={{
                color: card.badgeColor,
                borderColor: `${card.badgeColor}35`,
                backgroundColor: `${card.badgeColor}10`,
              }}
            >
              {card.badge}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function HeroShowcase() {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = gridRef.current;
    if (!root) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (disposed || !root) return;
        gsap.registerPlugin(ScrollTrigger);
        const mm = gsap.matchMedia();
        mm.add("(prefers-reduced-motion: no-preference)", () => {
          const cards = root.querySelectorAll<HTMLElement>("[data-showcase-card]");
          if (cards.length === 0) return;
          ScrollTrigger.batch(cards, {
            start: "top 92%",
            once: true,
            interval: 0.12,
            batchMax: 3,
            onEnter: (batch) =>
              gsap.from(batch, {
                y: 16,
                autoAlpha: 0.84,
                duration: 0.52,
                stagger: 0.06,
                ease: "power3.out",
                clearProps: "transform,opacity,visibility",
                overwrite: true,
              }),
          });
        });
        cleanup = () => mm.revert();
      },
    );

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return (
    <section className="relative py-16 md:py-20 px-6">
      {/* Section heading */}
      <p className="mb-10 text-center font-editorial text-xl italic leading-none text-white/45">
        Every prompt becomes a connected artifact
      </p>

      {/* Card strip */}
      <div
        ref={gridRef}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 items-stretch gap-5 max-w-5xl mx-auto"
      >
        {CARDS.map((card) => (
          <ShowcaseCard key={card.title} card={card} />
        ))}
      </div>

      {/* Caption */}
      <p className="text-center mt-10 text-sm text-white/35 font-body">
        Portals, godbeasts, dragon-rider sagas, cinema, and agent workflows
        share one creation layer.
      </p>
    </section>
  );
}
