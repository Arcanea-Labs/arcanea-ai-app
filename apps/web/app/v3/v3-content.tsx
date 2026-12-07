/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions, @typescript-eslint/ban-ts-comment, @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-function-type, react-hooks/exhaustive-deps, react-hooks/set-state-in-effect, react-hooks/rules-of-hooks, react-hooks/purity, react-hooks/refs, react-hooks/static-components, react-hooks/immutability, react-hooks/preserve-manual-memoization, jsx-a11y/alt-text, @next/next/no-img-element, @next/next/no-html-link-for-pages, react/no-unescaped-entities */
"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef } from "react";
import navLogo from "@/assets/brand/arcanea-mark.jpg";
import type { V3BelowFoldProps } from "./v3-below-fold";
import { HeroShowcase } from "./hero-showcase";
import { HeroChatBox } from "./hero-chat-box";
import { SovereigntyBadge } from "@/components/premium/sovereignty-pillars";
import { NumberTicker } from "@/components/motion/number-ticker";
import { FACTS } from "@/lib/facts";
import { Sparkle, Diamond, Code, ShieldStar } from "@/lib/phosphor-icons";
import { PUBLIC_REPO_SUMMARY } from "@/lib/public-repo-registry";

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
// HERO — Minimal, Chat-First, Premium
// ---------------------------------------------------------------------------

function HeroPortal() {
  const heroRef = useRef<HTMLElement>(null);

  // GSAP 3.x subtle hero entrance guarded by performance.now() <= 450 and
  // prefers-reduced-motion. SSR renders at full opacity (opacity: 1) so LCP
  // never flashes or hides behind a pre-hydration trap.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.performance.now() > 450) return;

    const root = heroRef.current;
    if (!root) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    void import("gsap").then(({ gsap }) => {
      if (disposed || !root) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const items = root.querySelectorAll<HTMLElement>("[data-hero-arrive]");
        if (items.length === 0) return;
        gsap.fromTo(
          items,
          { y: 10, opacity: 0.92 },
          {
            y: 0,
            opacity: 1,
            duration: 0.52,
            stagger: 0.06,
            ease: "power3.out",
            clearProps: "transform,opacity",
            overwrite: "auto",
          },
        );
      });
      cleanup = () => mm.revert();
    });

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative flex items-center justify-center overflow-hidden py-14 md:py-20"
      style={{ minHeight: "calc(92svh - var(--nav-h, 64px))" }}
    >
      {/* Background: AI-lab dark glass void canvas with precision structural grid */}
      <div className="absolute inset-0 z-0 bg-[var(--arc-cosmic-void)]">
        {/* Subtle Atlantean Teal + Cosmic Blue radial illumination */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_24%,rgba(0,188,212,0.08)_0%,transparent_62%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_80%,rgba(13,71,161,0.06)_0%,transparent_68%)]" />

        {/* Fine engineering grid */}
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255, 255, 255, 0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.35) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-b from-[var(--arc-cosmic-void)]/40 via-transparent to-[var(--arc-cosmic-void)]" />
        <div className="absolute left-1/2 top-0 h-px w-[min(800px,90vw)] -translate-x-1/2 bg-gradient-to-r from-transparent via-[var(--arc-brand-atlantean-teal)]/35 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-3xl mx-auto px-5 sm:px-6">
        <div className="flex flex-col items-center text-center">
          {/* AI-Lab System Badge */}
          <div
            data-hero-arrive
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-1.5 text-[11px] font-mono tracking-[0.08em] text-[var(--arc-brand-atlantean-teal)] backdrop-blur-md"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--arc-brand-atlantean-teal)] animate-pulse" />
            <span>arcanea ai lab · world-graph runtime</span>
          </div>

          {/* Headline — Geist Sans AI-Lab Standard */}
          <h1
            data-hero-arrive
            className="text-[clamp(2.25rem,5.1vw,4.45rem)] font-sans font-semibold tracking-[-0.03em] leading-[1.04] mb-4 md:mb-5 text-white [text-wrap:balance]"
          >
            <span className="block">Build persistent world graphs</span>{" "}
            <span className="block text-white/60">with autonomous agents.</span>
          </h1>

          {/* Value prop */}
          <p
            data-hero-arrive
            className="max-w-2xl mx-auto text-base md:text-lg text-white/60 leading-relaxed mb-6 md:mb-8 font-sans"
          >
            Turn creative brief into a living intelligence graph. Lore,
            characters, relational physics, and multi-agent pipelines stay
            persistent across every run.
          </p>

          {/* Chat box */}
          <div data-hero-arrive className="w-full mb-5 md:mb-9">
            <HeroChatBox />
          </div>

          {/* Trust signals */}
          <div className="flex w-full max-w-full flex-nowrap items-center justify-start gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] sm:flex-wrap sm:justify-center sm:overflow-visible md:gap-3 [&::-webkit-scrollbar]:hidden">
            {[
              {
                Icon: ShieldStar,
                num: 0,
                suffix: "MIT",
                label: "MCP & skills",
                href: "https://www.npmjs.com/package/@arcanea/mcp-server",
                color: "var(--arc-void)",
                fixed: true,
              },
            ].map(({ Icon, num, suffix, label, href, color, fixed }, i) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/[0.07] bg-white/[0.04] px-3 py-1.5 backdrop-blur-sm transition-colors hover:border-white/[0.15]"
              >
                <Icon
                  size={11}
                  weight="duotone"
                  color={color}
                  className="opacity-70"
                />
                <span className="text-[11px] font-display font-semibold text-white/55">
                  {fixed ? (
                    num > 0 ? (
                      `${num}${suffix}`
                    ) : (
                      suffix || num
                    )
                  ) : (
                    <NumberTicker
                      value={num}
                      suffix={suffix}
                      delay={0.36 + i * 0.08}
                    />
                  )}
                </span>
                <span className="text-[10px] text-white/34 font-body">
                  {label}
                </span>
              </a>
            ))}
          </div>

          <div className="mt-4 flex flex-col items-center justify-center gap-2 text-[11px] text-white/35 sm:flex-row md:mt-5 md:gap-3">
            <SovereigntyBadge />
            <span className="hidden h-1 w-1 rounded-full bg-white/20 sm:block" />
            <span className="font-body">
              Your own model keys · exports in Markdown
            </span>
          </div>

          <div className="mt-6 hidden items-center gap-2 rounded-full border border-white/[0.06] bg-white/[0.025] px-3 py-2 backdrop-blur-md md:inline-flex">
            <Image
              src="/images/mascot/arcanea-welcoming.png"
              alt=""
              width={28}
              height={28}
              sizes="28px"
              className="object-contain"
            />
            <span className="text-[11px] text-white/35">
              Lumina routes the first brief to the right creation agents.
            </span>
          </div>
        </div>
      </div>

      {/* Scroll fade — bottom edge dissolves into below-fold */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[var(--arc-cosmic-void)] to-transparent pointer-events-none" />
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
}: V3BelowFoldProps) {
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

      <HeroShowcase />
      <V3BelowFold
        collectionsCount={collectionsCount}
        textsCount={textsCount}
        totalWords={totalWords}
      />
    </div>
  );
}
