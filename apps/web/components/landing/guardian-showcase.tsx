/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions, @typescript-eslint/ban-ts-comment, @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-function-type, react-hooks/exhaustive-deps, react-hooks/set-state-in-effect, react-hooks/rules-of-hooks, react-hooks/purity, react-hooks/refs, react-hooks/static-components, react-hooks/immutability, react-hooks/preserve-manual-memoization, jsx-a11y/alt-text, @next/next/no-img-element, @next/next/no-html-link-for-pages, react/no-unescaped-entities */
"use client";

import { m, useInView } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ArrowRight, ArrowUpRight } from "@/lib/phosphor-icons";
import { GlowCard } from "@/components/ui/glow-card";
import { guardianAccents } from "@arcanea/design-system";

interface Guardian {
  name: string;
  gate: string;
  quote: string;
  image: string;
  glowColor: string;
  accentHex: string;
}

// Portraits without generation labels baked into the artwork.
const FEATURED_GUARDIANS: Guardian[] = [
  {
    name: "Lyssandria",
    gate: "Foundation",
    quote: "Build the foundation first. Everything else is architecture.",
    image: "/guardians/v3/lyssandria-hero-v3.webp",
    glowColor: "rgba(0, 188, 212, 0.18)",
    accentHex: guardianAccents.lyssandria,
  },
  {
    name: "Maylinn",
    gate: "Heart",
    quote: "What you create with love will outlast everything made from fear.",
    image: "/guardians/v3/maylinn-hero-v3.webp",
    glowColor: "rgba(34, 197, 94, 0.18)",
    accentHex: guardianAccents.maylinn,
  },
  {
    name: "Alera",
    gate: "Voice",
    quote: "Speak it true.",
    image: "/guardians/v3/alera-hero-v3.webp",
    glowColor: "rgba(255, 215, 0, 0.15)",
    accentHex: guardianAccents.alera,
  },
  {
    name: "Shinkami",
    gate: "Source",
    quote: "You are not the vessel. You are the water and the pouring.",
    image: "/guardians/v3/shinkami-hero-v3.webp",
    glowColor: "rgba(255, 215, 0, 0.15)",
    accentHex: guardianAccents.shinkamiShowcase,
  },
];

export function GuardianShowcase() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section ref={ref} className="py-24 md:py-36 relative overflow-hidden">
      {/* Cinematic atmosphere */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[600px] bg-[radial-gradient(ellipse,rgba(0,188,212,0.05),transparent_55%)] pointer-events-none" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 60% 40% at 50% 50%, rgba(13,71,161,0.05) 0%, transparent 60%)",
          }}
        />
      </div>

      <div className="max-w-6xl mx-auto px-6">
        <m.div
          className="flex items-end justify-between mb-14"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <div>
            <h2 className="text-3xl md:text-5xl font-display font-bold tracking-tight">
              Ten Guardians hold up our own world
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/60 md:text-lg">
              Arcanea is a world too. Each Guardian keeps one of its ten Gates,
              from Foundation to Source.
            </p>
          </div>
          <Link
            href="/lore/guardians"
            className="hidden md:inline-flex items-center gap-2 text-sm text-white/65 hover:text-white transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--arc-brand-atlantean-teal)]"
          >
            View all ten <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </m.div>

        <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
          {FEATURED_GUARDIANS.map((g, i) => (
            <m.div
              key={g.name}
              className="group"
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: i * 0.08 }}
            >
              <Link
                href="/lore/guardians"
                className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--arc-brand-atlantean-teal)]"
              >
                <GlowCard
                  glass="none"
                  glowColor={g.glowColor}
                  glowSize={320}
                  className="card-3d border border-white/[0.08] hover:border-white/[0.20] transition-[border-color] duration-300"
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-2xl">
                    <Image
                      src={g.image}
                      alt={g.name}
                      fill
                      className="object-cover object-[center_40%] transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
                      sizes="(max-width: 1024px) 50vw, 25vw"
                    />
                    {/* Top gradient to mask infographic labels */}
                    <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-transparent z-[1]" />
                    {/* Multi-gradient overlay for depth */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent z-[1]" />
                    {/* Accent color wash on hover */}
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      style={{
                        background: `linear-gradient(to top, ${g.accentHex}20, transparent 60%)`,
                      }}
                    />
                    {/* Iridescent shimmer on hover */}
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-[linear-gradient(135deg,rgba(0,188,212,0.04)_0%,rgba(13,71,161,0.04)_50%,rgba(0,137,123,0.02)_100%)]" />
                    {/* Content */}
                    <div className="absolute inset-x-0 bottom-0 z-[2] p-4 md:p-6">
                      <p
                        className="mb-1.5 text-[13px] font-medium"
                        style={{ color: g.accentHex }}
                      >
                        {g.gate} Gate
                      </p>
                      <h3 className="text-lg md:text-xl font-display font-bold mb-2">
                        {g.name}
                      </h3>
                      <p className="hidden text-sm leading-relaxed text-white/80 sm:block">
                        &ldquo;{g.quote}&rdquo;
                      </p>
                    </div>
                  </div>
                </GlowCard>
              </Link>
            </m.div>
          ))}
        </div>

        {/* Mobile link */}
        <div className="mt-8 md:hidden">
          <Link
            href="/lore/guardians"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm text-[var(--arc-brand-atlantean-teal)]"
          >
            View all Guardians <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
