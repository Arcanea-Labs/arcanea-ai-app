/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions, @typescript-eslint/ban-ts-comment, @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-function-type, react-hooks/exhaustive-deps, react-hooks/set-state-in-effect, react-hooks/rules-of-hooks, react-hooks/purity, react-hooks/refs, react-hooks/static-components, react-hooks/immutability, react-hooks/preserve-manual-memoization, jsx-a11y/alt-text, @next/next/no-img-element, @next/next/no-html-link-for-pages, react/no-unescaped-entities */
"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import type { ReactNode } from "react";
import navLogo from "@/assets/brand/arcanea-mark.jpg";
import { HeroChatBox } from "./hero-chat-box";
import { trackCtaClick } from "@/lib/analytics/track";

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
          <div className="w-14 h-14 rounded-xl mx-auto mb-12 bg-white/[0.04] animate-pulse" />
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
// HERO — brand mark, one line, the chat box (TASTE.md Gate 5)
// ---------------------------------------------------------------------------

function HeroPortal() {
  // Server-rendered at full opacity: no entrance or scroll motion here, so the
  // H1 and chat box paint without JS.
  return (
    <section
      className="relative flex items-center justify-center overflow-hidden bg-[var(--arc-cosmic-void)] py-14 md:py-20"
      style={{ minHeight: "calc(92svh - var(--nav-h, 64px))" }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_30%,color-mix(in_srgb,var(--arc-brand-atlantean-teal)_11%,transparent),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-3xl px-5 sm:px-6">
        <div className="flex flex-col items-center text-center">
          <Image
            src={navLogo}
            alt=""
            width={56}
            height={56}
            sizes="56px"
            priority
            className="mb-7 h-14 w-14 rounded-2xl border border-white/[0.1] object-cover md:mb-9"
          />

          <h1 className="mb-5 text-balance font-display text-[clamp(2.5rem,7vw,5rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-white">
            Build a world that{" "}
            <span className="font-editorial font-normal italic tracking-[-0.02em] text-[var(--arc-brand-arcanean-gold)]">
              remembers.
            </span>
          </h1>

          <p className="mx-auto mb-8 max-w-xl text-balance text-base leading-relaxed text-white/70 md:mb-10 md:text-lg">
            Start with one sentence. Shape the laws, characters and places with
            AI specialists, save the world, and pick it up where you left it.
          </p>

          <div className="w-full">
            <HeroChatBox />
          </div>

          <p className="mt-8 flex flex-wrap items-center justify-center gap-x-5 text-[13px] text-white/60 md:mt-10">
            <a
              href="/skills"
              onClick={() =>
                trackCtaClick({ cta: "hero_skill_pack", location: "home_hero" })
              }
              className="inline-flex min-h-[44px] items-center rounded text-white/85 underline underline-offset-4 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--arc-brand-atlantean-teal)]"
            >
              Get the skill pack
            </a>
            <a
              href="/mcp"
              className="inline-flex min-h-[44px] items-center rounded text-white/85 underline underline-offset-4 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--arc-brand-atlantean-teal)]"
            >
              Install the MCP server
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Main V3 Content
// ---------------------------------------------------------------------------

export function V3Content({ showcase }: { showcase: ReactNode }) {
  return (
    <div className="overflow-x-clip">
      <HeroPortal />
      {showcase}
      <V3BelowFold />
    </div>
  );
}
