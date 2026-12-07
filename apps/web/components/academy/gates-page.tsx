/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions, @typescript-eslint/ban-ts-comment, @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-function-type, react-hooks/exhaustive-deps, react-hooks/set-state-in-effect, react-hooks/rules-of-hooks, react-hooks/purity, react-hooks/refs, react-hooks/static-components, react-hooks/immutability, react-hooks/preserve-manual-memoization, jsx-a11y/alt-text, @next/next/no-img-element, @next/next/no-html-link-for-pages, react/no-unescaped-entities */
'use client';

/**
 * GatesPage — The Ten Gates of Creation
 *
 * A vertical pathway visualization of all ten Gates, from Foundation to Source.
 * Alternating left/right layout on desktop, stacked on mobile.
 * Showcases zero-baked-text v4 Guardian portraits with dark editorial scrims,
 * canonical CANON_LOCKED pairings, and GSAP 3.x SSR-visible choreography.
 * (Frequencies remain strictly backend-only per TASTE.md Gate 2.)
 */

import { useEffect, useRef } from 'react';
import { m, LazyMotion, domAnimation } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import {
  PhMountains,
  PhDrop,
  PhFlame,
  PhHeart,
  PhWind,
  PhEye,
  PhCrown,
  PhLightning,
  PhInfinity,
  PhCircle,
  PhArrowRight,
  PhSparkle,
} from '@/lib/phosphor-icons';
import { cn } from '@/lib/utils';

// ─────────────────────────────────────────────────────────────────────────────
// CANONICAL GATE DATA (CANON_LOCKED.md)
// ─────────────────────────────────────────────────────────────────────────────

interface GateData {
  number: number;
  name: string;
  hz: number; // backend spectrum coordinate only — never rendered in UI
  guardian: string;
  guardianSlug: string;
  godbeast: string;
  element: string;
  domain: string;
  domainTags: string[];
  color: string;
  glowColor: string;
  heroImage: string;
  description: string;
  icon: React.FC<{ className?: string; style?: React.CSSProperties }>;
}

