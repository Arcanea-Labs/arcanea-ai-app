/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions, @typescript-eslint/ban-ts-comment, @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-function-type, react-hooks/exhaustive-deps, react-hooks/set-state-in-effect, react-hooks/rules-of-hooks, react-hooks/purity, react-hooks/refs, react-hooks/static-components, react-hooks/immutability, react-hooks/preserve-manual-memoization, jsx-a11y/alt-text, @next/next/no-img-element, @next/next/no-html-link-for-pages, react/no-unescaped-entities */
"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import threeGates from "@/assets/brand/arcanea-three-gates.webp";
import type { V3BelowFoldProps } from "./v3-below-fold";
import { HeroChatBox } from "./hero-chat-box";
import { trackCtaClick } from "@/lib/analytics/track";

// ---------------------------------------------------------------------------
// The chat box (imported above) is the hero's primary CTA, so it is
// server-rendered and paints without JS. It used to be client-only behind a
// skeleton.
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Lazy-load all below-fold sections as a single dynamic chunk.
// ---------------------------------------------------------------------------

const V3BelowFold = dynamic(
  () => import("./v3-below-fold").then((mod) => mod.V3BelowFold),
  {
    ssr: false,
    loading: () => (
      <div className="w-full space-y-4 px-6 py-28">
        <div className="h-96 motion-safe:animate-pulse bg-white/[0.02] rounded-2xl" />
        <div className="h-80 motion-safe:animate-pulse bg-white/[0.02] rounded-2xl" />
      </div>
    ),
  },
);

// ---------------------------------------------------------------------------
// Loading state
// ---------------------------------------------------------------------------

export function V3Loading() {
  return (
    <div className="min-h-screen">
      {/* Hero skeleton */}
      <div className="min-h-[100svh] flex items-center justify-center">
        <div className="w-full max-w-3xl mx-auto px-6 text-center">
          <div className="h-12 md:h-16 w-3/4 mx-auto rounded-lg bg-white/[0.03] motion-safe:animate-pulse mb-5" />
          <div className="h-5 w-2/3 mx-auto rounded bg-white/[0.02] motion-safe:animate-pulse mb-14" />
          <div className="h-14 w-full max-w-2xl mx-auto rounded-2xl bg-white/[0.025] motion-safe:animate-pulse" />
          <div className="flex justify-center gap-2 mt-5">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-10 w-28 rounded-full bg-white/[0.02] motion-safe:animate-pulse"
              />
            ))}
          </div>
        </div>
      </div>
      {/* Below-fold skeleton */}
      <div className="w-full space-y-4 px-6 py-28">
        <div className="h-96 motion-safe:animate-pulse bg-white/[0.02] rounded-2xl" />
        <div className="h-80 motion-safe:animate-pulse bg-white/[0.02] rounded-2xl" />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// HERO: what you make, the box to start, and three kinds of world to open.
// ---------------------------------------------------------------------------

/** Positions line up with the gates in the artwork from md up. */
const STARTING_POINTS = [
  {
    label: "Start with a sci-fi city",
    place: "md:left-[14%]",
    prompt:
      "A crowded city of glass towers where flying cars are normal and one engineer finds out who really runs the power grid.",
  },
  {
    label: "Start with a castle",
    place: "md:left-1/2",
    prompt:
      "A castle on a cliff above the clouds, a young queen on her first day, and three noble families who each want her throne.",
  },
  {
    label: "Start with a forest",
    place: "md:left-[82%]",
    prompt:
      "A deep forest where crystals grow like flowers, a small village that trades them, and a ranger who hears something new at night.",
  },
];

function HeroPortal() {
  // Server-rendered at full opacity, so the H1, chat box and artwork paint
  // without JS. The logo appears once, in the header.
  return (
    <section
      className="relative overflow-hidden bg-[var(--arc-cosmic-void)]"
      style={{ marginTop: "calc(var(--nav-h, 4rem) * -1)" }}
    >
      <div
        className="relative z-10 mx-auto flex max-w-6xl flex-col items-center px-5 text-center sm:px-6"
        style={{
          paddingTop: "calc(var(--nav-h, 4rem) + clamp(2.5rem, 7svh, 4.5rem))",
        }}
      >
        <h1 className="text-balance font-display text-[clamp(2.5rem,4.4vw,4.25rem)] font-medium leading-[1.05] tracking-[-0.035em] text-white">
          Create worlds, characters and stories
        </h1>
        <p className="mt-5 max-w-[38rem] text-balance text-base leading-relaxed text-white/80 md:text-lg">
          Describe an idea in one sentence. Arcanea drafts the characters,
          places and rules, then you edit, save and export.
        </p>
        <div className="mt-8 w-full">
          <HeroChatBox />
        </div>
      </div>

      <div className="relative -mt-10 md:-mt-16">
        <Image
          src={threeGates}
          alt="Three stone gates over still water, opening onto a sci-fi city, a castle in the clouds and a crystal forest"
          priority
          sizes="(max-width: 767px) 860px, 100vw"
          className="h-[30rem] w-full object-cover object-[48%_50%] [mask-image:linear-gradient(to_bottom,transparent,black_24%,black_86%,transparent)] md:h-auto md:max-h-[70rem]"
        />
        <nav
          aria-label="Start from an example"
          className="relative z-10 -mt-4 flex flex-col items-center gap-2 px-5 pb-12 md:static md:m-0 md:p-0"
        >
          {STARTING_POINTS.map(({ label, place, prompt }) => (
            <Link
              key={label}
              href={`/worlds/create?prompt=${encodeURIComponent(prompt)}`}
              onClick={() =>
                trackCtaClick({
                  cta: label.toLowerCase().replace(/[^a-z0-9]+/g, "_"),
                  location: "home_hero",
                })
              }
              className={`inline-flex border border-white/30 bg-[color-mix(in_srgb,var(--arc-emblem-obsidian)_82%,transparent)] backdrop-blur-md min-h-[44px] w-full max-w-xs items-center justify-center whitespace-nowrap rounded-full px-5 text-[15px] font-medium text-white transition-colors hover:text-[var(--arc-emblem-champagne)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--arc-emblem-champagne)] md:absolute md:top-[61%] md:w-auto md:-translate-x-1/2 ${place}`}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Main V3 Content
// ---------------------------------------------------------------------------

export function V3Content({
  collectionsCount,
  textsCount,
  totalWords,
  showcase,
}: V3BelowFoldProps & { showcase: ReactNode }) {
  return (
    <div className="overflow-x-clip">
      <HeroPortal />

      {/* Gradient line separator — teal center glow */}
      <div className="relative h-px mx-6 md:mx-auto md:max-w-4xl">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[120px] pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse, color-mix(in srgb, var(--arc-brand-atlantean-teal) 12%, transparent), transparent 70%)",
          }}
        />
      </div>

      {showcase}
      <V3BelowFold
        collectionsCount={collectionsCount}
        textsCount={textsCount}
        totalWords={totalWords}
      />
    </div>
  );
}
