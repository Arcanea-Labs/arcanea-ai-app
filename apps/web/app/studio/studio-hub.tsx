/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions, @typescript-eslint/ban-ts-comment, @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-function-type, react-hooks/exhaustive-deps, react-hooks/set-state-in-effect, react-hooks/rules-of-hooks, react-hooks/purity, react-hooks/refs, react-hooks/static-components, react-hooks/immutability, react-hooks/preserve-manual-memoization, jsx-a11y/alt-text, @next/next/no-img-element, @next/next/no-html-link-for-pages, react/no-unescaped-entities */
"use client";

import { useEffect, useRef } from "react";
import { LazyMotion, domAnimation } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import {
  SectionShell,
  SectionHeader,
  FeatureCard,
  FeatureIcon,
  StatCard,
  FloatingOrbs,
  ConnectedFlow,
  type FlowStep,
  IntegrationGrid,
  SovereigntyBadge,
  DropZone,
  StatusBadge,
  StatusNotice,
} from "@/components/premium";
import { SplitText } from "@/components/motion/split-text";
import { Reveal } from "@/components/motion/reveal";
import {
  FileText,
  User,
  ImageSquare,
  MusicNote,
  PencilSimple,
  GameController,
  Database,
  ArrowRight,
  MagnifyingGlass,
} from "@/lib/phosphor-icons";
import type { PhosphorIcon } from "@/lib/phosphor-icons";

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

const HERO_STATS = [
  { value: "12+", label: "Formats", color: "var(--arc-brand-atlantean-teal)" },
  { value: "6", label: "Sources", color: "var(--arc-brand-atlantean-teal)" },
  { value: "MD + JSONML", label: "Storage", color: "var(--arc-brand-arcanean-gold)" },
  { value: "pgvector", label: "Search", color: "var(--arc-brand-cosmic-blue)" },
];

const HERO_SPECIMENS = [
  {
    name: "Lyssandria",
    role: "Character",
    image: "/guardians/v4/lyssandria-hero-v4.webp",
  },
  {
    name: "Draconia",
    role: "Faction",
    image: "/guardians/v4/draconia-hero-v4.webp",
  },
  {
    name: "Lyria",
    role: "Lore",
    image: "/guardians/v4/lyria-hero-v4.webp",
  },
] as const;

const FLOW_STEPS: FlowStep[] = [
  {
    number: "01",
    title: "Ingest",
    body: "Drop in a PDF, a YouTube link, an Obsidian vault. Anything. The Studio accepts files, URLs, paste, and direct source pulls.",
    accent: "var(--arc-brand-atlantean-teal)",
  },
  {
    number: "02",
    title: "Classify",
    body: "The Studio auto-detects: is this a character? a location? a scene? a chapter? Type inference runs before a single byte is stored.",
    accent: "var(--arc-brand-atlantean-teal)",
  },
  {
    number: "03",
    title: "Store",
    body: "Written to Markdown and JSONML. Embedded with pgvector. Ready for semantic search across your entire world graph.",
    accent: "var(--arc-brand-arcanean-gold)",
  },
  {
    number: "04",
    title: "Connect",
    body: "Linked to your world graph. Referenced by your Luminors. Exported on demand in any open format. Yours to take anywhere.",
    accent: "var(--arc-brand-cosmic-blue)",
  },
];

interface TransformCard {
  icon: PhosphorIcon;
  title: string;
  body: string;
  color: string;
  delay: number;
}