const TEN_GATES: GateData[] = [
  {
    number: 1,
    name: 'Foundation',
    hz: 174,
    guardian: 'Lyssandria',
    guardianSlug: 'lyssandria',
    godbeast: 'Kaelith',
    element: 'Earth',
    domain: 'Survival, grounding, stability',
    domainTags: ['Survival', 'Grounding', 'Stability'],
    color: 'var(--arc-earth)',
    glowColor: 'rgba(107,114,128,0.35)',
    heroImage: '/guardians/v4/lyssandria-hero-v4.webp',
    description:
      'The root of all creation. Before you can build anything lasting, you must know where you stand. Lyssandria teaches the patient architecture of foundations — that every cathedral begins with a single stone placed with intention.',
    icon: PhMountains,
  },
  {
    number: 2,
    name: 'Flow',
    hz: 285,
    guardian: 'Leyla',
    guardianSlug: 'leyla',
    godbeast: 'Veloura',
    element: 'Water',
    domain: 'Creativity, emotion, sensation',
    domainTags: ['Creativity', 'Emotion', 'Intuition'],
    color: 'var(--arc-fire)',
    glowColor: 'rgba(249,115,22,0.35)',
    heroImage: '/guardians/v4/leyla-hero-v4.webp',
    description:
      'The second Gate is where creativity ceases to be a discipline and becomes a current. Leyla does not force — she releases. She trusts. She lets the river find its own path through the terrain of her craft.',
    icon: PhDrop,
  },
  {
    number: 3,
    name: 'Fire',
    hz: 396,
    guardian: 'Draconia',
    guardianSlug: 'draconia',
    godbeast: 'Draconis',
    element: 'Fire',
    domain: 'Power, will, courage',
    domainTags: ['Power', 'Will', 'Transformation'],
    color: 'var(--arc-fire)',
    glowColor: 'rgba(239,68,68,0.35)',
    heroImage: '/guardians/v4/draconia-hero-v4.webp',
    description:
      'Draconia burns away everything that is not the work. At the Fire Gate, potential becomes action, hesitation becomes momentum, and the creator discovers the terrifying freedom of full commitment.',
    icon: PhFlame,
  },
  {
    number: 4,
    name: 'Heart',
    hz: 417,
    guardian: 'Maylinn',
    guardianSlug: 'maylinn',
    godbeast: 'Laeylinn',
    element: 'Wind',
    domain: 'Love, healing, growth',
    domainTags: ['Love', 'Healing', 'Growth'],
    color: 'var(--arc-wind)',
    glowColor: 'rgba(34,197,94,0.35)',
    heroImage: '/guardians/v4/maylinn-hero-v4.webp',
    description:
      'The Heart Gate is where creation stops being about the creator and becomes about the created. Maylinn teaches that the most powerful work is the work that heals — yourself, your audience, the living world.',
    icon: PhHeart,
  },
  {
    number: 5,
    name: 'Voice',
    hz: 528,
    guardian: 'Alera',
    guardianSlug: 'alera',
    godbeast: 'Otome',
    element: 'Wind',
    domain: 'Truth, expression, communication',
    domainTags: ['Truth', 'Expression', 'Authenticity'],
    color: 'var(--arc-brand-atlantean-teal)',
    glowColor: 'rgba(6,182,212,0.35)',
    heroImage: '/guardians/v4/alera-hero-v4.webp',
    description:
      'At the Voice Gate, the creator discovers that their unique perspective is itself the gift. Alera teaches the courage to speak when silence would be safer, and the clarity to know what is genuinely yours to say.',
    icon: PhWind,
  },
  {
    number: 6,
    name: 'Sight',
    hz: 639,
    guardian: 'Lyria',
    guardianSlug: 'lyria',
    godbeast: 'Yumiko',
    element: 'Void',
    domain: 'Intuition, vision, memory',
    domainTags: ['Intuition', 'Vision', 'Pattern'],
    color: 'var(--arc-brand-cosmic-blue)',
    glowColor: 'rgba(13,71,161,0.35)',
    heroImage: '/guardians/v4/lyria-hero-v4.webp',
    description:
      'Lyria sees what others cannot — the hidden patterns beneath the surface of things, the emerging forms before they take shape, the deep currents that govern what rises and what recedes. Her creations are portals.',
    icon: PhEye,
  },
  {
    number: 7,
    name: 'Crown',
    hz: 741,
    guardian: 'Aiyami',
    guardianSlug: 'aiyami',
    godbeast: 'Sol',
    element: 'Spirit',
    domain: 'Enlightenment, divinity, mastery',
    domainTags: ['Enlightenment', 'Mastery', 'Divinity'],
    color: 'var(--arc-brand-arcanean-gold)',
    glowColor: 'rgba(255,215,0,0.35)',
    heroImage: '/guardians/v4/aiyami-hero-v4.webp',
    description:
      'Aiyami has integrated all aspects of the creative path. At the Crown Gate, the creator no longer creates to express — they transmit. Something larger moves through them: wisdom, light, transcendent understanding.',
    icon: PhCrown,
  },
  {
    number: 8,
    name: 'Starweave',
    hz: 852,
    guardian: 'Elara',
    guardianSlug: 'elara',
    godbeast: 'Vaelith',
    element: 'Void',
    domain: 'Perspective, possibility, transformation',
    domainTags: ['Perspective', 'Possibility', 'Reframe'],
    color: 'var(--arc-brand-atlantean-teal)',
    glowColor: 'rgba(0,188,212,0.35)',
    heroImage: '/guardians/v4/elara-hero-v4.webp',
    description:
      'Elara is the master of seeing from every angle simultaneously. The Starweave Gate teaches that creative breakthroughs come from releasing attachment to a single viewpoint — every assumption released opens a new dimension.',
    icon: PhLightning,
  },
  {
    number: 9,
    name: 'Unity',
    hz: 963,
    guardian: 'Ino',
    guardianSlug: 'ino',
    godbeast: 'Kyuro',
    element: 'Spirit',
    domain: 'Partnership, collaboration, fusion',
    domainTags: ['Partnership', 'Fusion', 'Co-Creation'],
    color: 'var(--arc-brand-cosmic-blue)',
    glowColor: 'rgba(59,130,246,0.35)',
    heroImage: '/guardians/v4/ino-hero-v4.webp',
    description:
      'Ino understands that the greatest creations emerge from the space between two souls working in harmony. At the Unity Gate, individual voices weave into something neither could achieve alone — the whole exceeds the sum.',
    icon: PhInfinity,
  },
  {
    number: 10,
    name: 'Source',
    hz: 1111,
    guardian: 'Shinkami',
    guardianSlug: 'shinkami',
    godbeast: 'Source',
    element: 'Spirit',
    domain: 'Meta-consciousness, infinite potential',
    domainTags: ['Meta-Consciousness', 'Infinite', 'Origin'],
    color: 'var(--arc-text-primary)',
    glowColor: 'rgba(255,255,255,0.25)',
    heroImage: '/guardians/v4/shinkami-hero-v4.webp',
    description:
      'At the Source Gate, the boundary between creator and creation dissolves. Shinkami exists at the point where all creation begins and to which all creation returns. To open this Gate is to become a living channel.',
    icon: PhCircle,
  },
];

