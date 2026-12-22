/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions, @typescript-eslint/ban-ts-comment, @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-function-type, react-hooks/exhaustive-deps, react-hooks/set-state-in-effect, react-hooks/rules-of-hooks, react-hooks/purity, react-hooks/refs, react-hooks/static-components, react-hooks/immutability, react-hooks/preserve-manual-memoization, jsx-a11y/alt-text, @next/next/no-img-element, @next/next/no-html-link-for-pages, react/no-unescaped-entities */
"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import type { ReactNode } from "react";
import crystal from "@/assets/brand/arcanea-emblem-crystal.webp";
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
        <div className="h-96 animate-pulse bg-white/[0.02] rounded-2xl" />
        <div className="h-80 animate-pulse bg-white/[0.02] rounded-2xl" />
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
          <div className="mx-auto mb-6 h-[clamp(7.5rem,25svh,14.5rem)]" />
          <div className="h-12 md:h-16 w-3/4 mx-auto rounded-lg bg-white/[0.03] animate-pulse mb-5" />
          <div className="h-5 w-2/3 mx-auto rounded bg-white/[0.02] animate-pulse mb-14" />
          <div className="h-14 w-full max-w-2xl mx-auto rounded-2xl bg-white/[0.025] animate-pulse" />
          <div className="flex justify-center gap-2 mt-5">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-10 w-28 rounded-full bg-white/[0.02] animate-pulse"
              />
            ))}
          </div>
        </div>
      </div>
      {/* Below-fold skeleton */}
      <div className="w-full space-y-4 px-6 py-28">
        <div className="h-96 animate-pulse bg-white/[0.02] rounded-2xl" />
        <div className="h-80 animate-pulse bg-white/[0.02] rounded-2xl" />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// HERO: the crystal emblem lights the page; the chat box is the action.
// ---------------------------------------------------------------------------

const quietLink =
  "inline-flex min-h-[44px] items-center rounded text-white/85 underline underline-offset-4 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--arc-emblem-champagne)]";

function HeroPortal() {
  // Server-rendered at full opacity, so the emblem, H1 and chat box paint
  // without JS.
  return (
    <section
      className="relative flex items-center justify-center overflow-hidden bg-[var(--arc-cosmic-void)] pb-12 md:pb-16"
      style={{
        minHeight: "92svh",
        // Runs under the transparent header so the light has no edge.
        marginTop: "calc(var(--nav-h, 4rem) * -1)",
        paddingTop: "calc(var(--nav-h, 4rem) + 1.5rem)",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_62%_at_50%_22%,color-mix(in_srgb,var(--arc-emblem-sapphire)_30%,transparent),color-mix(in_srgb,var(--arc-emblem-amethyst)_9%,transparent)_48%,transparent_100%)]"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center px-5 text-center sm:px-6">
        <Image
          src={crystal}
          alt=""
          priority
          sizes="(max-width: 640px) 200px, 232px"
          className="h-[clamp(7.5rem,25svh,14.5rem)] w-auto"
        />

        <h1 className="mt-6 text-balance font-display text-[clamp(2.375rem,5vw,4.25rem)] font-medium leading-[1.04] tracking-[-0.035em] text-white">
          Build a world that remembers.
        </h1>

        <p className="mt-4 max-w-xl text-balance text-base leading-relaxed text-white/75 md:text-lg">
          Start with one sentence. Shape its laws, characters and places with AI
          specialists, save it, and pick it up where you left it.
        </p>

        <div className="mt-8 w-full">
          <HeroChatBox />
        </div>

        <p className="mt-6 flex flex-wrap items-center justify-center gap-x-5 text-[13px]">
          <a
            href="/skills"
            onClick={() =>
              trackCtaClick({ cta: "hero_skill_pack", location: "home_hero" })
            }
            className={quietLink}
          >
            Get the skill pack
          </a>
          <a href="/mcp" className={quietLink}>
            Install the MCP server
          </a>
        </p>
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