const TRANSFORMS: TransformCard[] = [
  {
    icon: FileText,
    title: "Summarize",
    body: "Long doc to one-page brief with key characters, locations, and lore tagged automatically.",
    color: "var(--arc-brand-atlantean-teal)",
    delay: 0,
  },
  {
    icon: User,
    title: "Extract Characters",
    body: "Auto-identify everyone mentioned, pull their quotes, add them to your world roster.",
    color: "var(--arc-brand-arcanean-gold)",
    delay: 0.06,
  },
  {
    icon: ImageSquare,
    title: "Generate World Art",
    body: "From a text description to four generated images via Nano Banana 2. One prompt, four visions.",
    color: "var(--arc-brand-atlantean-teal)",
    delay: 0.12,
  },
  {
    icon: MusicNote,
    title: "Compose Soundtrack",
    body: "Scene description to Suno-generated track matching the vibe. Atmosphere becomes audio in seconds.",
    color: "var(--arc-fire)",
    delay: 0.18,
  },
  {
    icon: PencilSimple,
    title: "Translate to Scene",
    body: "Plot outline to full scene prose in your established voice. The Studio learns how you write.",
    color: "var(--arc-brand-atlantean-teal)",
    delay: 0.24,
  },
  {
    icon: GameController,
    title: "Map to Game Engine",
    body: "Character and location data to Unreal or Unity-ready asset JSON. Build and ship without re-keying.",
    color: "var(--arc-wind)",
    delay: 0.3,
  },
];

const STORAGE_GUARANTEES = [
  {
    title: "Markdown",
    body: "Every text asset written as portable .md. Frontmatter for metadata. Obsidian and Notion-compatible out of the box.",
    color: "var(--arc-brand-atlantean-teal)",
    delay: 0,
  },
  {
    title: "JSONML",
    body: "Structured content as JSON. SIS-compatible. Deterministic shape. Fully programmable — pipe it anywhere.",
    color: "var(--arc-brand-atlantean-teal)",
    delay: 0.08,
  },
  {
    title: "Open graph schema",
    body: "Your world exports as W3C-compatible linked data. Import into anything that speaks JSON-LD or RDF.",
    color: "var(--arc-brand-arcanean-gold)",
    delay: 0.16,
  },
  {
    title: "Your object storage",
    body: "Arweave, S3, Google Drive, Syncthing — bring your own backend. Arcanea never holds your data hostage.",
    color: "var(--arc-brand-cosmic-blue)",
    delay: 0.24,
  },
];

const SEMANTIC_QUERIES = [
  "What characters feel like Kael?",
  "Scenes set in underground locations",
  "Factions with ambiguous loyalties",
  "Chapters with unresolved conflict",
];

// ---------------------------------------------------------------------------
// StudioHub
// ---------------------------------------------------------------------------