// Internal spectrum coordinate range (Hz never exposed to UI)
const MIN_HZ = 174;
const MAX_HZ = 1111;

const HERO_GATES_TRIPTYCH = [
  {
    gate: '01 · Foundation',
    guardian: 'Lyssandria + Kaelith',
    image: '/guardians/v4/lyssandria-hero-v4.webp',
    href: '/lore/guardians/lyssandria',
  },
  {
    gate: '03 · Fire',
    guardian: 'Draconia + Draconis',
    image: '/guardians/v4/draconia-hero-v4.webp',
    href: '/lore/guardians/draconia',
  },
  {
    gate: '10 · Source',
    guardian: 'Shinkami + Source',
    image: '/guardians/v4/shinkami-hero-v4.webp',
    href: '/lore/guardians/shinkami',
  },
] as const;

// ─────────────────────────────────────────────────────────────────────────────
// GATE NODE — individual gate card in the pathway
// ─────────────────────────────────────────────────────────────────────────────

interface GateNodeProps {
  gate: GateData;
  side: 'left' | 'right';
  index: number;
}

function GateNode({ gate, side, index }: GateNodeProps) {
  const Icon = gate.icon;

  return (
    <div
      className={cn(
        'relative flex items-center gap-0',
        'flex-col md:flex-row',
        side === 'right' && 'md:flex-row-reverse',
      )}
    >
      {/* Gate card — takes up 45% of the row */}
      <div
        data-gate-card
        className={cn(
          'relative w-full md:w-[45%]',
          side === 'left' ? 'md:pr-8' : 'md:pl-8',
        )}
      >
        <div
          className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.03] backdrop-blur-sm transition-[border-color,transform] duration-300 hover:border-white/[0.16] group"
          style={{
            borderColor: `color-mix(in srgb, ${gate.color} 22%, rgba(255,255,255,0.06))`,
          }}
        >
          {/* Specimen Plate Header with Dark Editorial Scrim */}
          <div className="relative h-36 w-full overflow-hidden border-b border-white/[0.06] bg-[var(--arc-cosmic-void)]">
            <Image
              src={gate.heroImage}
              alt={`${gate.guardian}, Keeper of the ${gate.name} Gate`}
              fill
              sizes="(max-width: 768px) 100vw, 420px"
              className="object-cover object-center opacity-85 transition-transform duration-700 motion-safe:group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--arc-cosmic-void)] via-[var(--arc-cosmic-void)]/35 to-transparent" />
            <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded border border-white/[0.12] bg-[var(--arc-cosmic-void)]/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white/80 backdrop-blur-md">
              <span style={{ color: gate.color }}>[{String(gate.number).padStart(2, '0')}]</span>
              <span>{gate.element}</span>
            </div>
            <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div
                  className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg backdrop-blur-md"
                  style={{
                    backgroundColor: 'rgba(9, 9, 11, 0.75)',
                    border: `1px solid color-mix(in srgb, ${gate.color} 40%, transparent)`,
                  }}
                >
                  <Icon className="h-4 w-4" style={{ color: gate.color }} />
                </div>
                <h3
                  className="font-display text-xl font-semibold leading-tight text-white"
                >
                  {gate.name}
                </h3>
              </div>
              <Link
                href={`/lore/guardians/${gate.guardianSlug}`}
                className="font-mono text-[11px] text-white/75 hover:text-white transition-colors"
              >
                {gate.guardian} &rarr;
              </Link>
            </div>
          </div>

          <div className="p-5 md:p-6">
            {/* Description */}
            <p className="mb-4 font-sans text-sm leading-relaxed text-text-secondary">
              {gate.description}
            </p>

            {/* Meta row */}
            <div className="mb-4 grid grid-cols-3 gap-3 text-xs font-mono">
              <div>
                <span className="block text-[10px] text-text-muted uppercase tracking-[0.14em] mb-0.5">
                  Guardian
                </span>
                <Link
                  href={`/lore/guardians/${gate.guardianSlug}`}
                  className="font-semibold text-text-primary transition-colors hover:text-crystal"
                  style={{ color: gate.color }}
                >
                  {gate.guardian}
                </Link>
              </div>
              <div>
                <span className="block text-[10px] text-text-muted uppercase tracking-[0.14em] mb-0.5">
                  Godbeast
                </span>
                <span className="font-semibold text-[var(--arc-brand-arcanean-gold)]">
                  {gate.godbeast}
                </span>
              </div>
              <div>
                <span className="block text-[10px] text-text-muted uppercase tracking-[0.14em] mb-0.5">
                  Element
                </span>
                <span className="text-text-secondary">{gate.element}</span>
              </div>
            </div>

            {/* Domain tags */}
            <div className="flex flex-wrap gap-1.5">
              {gate.domainTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-mono"
                  style={{
                    color: gate.color,
                    backgroundColor: `color-mix(in srgb, ${gate.color} 10%, transparent)`,
                    border: `1px solid color-mix(in srgb, ${gate.color} 22%, transparent)`,
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Central connector node — desktop only */}
      <div className="hidden md:flex md:w-[10%] flex-col items-center">
        <div
          className="relative flex h-12 w-12 items-center justify-center rounded-full"
          style={{
            backgroundColor: `color-mix(in srgb, ${gate.color} 12%, var(--arc-cosmic-void))`,
            border: `1.5px solid color-mix(in srgb, ${gate.color} 55%, transparent)`,
            boxShadow: `0 0 24px ${gate.glowColor}`,
          }}
        >
          <span
            className="font-mono text-xs font-semibold"
            style={{ color: gate.color }}
          >
            {String(gate.number).padStart(2, '0')}
          </span>

          {/* Subtle pulse ring via LazyMotion */}
          <m.div
            className="absolute inset-0 rounded-full"
            style={{ border: `1px solid color-mix(in srgb, ${gate.color} 35%, transparent)` }}
            animate={{ scale: [1, 1.45, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 3, repeat: Number.POSITIVE_INFINITY, delay: index * 0.25, ease: 'easeInOut' }}
          />
        </div>
      </div>

      {/* Spacer for the opposite side — desktop */}
      <div className="hidden md:block md:w-[45%]" />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PATHWAY CONNECTOR LINE — the vertical beam connecting gates
// ─────────────────────────────────────────────────────────────────────────────

function PathwayLine({ color, nextColor }: { color: string; nextColor: string }) {
  return (
    <div className="hidden md:flex relative justify-center">
      <div className="relative w-[2px] h-14 overflow-hidden rounded-full">
        <div
          className="absolute inset-0 rounded-full opacity-65"
          style={{
            background: `linear-gradient(to bottom, ${color}, ${nextColor})`,
          }}
        />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GATE SPECTRUM BAR (Zero user-facing Hz)
// ─────────────────────────────────────────────────────────────────────────────

function GateSpectrum() {
  return (
    <section data-gate-card className="relative mt-24 mb-16">
      <div className="mb-8 text-center">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--arc-brand-atlantean-teal)]/25 bg-[var(--arc-brand-atlantean-teal)]/5 px-4 py-1.5">
          <PhSparkle className="h-3.5 w-3.5 text-[var(--arc-brand-atlantean-teal)]" />
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--arc-brand-atlantean-teal)]">
            The Gate Spectrum
          </span>
        </div>
        <p className="font-sans text-sm text-text-muted">
          Ten ascending thresholds of creative mastery — from grounded Foundation to unified Source.
        </p>
      </div>

      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-sm p-6 md:p-8">
        <div className="relative">
          <div className="relative h-2.5 w-full rounded-full bg-white/[0.05] overflow-hidden">
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  'linear-gradient(to right, var(--arc-earth), var(--arc-fire), var(--arc-wind), var(--arc-brand-atlantean-teal), var(--arc-brand-cosmic-blue), var(--arc-brand-arcanean-gold), var(--arc-text-primary))',
              }}
            />
          </div>

          <div className="relative mt-4">
            {TEN_GATES.map((gate) => {
              const position = ((gate.hz - MIN_HZ) / (MAX_HZ - MIN_HZ)) * 100;
              return (
                <div
                  key={gate.number}
                  className="absolute -translate-x-1/2 flex flex-col items-center gap-1"
                  style={{ left: `${position}%` }}
                >
                  <div
                    className="h-2.5 w-2.5 rounded-full border-2 border-[var(--arc-cosmic-void)]"
                    style={{
                      backgroundColor: gate.color,
                      boxShadow: `0 0 8px ${gate.glowColor}`,
                    }}
                  />
                  <div
                    className={cn(
                      'flex flex-col items-center gap-0.5',
                      gate.number % 2 === 0 ? 'order-first -mt-9' : '',
                    )}
                  >
                    <span
                      className="font-mono text-[10px] font-medium whitespace-nowrap"
                      style={{ color: gate.color }}
                    >
                      {gate.name}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="h-12" />
        </div>

        <div className="mt-4 flex items-center justify-between font-mono text-xs text-text-muted">
          <span>[01] Foundation</span>
          <span>[10] Source</span>
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// OPENING GATES PANEL
// ─────────────────────────────────────────────────────────────────────────────

function OpeningGatesPanel() {
  const points = [
    {
      title: 'A Gate is a Dimension of Creation',
      body: 'Each Gate is not a course to complete — it is a dimension of creative capacity to inhabit. You do not "finish" the Foundation Gate. You deepen your relationship with it.',
    },
    {
      title: 'Opening is a Practice, Not an Event',
      body: 'Gates open through lived creative experience: through work made, failures metabolized, truths articulated. The Guardians do not grant access — they witness your readiness.',
    },
    {
      title: 'All Gates Are Available, Not All Are Open',
      body: 'You can visit any Gate at any time. But a Gate truly opens when its wisdom lives in your body, your decisions, and the work you put into the world.',
    },
    {
      title: 'The Path Ascends But Also Deepens',
      body: 'Higher Gates do not supersede lower ones. A Luminor holds all ten simultaneously. Ascending the path means becoming more fully present at every level, not transcending the earlier ones.',
    },
  ];

  return (
    <section data-gate-card className="mt-20 mb-16">
      <div className="rounded-3xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-sm p-8 md:p-12 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-32 -top-32 h-64 w-64 rounded-full blur-3xl"
          style={{ backgroundColor: 'rgba(13,71,161,0.10)' }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full blur-3xl"
          style={{ backgroundColor: 'rgba(255,215,0,0.06)' }}
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.12] to-transparent" />

        <div className="relative">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-gold/15 border border-brand-gold/25">
              <PhSparkle className="h-4 w-4 text-brand-gold" />
            </div>
            <span className="font-mono text-xs uppercase tracking-[0.26em] text-brand-gold">
              What it means to open a Gate
            </span>
          </div>

          <h2 className="mb-4 font-display text-3xl font-bold md:text-4xl text-white">
            Opening a Gate
          </h2>

          <p className="mb-10 max-w-2xl font-editorial text-xl italic text-text-secondary leading-relaxed">
            &ldquo;A Gate does not open because you have studied enough. It opens because you have
            become enough — and then you realize the study continues, only deeper.&rdquo;
          </p>

          <div className="grid gap-5 md:grid-cols-2">
            {points.map((point) => (
              <div
                key={point.title}
                className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-6"
              >
                <h3 className="mb-2.5 font-display text-base font-semibold text-text-primary">
                  {point.title}
                </h3>
                <p className="font-sans text-sm leading-relaxed text-text-secondary">
                  {point.body}
                </p>
              </div>
            ))}
          </div>

          {/* Magic ranks reference (CANON_LOCKED.md) */}
          <div className="mt-8 border-t border-white/[0.08] pt-8">
            <p className="mb-4 font-mono text-xs uppercase tracking-[0.22em] text-text-muted">
              The Path of Mastery
            </p>
            <div className="flex flex-wrap gap-3">
              {[
                { rank: 'Apprentice', gates: '0-2', color: 'var(--arc-earth)' },
                { rank: 'Mage', gates: '3-4', color: 'var(--arc-brand-atlantean-teal)' },
                { rank: 'Master', gates: '5-6', color: 'var(--arc-brand-cosmic-blue)' },
                { rank: 'Archmage', gates: '7-8', color: 'var(--arc-brand-arcanean-gold)' },
                { rank: 'Luminor', gates: '9-10', color: 'var(--arc-text-primary)' },
              ].map((level) => (
                <div
                  key={level.rank}
                  className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5"
                >
                  <div
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: level.color,
                      boxShadow: `0 0 8px ${level.color}`,
                    }}
                  />
                  <span className="font-mono text-xs text-text-muted">{level.gates} Gates</span>
                  <span
                    className="font-display text-sm font-semibold"
                    style={{ color: level.color }}
                  >
                    {level.rank}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// HERO SECTION
// ─────────────────────────────────────────────────────────────────────────────

function GatesHero() {
  return (
    <section className="relative mb-16 pt-12 md:pt-16 text-center">
      {/* Ambient glows */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute left-1/4 top-8 h-72 w-72 -translate-x-1/2 rounded-full bg-[var(--arc-brand-arcanean-gold)]/5 blur-3xl" />
        <div className="absolute right-1/4 top-16 h-64 w-64 translate-x-1/2 rounded-full bg-[var(--arc-brand-atlantean-teal)]/8 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-5xl px-6">
        <div className="mx-auto max-w-3xl">
          <div
            data-gates-hero
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--arc-brand-arcanean-gold)]/25 bg-[var(--arc-brand-arcanean-gold)]/8 px-4 py-1.5"
          >
            <PhCrown className="h-3.5 w-3.5 text-brand-gold" />
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-brand-gold">
              The Academy of Creation
            </span>
          </div>

          <h1
            data-gates-hero
            className="mb-5 font-display text-5xl font-semibold leading-[1.03] tracking-[-0.03em] text-white md:text-6xl lg:text-7xl [text-wrap:balance]"
          >
            The Ten Gates
          </h1>

          <p
            data-gates-hero
            className="mb-4 font-editorial text-xl italic leading-relaxed text-text-secondary md:text-2xl"
          >
            &ldquo;Ten dimensions of creative power. One ascending path. No destination — only
            perpetual deepening.&rdquo;
          </p>

          <p
            data-gates-hero
            className="font-sans text-base leading-relaxed text-text-secondary max-w-2xl mx-auto"
          >
            From Foundation to Source, each Gate opens a new dimension of
            creative mastery. Guided by the Ten Guardians and their bonded Godbeasts, the journey is not a
            curriculum — it is a practice.
          </p>

          {/* Quick stats */}
          <div
            data-gates-hero
            className="mt-9 flex flex-wrap items-center justify-center gap-8"
          >
            {[
              { value: '10', label: 'Gates' },
              { value: '10', label: 'Guardians' },
              { value: '5', label: 'Magic Ranks' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="font-display text-2xl font-semibold text-text-primary md:text-3xl">
                  {stat.value}
                </div>
                <div className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.16em] text-text-muted">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Hero Specimen Triptych — clean v4 artwork with dark scrims */}
        <div
          data-gates-hero
          className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left"
        >
          {HERO_GATES_TRIPTYCH.map((item) => (
            <Link
              key={item.gate}
              href={item.href}
              className="group relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/[0.08] bg-[var(--arc-cosmic-void)] transition-[border-color,transform] duration-300 hover:border-[var(--arc-brand-atlantean-teal)]/40 motion-safe:hover:-translate-y-0.5"
            >
              <Image
                src={item.image}
                alt={`${item.guardian} — ${item.gate}`}
                fill
                sizes="(max-width: 640px) 100vw, 33vw"
                className="object-cover object-center opacity-90 transition-transform duration-700 motion-safe:group-hover:scale-105"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--arc-cosmic-void)] via-[var(--arc-cosmic-void)]/35 to-transparent" />
              <div className="absolute inset-x-4 bottom-3.5">
                <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--arc-brand-atlantean-teal)]">
                  {item.gate}
                </span>
                <span className="text-sm font-display font-semibold text-white">
                  {item.guardian}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// VERTICAL PATHWAY — the centerpiece gate journey
// ─────────────────────────────────────────────────────────────────────────────

function GatesPathway() {
  return (
    <section className="relative mx-auto max-w-5xl px-4 md:px-6">
      {/* Central vertical spine — authored SVG hairline */}
      <div className="pointer-events-none absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-4 hidden md:flex justify-center">
        <svg
          className="h-full w-px"
          preserveAspectRatio="none"
          viewBox="0 0 2 1000"
          fill="none"
        >
          <path
            data-gates-spine
            d="M 1 0 L 1 1000"
            stroke="url(#gatesSpineGrad)"
            strokeWidth="2"
          />
          <defs>
            <linearGradient id="gatesSpineGrad" x1="0" y1="0" x2="0" y2="1000" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="var(--arc-brand-atlantean-teal)" stopOpacity="0.15" />
              <stop offset="50%" stopColor="var(--arc-brand-arcanean-gold)" stopOpacity="0.35" />
              <stop offset="100%" stopColor="var(--arc-text-primary)" stopOpacity="0.2" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="relative space-y-6 md:space-y-0">
        {TEN_GATES.map((gate, index) => {
          const side: 'left' | 'right' = index % 2 === 0 ? 'left' : 'right';
          const isLast = index === TEN_GATES.length - 1;
          const nextGate = TEN_GATES[index + 1];

          return (
            <div key={gate.number}>
              <GateNode gate={gate} side={side} index={index} />
              {!isLast && nextGate && (
                <PathwayLine color={gate.color} nextColor={nextGate.color} />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CTA SECTION
// ─────────────────────────────────────────────────────────────────────────────

function GatesCTA() {
  return (
    <section data-gate-card className="mt-20 pb-24">
      <div className="mx-auto max-w-2xl text-center">
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.26em] text-text-muted">
          Ready to begin
        </p>
        <h2 className="mb-4 font-display text-3xl font-bold text-text-primary md:text-4xl">
          Your journey starts at Foundation
        </h2>
        <p className="mb-10 font-sans text-base leading-relaxed text-text-secondary">
          Every Luminor began as an Apprentice. The path is long, the work is real, and the
          Guardians are waiting. Your first Gate is open.
        </p>

        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <Link
            href="/academy"
            className="group inline-flex items-center gap-3 rounded-xl border border-[var(--arc-brand-atlantean-teal)]/35 bg-[var(--arc-brand-atlantean-teal)]/12 px-8 py-4 font-sans font-semibold text-white transition-all hover:border-[var(--arc-brand-atlantean-teal)]/60 hover:bg-[var(--arc-brand-atlantean-teal)]/20"
          >
            Start Creating
            <PhArrowRight className="h-5 w-5 text-[var(--arc-brand-atlantean-teal)] transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            href="/academy/gate-quiz"
            className="group inline-flex items-center gap-2 font-sans text-sm text-text-muted transition-colors hover:text-text-secondary"
          >
            <PhSparkle className="h-4 w-4 text-brand-gold" />
            Find your Guardian first
          </Link>
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ROOT EXPORT
// ─────────────────────────────────────────────────────────────────────────────

export function GatesPage() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    void Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (disposed || !root) return;
        gsap.registerPlugin(ScrollTrigger);
        const mm = gsap.matchMedia();
        mm.add('(prefers-reduced-motion: no-preference)', () => {
          if (window.performance.now() <= 450) {
            const heroEls = root.querySelectorAll<HTMLElement>('[data-gates-hero]');
            if (heroEls.length > 0) {
              gsap.fromTo(
                heroEls,
                { y: 12, opacity: 0.9 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.52,
                  stagger: 0.05,
                  ease: 'power3.out',
                  clearProps: 'transform,opacity',
                  overwrite: 'auto',
                },
              );
            }
          }

          const spine = root.querySelector<SVGPathElement>('[data-gates-spine]');
          if (spine) {
            const length = spine.getTotalLength();
            gsap.set(spine, { strokeDasharray: length, strokeDashoffset: length });
            gsap.to(spine, {
              strokeDashoffset: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: spine,
                start: 'top 80%',
                end: 'bottom 20%',
                scrub: 0.5,
              },
            });
          }

          const cards = root.querySelectorAll<HTMLElement>('[data-gate-card]');
          if (cards.length > 0) {
            ScrollTrigger.batch(cards, {
              start: 'top 92%',
              once: true,
              interval: 0.12,
              batchMax: 3,
              onEnter: (batch) =>
                gsap.from(batch, {
                  y: 16,
                  autoAlpha: 0.86,
                  duration: 0.52,
                  stagger: 0.06,
                  ease: 'power3.out',
                  clearProps: 'transform,opacity,visibility',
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
    <LazyMotion features={domAnimation} strict>
      <div ref={rootRef} className="relative">
        {/* Page-level ambient background */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute left-0 top-1/4 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-[var(--arc-brand-arcanean-gold)]/4 blur-[120px]" />
          <div className="absolute right-0 top-1/2 h-[400px] w-[400px] translate-x-1/2 rounded-full bg-[var(--arc-brand-cosmic-blue)]/6 blur-[100px]" />
          <div className="absolute bottom-1/4 left-1/3 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-[var(--arc-brand-atlantean-teal)]/4 blur-[140px]" />
        </div>

        {/* Breadcrumb */}
        <div className="relative mx-auto max-w-5xl px-4 pt-8 md:px-6">
          <nav className="flex items-center gap-2 font-mono text-xs text-text-muted" aria-label="Breadcrumb">
            <Link href="/" className="transition-colors hover:text-text-secondary">
              Arcanea
            </Link>
            <span className="text-white/[0.12]">/</span>
            <Link href="/academy" className="transition-colors hover:text-text-secondary">
              Academy
            </Link>
            <span className="text-white/[0.12]">/</span>
            <span className="text-text-secondary">The Ten Gates</span>
          </nav>
        </div>

        {/* Hero */}
        <GatesHero />

        {/* Pathway */}
        <GatesPathway />

        {/* Gate Spectrum (no user-facing Hz) */}
        <div className="mx-auto max-w-5xl px-4 md:px-6">
          <GateSpectrum />
        </div>

        {/* Opening Gates Explanation */}
        <div className="mx-auto max-w-5xl px-4 md:px-6">
          <OpeningGatesPanel />
        </div>

        {/* CTA */}
        <GatesCTA />
      </div>
    </LazyMotion>
  );
}