export function StudioHub() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (disposed || !root) return;
        gsap.registerPlugin(ScrollTrigger);
        const mm = gsap.matchMedia();
        mm.add("(prefers-reduced-motion: no-preference)", () => {
          if (window.performance.now() <= 450) {
            const arriveEls = root.querySelectorAll<HTMLElement>("[data-studio-arrive]");
            if (arriveEls.length > 0) {
              gsap.fromTo(
                arriveEls,
                { y: 12, opacity: 0.9 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.52,
                  stagger: 0.05,
                  ease: "power3.out",
                  clearProps: "transform,opacity",
                  overwrite: "auto",
                },
              );
            }
          }

          const queryRows = root.querySelectorAll<HTMLElement>("[data-studio-query]");
          if (queryRows.length > 0) {
            ScrollTrigger.batch(queryRows, {
              start: "top 92%",
              once: true,
              interval: 0.1,
              batchMax: 4,
              onEnter: (batch) =>
                gsap.from(batch, {
                  x: -10,
                  autoAlpha: 0.88,
                  duration: 0.45,
                  stagger: 0.06,
                  ease: "power3.out",
                  clearProps: "transform,opacity,visibility",
                  overwrite: true,
                }),
            });
          }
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
    <LazyMotion features={domAnimation}>
      <div ref={rootRef} className="relative bg-[var(--arc-cosmic-void)] min-h-screen">

        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className="relative overflow-hidden min-h-[88vh] flex items-center py-20 lg:py-24">
          <FloatingOrbs preset="aurora" className="pointer-events-none absolute inset-0" />

          {/* Dot grid */}
          <div
            className="pointer-events-none absolute inset-0 -z-10 opacity-[0.025]"
            aria-hidden
            style={{
              backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.6) 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />

          <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-10 lg:gap-14 items-center">
              {/* Left: Editorial Copy & Stats */}
              <div>
                <div
                  data-studio-arrive
                  className="mb-6 flex flex-wrap items-center gap-2"
                >
                  <SovereigntyBadge />
                  <StatusBadge level="preview" note="wiring now" />
                </div>

                <div data-studio-arrive className="mb-6 max-w-2xl">
                  <StatusNotice
                    level="preview"
                    title="Studio is a preview today"
                    body="Chat and Imagine are live today. Studio ingestion is being wired now — each format below lights up as it lands."
                    linkHref="/chat"
                    linkLabel="Open chat"
                  />
                </div>

                <p
                  data-studio-arrive
                  className="text-[11px] font-mono tracking-[0.28em] uppercase text-white/40 mb-4"
                >
                  Arcanea Studio · World-Graph Pipeline
                </p>

                <h1
                  data-studio-arrive
                  className="text-5xl md:text-6xl lg:text-7xl font-display font-bold tracking-[-0.04em] leading-[0.96] mb-6"
                >
                  <SplitText
                    text="The Studio"
                    className="bg-gradient-to-r from-[var(--arc-brand-atlantean-teal)] via-white to-[var(--arc-brand-arcanean-gold)] bg-clip-text text-transparent"
                    as="span"
                    delay={0.1}
                    stagger={0.02}
                  />
                </h1>

                <p
                  data-studio-arrive
                  className="text-lg md:text-xl text-white/55 leading-relaxed max-w-2xl font-body mb-10"
                >
                  Drop anything in. Everything becomes connected. Files, URLs, embeds, API pulls — the
                  Studio classifies, stores in Markdown and JSONML, and routes to your world graph.
                  Open formats. Semantic search. Yours forever.
                </p>

                {/* Stats row */}
                <div data-studio-arrive className="flex flex-wrap gap-8 md:gap-12">
                  {HERO_STATS.map((s, i) => (
                    <StatCard
                      key={s.label}
                      value={s.value}
                      label={s.label}
                      color={s.color}
                      delay={0.1 + i * 0.05}
                    />
                  ))}
                </div>
              </div>

              {/* Right: World-Graph Specimen Stage (Zero baked-in text) */}
              <div data-studio-arrive className="relative">
                <div className="rounded-3xl border border-white/[0.08] bg-white/[0.03] p-3 backdrop-blur-md">
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/[0.06] bg-[var(--arc-cosmic-void)]">
                    <Image
                      src="/brand/arcanea-dashboard-hero-premium.png"
                      alt="Arcanea Studio world-graph spatial artifact stage"
                      fill
                      sizes="(max-width: 1024px) 100vw, 45vw"
                      className="object-cover object-center opacity-90"
                      priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[var(--arc-cosmic-void)] via-[var(--arc-cosmic-void)]/25 to-transparent" />
                    <div className="absolute top-3 left-3 inline-flex items-center gap-2 rounded border border-white/[0.12] bg-[var(--arc-cosmic-void)]/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white/80 backdrop-blur-md">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--arc-brand-atlantean-teal)]" />
                      <span>[01] World Graph · MD + JSONML</span>
                    </div>
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-xs">
                      <span className="font-display font-medium text-white/90">
                        Unified Specimen Stage
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--arc-brand-arcanean-gold)]">
                        Concept Backdrop
                      </span>
                    </div>
                  </div>

                  {/* Connected entity thumbnails */}
                  <div className="mt-3 grid grid-cols-3 gap-2.5">
                    {HERO_SPECIMENS.map((item) => (
                      <div
                        key={item.name}
                        className="group relative aspect-[16/10] overflow-hidden rounded-xl border border-white/[0.06] bg-[var(--arc-cosmic-void)]"
                      >
                        <Image
                          src={item.image}
                          alt={`${item.name} — ${item.role} specimen`}
                          fill
                          sizes="(max-width: 1024px) 30vw, 180px"
                          className="object-cover object-center opacity-85 transition-transform duration-500 motion-safe:group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[var(--arc-cosmic-void)] via-[var(--arc-cosmic-void)]/30 to-transparent" />
                        <div className="absolute inset-x-2.5 bottom-2 flex items-center justify-between">
                          <span className="text-[11px] font-display font-medium text-white">
                            {item.name}
                          </span>
                          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--arc-brand-atlantean-teal)]">
                            {item.role}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── DropZone ─────────────────────────────────────────── */}
        <SectionShell ambient="teal" size="compact" id="ingest">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <SectionHeader
              label="Ingestion"
              title="Drop anything in"
              subtitle="Files, URLs, paste — or connect an entire source. The Studio takes it from there."
            />
            <DropZone />
          </div>
        </SectionShell>

        {/* ── Four Acts ────────────────────────────────────────── */}
        <SectionShell ambient="none" size="default" id="how-it-works">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <SectionHeader
              label="The Process"
              title="Four acts of Studio"
              subtitle="Every piece of content travels the same path — ingest, classify, store, connect. Nothing falls through the cracks."
            />
            <ConnectedFlow steps={FLOW_STEPS} />
          </div>
        </SectionShell>

        {/* ── Transformation Showcase ──────────────────────────── */}
        <SectionShell ambient="teal" size="default" id="transforms">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <SectionHeader
              label="Studio Transforms"
              title="One asset, infinite forms"
              subtitle="The Studio does not just store — it transforms. Pick any ingested asset and run a pipeline transform to generate new creative work."
              accent="teal"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {TRANSFORMS.map((t) => {
                const Icon = t.icon;
                return (
                  <FeatureCard key={t.title} glowColor={t.color} delay={t.delay} compact>
                    <FeatureIcon color={t.color} size="md">
                      <Icon size={20} weight="duotone" style={{ color: t.color }} />
                    </FeatureIcon>
                    <h3
                      className="text-base font-display font-semibold mb-1.5"
                      style={{ color: t.color }}
                    >
                      {t.title}
                    </h3>
                    <p className="text-sm text-white/50 leading-relaxed">{t.body}</p>
                  </FeatureCard>
                );
              })}
            </div>
          </div>
        </SectionShell>

        {/* ── Storage Standards ────────────────────────────────── */}
        <SectionShell ambient="gold" size="default" id="storage">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <SectionHeader
              label="Open by default"
              title="Your content, your formats"
              subtitle="Everything the Studio writes is portable and open. No proprietary lock-in, no vendor dependencies."
              accent="gold"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {STORAGE_GUARANTEES.map((g) => (
                <FeatureCard key={g.title} glowColor={g.color} delay={g.delay} compact>
                  <div
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg mb-4 text-xs font-mono font-bold"
                    style={{
                      background: `${g.color}12`,
                      border: `1px solid ${g.color}20`,
                      color: g.color,
                    }}
                  >
                    <Database size={16} weight="duotone" style={{ color: g.color }} />
                  </div>
                  <h3
                    className="text-sm font-display font-semibold mb-2"
                    style={{ color: g.color }}
                  >
                    {g.title}
                  </h3>
                  <p className="text-xs text-white/45 leading-relaxed">{g.body}</p>
                </FeatureCard>
              ))}
            </div>
          </div>
        </SectionShell>

        {/* ── Integrations ─────────────────────────────────────── */}
        <SectionShell ambient="teal" size="compact" id="integrations">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <SectionHeader
              label="Connected sources"
              title="Bring in what you already have"
              subtitle="The Studio connects to your existing creative stack. Pull in entire vaults, repos, and drives — not just one file at a time."
            />
            <IntegrationGrid limit={12} />
          </div>
        </SectionShell>

        {/* ── Semantic Intelligence ────────────────────────────── */}
        <SectionShell ambient="gold" size="default" id="semantic">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              {/* Left: copy */}
              <div>
                <p className="text-[11px] font-mono tracking-[0.28em] uppercase text-white/35 mb-4">
                  Semantic Intelligence
                </p>
                <h2 className="text-3xl md:text-5xl font-display font-bold tracking-[-0.03em] leading-[1.08] mb-5">
                  <span className="bg-gradient-to-r from-[var(--arc-brand-atlantean-teal)] via-white to-[var(--arc-brand-arcanean-gold)] bg-clip-text text-transparent">
                    Semantic intelligence woven through
                  </span>
                </h2>
                <p className="text-base text-white/45 leading-relaxed mb-8 font-body">
                  Every ingested asset gets embedded. Ask{" "}
                  <span className="text-white/75 italic">&ldquo;what characters feel like Kael?&rdquo;</span>{" "}
                  and the Studio finds them across every world, every note, every chat.
                  pgvector with HNSW indexing runs approximately 150x faster than keyword search.
                </p>

                {/* Pipeline diagram */}
                <div className="flex items-center gap-2 flex-wrap">
                  {["Ingest", "Embed", "Index", "Retrieve", "Reference"].map((step, i, arr) => (
                    <div key={step} className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.07] text-[11px] font-mono text-white/65">
                        {step}
                      </span>
                      {i < arr.length - 1 && (
                        <ArrowRight size={12} className="text-white/25 shrink-0" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: mock search */}
              <div className="space-y-3">
                <div className="rounded-2xl bg-white/[0.03] border border-white/[0.07] backdrop-blur-sm p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <MagnifyingGlass size={16} className="text-[var(--arc-brand-atlantean-teal)] shrink-0" />
                    <span className="text-sm text-white/40 font-mono">Semantic search</span>
                  </div>
                  <div className="space-y-2">
                    {SEMANTIC_QUERIES.map((q) => (
                      <div
                        key={q}
                        data-studio-query
                        className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.05] group hover:border-[var(--arc-brand-atlantean-teal)]/30 hover:bg-[var(--arc-brand-atlantean-teal)]/[0.04] transition-all cursor-pointer"
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ background: "var(--arc-brand-atlantean-teal)", opacity: 0.7 }}
                        />
                        <span className="text-sm text-white/60 group-hover:text-white/90 transition-colors font-body">
                          {q}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] px-4 py-3 flex items-center gap-3">
                  <div
                    className="w-2 h-2 rounded-full animate-pulse"
                    style={{ background: "var(--arc-brand-atlantean-teal)" }}
                  />
                  <span className="text-xs text-white/40 font-mono">
                    pgvector + HNSW — ~150x faster than keyword search
                  </span>
                </div>
              </div>
            </div>
          </div>
        </SectionShell>

        {/* ── Final CTA ────────────────────────────────────────── */}
        <SectionShell ambient="teal" size="compact" id="cta">
          <div className="max-w-3xl mx-auto px-6 lg:px-8 text-center">
            <Reveal>
              <p className="text-[11px] font-mono tracking-[0.28em] uppercase text-white/30 mb-6">
                Ready to build
              </p>
              <h2 className="text-4xl md:text-6xl font-display font-bold tracking-[-0.04em] leading-[1.05] mb-6">
                <span className="bg-gradient-to-r from-[var(--arc-brand-atlantean-teal)] via-white to-[var(--arc-brand-arcanean-gold)] bg-clip-text text-transparent">
                  Open your Studio
                </span>
              </h2>
              <p className="text-base text-white/45 leading-relaxed mb-10 font-body">
                Your content, your formats, your world. Start with a single drop.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/chat"
                  className="group inline-flex items-center gap-2.5 px-8 py-3.5 rounded-2xl text-base font-semibold transition-all"
                  style={{
                    background: "linear-gradient(135deg, var(--arc-brand-atlantean-teal), var(--arc-brand-atlantean-teal))",
                    color: "var(--arc-cosmic-void)",
                    boxShadow: "0 0 0 rgba(127,255,212,0)",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLAnchorElement).style.boxShadow =
                      "0 0 32px rgba(0,188,212,0.35)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLAnchorElement).style.boxShadow =
                      "0 0 0 rgba(127,255,212,0)";
                  }}
                >
                  Start creating
                  <ArrowRight size={18} weight="bold" />
                </Link>
                <Link
                  href="/storage"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-sm font-medium text-white/65 hover:bg-white/[0.07] hover:text-white/95 hover:border-white/[0.14] transition-all"
                >
                  See storage docs
                </Link>
              </div>
            </Reveal>
          </div>
        </SectionShell>

      </div>
    </LazyMotion>
  );
}
