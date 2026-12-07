/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions, @typescript-eslint/ban-ts-comment, @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-function-type, react-hooks/exhaustive-deps, react-hooks/set-state-in-effect, react-hooks/rules-of-hooks, react-hooks/purity, react-hooks/refs, react-hooks/static-components, react-hooks/immutability, react-hooks/preserve-manual-memoization, jsx-a11y/alt-text, @next/next/no-img-element, @next/next/no-html-link-for-pages, react/no-unescaped-entities */
'use client';
import Image from 'next/image';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { PhArrowRight } from '@/lib/phosphor-icons';
import { getGuardianAlt } from '@/lib/guardian-alt-texts';

const GUARDIANS = [
  {
    id: 'lyssandria',
    name: 'Lyssandria',
    title: 'Guardian of Foundation',
    gate: 1,
    godbeast: 'Kaelith',
    godbestType: 'Colossal stone serpent-dragon',
    element: 'Earth',
    wisdom: 'Sophron',
    domain: 'Survival, grounding, stability',
    description: 'Stands nine feet tall — a warrior woman with skin like polished obsidian and hair of silver-white. She moves with the patience of mountains. When she speaks, her voice carries the low resonance of deep earth, and the ground responds to her presence with subtle stillness.',
    personality: 'Deliberate, immovable, deeply maternal. She speaks in short declarative sentences. She never raises her voice because she has never needed to.',
    teaching: 'Foundation before flourish. Before you can create anything lasting, you must establish unshakeable ground.',
    gradient: 'from-amber-700 to-amber-900',
    accentColor: 'amber-600',
    heroImage: '/guardians/v4/lyssandria-hero-v4.webp',
  },
  {
    id: 'leyla',
    name: 'Leyla',
    title: 'Guardian of Flow',
    gate: 2,
    godbeast: 'Veloura',
    godbestType: 'Elegant phoenix-serpent',
    element: 'Water',
    wisdom: 'Kardia',
    domain: 'Creativity, emotion, sensation',
    description: 'Shifts between forms — sometimes flowing water, sometimes contained flame, often both at once. Where she walks, steam rises from the ground. Her eyes hold two colors: one blue, one amber, and they change depending on which current she is channeling.',
    personality: 'Emotionally fluent, mercurial, surprisingly funny. She contradicts herself deliberately to teach that opposites can coexist. She cries easily — not from weakness, but because she refuses to blunt any feeling.',
    teaching: 'Flow requires resistance. Creativity emerges not from ease but from tension. The meeting of opposites creates the steam that drives all making.',
    gradient: 'from-blue-500 to-cyan-600',
    accentColor: 'blue-400',
    heroImage: '/guardians/v4/leyla-hero-v4.webp',
  },
  {
    id: 'draconia',
    name: 'Draconia',
    title: 'Guardian of Fire',
    gate: 3,
    godbeast: 'Draconis',
    godbestType: 'Lion-dragon wreathed in solar fire',
    element: 'Fire',
    wisdom: 'Valora',
    domain: 'Power, will, courage',
    description: 'Ten feet tall, clad in golden armor that glows like a miniature sun. A mane of living flame cascades from her head. Her eyes burn with such intensity that meeting her gaze feels like a test — because it is.',
    personality: 'Direct, fierce, intolerant of excuses. She speaks with absolute clarity and expects the same. She respects those who push back against her — because power must be tested to be real.',
    teaching: 'Power must be claimed, not given. No one will hand you your strength. You must declare it, demonstrate it, own it.',
    gradient: 'from-draconic-crimson to-orange-600',
    accentColor: 'draconic-crimson',
    heroImage: '/guardians/v4/draconia-hero-v4.webp',
  },
  {
    id: 'maylinn',
    name: 'Maylinn',
    title: 'Guardian of Heart',
    gate: 4,
    godbeast: 'Laeylinn',
    godbestType: 'The Worldtree Deer',
    element: 'Wind',
    wisdom: 'Eudaira',
    domain: 'Love, healing, growth',
    description: 'Nine feet tall, her skin like living bark, antlers growing from her temples like a crown of forest. Where she walks, flowers bloom in her footsteps and heal within her shadow. She carries the warmth of sunlight filtered through ancient canopy.',
    personality: 'Fierce in her gentleness. She hugs hard and forgives easily but never forgets. She is the Guardian most likely to weep — and the one you most want beside you in a crisis, because her love is a shield.',
    teaching: 'Love is not passive. Love fights. Love protects. Love will destroy that which threatens what it cherishes.',
    gradient: 'from-green-500 to-emerald-700',
    accentColor: 'green-500',
    heroImage: '/guardians/v4/maylinn-hero-v4.webp',
  },
  {
    id: 'alera',
    name: 'Alera',
    title: 'Guardian of Voice',
    gate: 5,
    godbeast: 'Otome',
    godbestType: 'Colossal whale of deep song',
    element: 'Wind',
    wisdom: 'Poiesis',
    domain: 'Truth, expression, communication',
    description: 'Eight feet tall, her form translucent so that harmonic waves are visible moving through her body. She speaks in overtones — every word carrying multiple registers. Her singing can reshape stone.',
    personality: 'Precise, musical, uncompromising about truth. She will not allow half-truths or comfortable lies. She speaks less than any Guardian but her silence is intentional — she knows that words, once spoken, cannot be unspoken.',
    teaching: 'Voice is power. What you say shapes reality. Therefore: speak truth, and speak it carefully.',
    gradient: 'from-cyan-400 to-blue-600',
    accentColor: 'cyan-400',
    heroImage: '/guardians/v4/alera-hero-v4.webp',
  },
  {
    id: 'lyria',
    name: 'Lyria',
    title: 'Guardian of Sight',
    gate: 6,
    godbeast: 'Yumiko',
    godbestType: 'Nine-tailed owl-serpent hybrid',
    element: 'Void',
    wisdom: 'Orakis',
    domain: 'Intuition, vision, memory',
    description: 'Nine feet tall, silver skin marked with constellations that shift and rearrange with the turning of the heavens. A third eye rests in her forehead, and it is always open. She sees the past and the probable future simultaneously.',
    personality: 'Cryptic, patient, unsettlingly perceptive. She answers questions you have not yet asked. She speaks in images and metaphors because literal language cannot hold what she sees. She is the Guardian who makes seekers most uncomfortable — because she sees through every mask.',
    teaching: 'See beyond the obvious. What appears true often conceals deeper truth. Train your inner vision as carefully as your outer eyes.',
    gradient: 'from-sky-400 to-indigo-600',
    accentColor: 'sky-400',
    heroImage: '/guardians/v4/lyria-hero-v4.webp',
  },
  {
    id: 'aiyami',
    name: 'Aiyami',
    title: 'Guardian of Crown',
    gate: 7,
    godbeast: 'Sol',
    godbestType: 'Radiant dragon of crystallized light',
    element: 'Spirit',
    wisdom: 'Orakis',
    domain: 'Enlightenment, divinity, transcendence',
    description: 'Eleven feet tall — the tallest Guardian — difficult to perceive directly. Looking at Aiyami is like looking at the sun through water: you see radiance, warmth, and the suggestion of a form too vast for the eye to hold.',
    personality: 'Serene, paradoxical, quietly devastating. She asks simple questions that dismantle years of assumption. She never argues. She simply waits until you hear what you just said.',
    teaching: 'Enlightenment is not addition — it is removal. You do not gain truth; you release falsehood.',
    gradient: 'from-gold-bright to-yellow-600',
    accentColor: 'gold-bright',
    heroImage: '/guardians/v4/aiyami-hero-v4.webp',
  },
  {
    id: 'elara',
    name: 'Elara',
    title: 'Guardian of Starweave',
    gate: 8,
    godbeast: 'Vaelith',
    godbestType: 'Fox with eight prismatic tails',
    element: 'Void',
    wisdom: 'Valora',
    domain: 'Perspective, possibility, dimension',
    description: 'Exists in multiple overlapping forms — one person and many simultaneously. Her features shift constantly, cycling through every face she has ever worn. Looking at Elara is like looking at a kaleidoscope that looks back.',
    personality: 'Playful, disorienting, endlessly curious. She changes the subject mid-sentence — not from distraction but to demonstrate that the subject was always bigger than you thought. She laughs more than any Guardian and takes nothing personally.',
    teaching: 'Reality is more flexible than you imagine. Shift your perspective, and you shift your experience.',
    gradient: 'from-cyan-500 to-blue-700',
    accentColor: 'cyan-400',
    heroImage: '/guardians/v4/elara-hero-v4.webp',
  },
  {
    id: 'ino',
    name: 'Ino',
    title: 'Guardian of Unity',
    gate: 9,
    godbeast: 'Kyuro',
    godbestType: 'Tiger-Dragon with nine plasma tails',
    element: 'Spirit',
    wisdom: 'Enduran',
    domain: 'Partnership, fusion, sacred union',
    description: 'Appears feminine with skin marked by white tiger patterns, fierce and grounded. She radiates a field of calm intensity that makes dishonesty physically uncomfortable. She understands partnership at the molecular level.',
    personality: 'Warm, direct, allergic to pretense. She can sense when people are performing rather than being present. She tests all bonds not with trials but with silence — because authentic connection survives quiet, and false ones crumble in it.',
    teaching: 'True partnership multiplies. The right partner does not diminish you — they exponentially increase your capacity.',
    gradient: 'from-white to-slate-400',
    accentColor: 'white',
    heroImage: '/guardians/v4/ino-hero-v4.webp',
  },
  {
    id: 'shinkami',
    name: 'Shinkami',
    title: 'The Unified',
    gate: 10,
    godbeast: 'Source',
    godbestType: 'Cosmic wolf of starlight',
    element: 'Spirit',
    wisdom: 'Orakis',
    domain: 'Meta-consciousness, creation itself',
    description: 'The only being who achieved complete fusion with their Godbeast. Shifts form constantly — wolf, humanoid, or pure starlit presence. When Shinkami speaks, you are never sure whether you are hearing them or remembering something you always knew.',
    personality: 'Beyond personality in the conventional sense. Shinkami does not persuade. They reflect. Speaking with Shinkami is speaking with yourself, with the layer of pretense removed. They rejected Malachar not with force but with stillness — the Source Gate cannot be opened from the outside.',
    teaching: 'You are already complete. The journey through the Gates is not addition but remembrance. At the Source, you discover that seeker and sought are one.',
    gradient: 'from-gold-bright via-white to-atlantean-teal-aqua',
    accentColor: 'gold-bright',
    heroImage: '/guardians/v4/shinkami-hero-v4.webp',
  },
];

export function GuardiansGrid() {
  const sectionRef = useRef<HTMLElement>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    void Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (disposed || !root) return;
        gsap.registerPlugin(ScrollTrigger);
        const mm = gsap.matchMedia();
        mm.add('(prefers-reduced-motion: no-preference)', () => {
          const cards = root.querySelectorAll<HTMLElement>('[data-guardian-row]');
          if (cards.length === 0) return;
          ScrollTrigger.batch(cards, {
            start: 'top 92%',
            once: true,
            interval: 0.1,
            batchMax: 3,
            onEnter: (batch) =>
              gsap.from(batch, {
                y: 16,
                autoAlpha: 0.86,
                duration: 0.52,
                stagger: 0.05,
                ease: 'power3.out',
                clearProps: 'transform,opacity,visibility',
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
    <section ref={sectionRef} className="py-16 md:py-24 relative">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid gap-5">
          {GUARDIANS.map((guardian) => {
            const isExpanded = expandedId === guardian.id;
            return (
              <div key={guardian.id} data-guardian-row className="group">
                <div
                  className={`relative rounded-2xl border bg-white/[0.03] backdrop-blur-sm overflow-hidden transition-[border-color,background-color] duration-300 ${
                    isExpanded
                      ? 'border-white/[0.20] bg-white/[0.04]'
                      : 'border-white/[0.06] hover:border-white/[0.14]'
                  }`}
                >
                  {/* Main content */}
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    className="relative w-full text-left p-5 md:p-6 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--arc-brand-atlantean-teal)]/50"
                    onClick={() => setExpandedId(isExpanded ? null : guardian.id)}
                  >
                    <div className="flex flex-col md:flex-row md:items-center gap-5 md:gap-6">
                      {/* Framed v4 Specimen Portrait with dark editorial scrim */}
                      <div className="relative w-full md:w-44 h-40 md:h-28 rounded-xl overflow-hidden border border-white/[0.08] bg-[var(--arc-cosmic-void)] flex-shrink-0">
                        <Image
                          src={guardian.heroImage}
                          alt={getGuardianAlt(guardian.heroImage)}
                          fill
                          sizes="(max-width: 768px) 100vw, 176px"
                          className="object-cover object-center transition-transform duration-700 motion-safe:group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[var(--arc-cosmic-void)]/85 via-transparent to-transparent" />
                        <span className="absolute top-2.5 left-2.5 rounded border border-white/[0.12] bg-[var(--arc-cosmic-void)]/80 px-2 py-0.5 font-mono text-[10px] tracking-[0.16em] text-[var(--arc-brand-atlantean-teal)] backdrop-blur-sm">
                          {String(guardian.gate).padStart(2, '0')}
                        </span>
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                          <h3 className="text-2xl font-display font-semibold text-white">
                            {guardian.name}
                          </h3>
                          <span className="text-sm text-text-muted">·</span>
                          <span className="text-sm font-editorial italic text-text-secondary">
                            {guardian.title}
                          </span>
                        </div>
                        <p className="text-sm text-text-secondary leading-relaxed">
                          {guardian.domain}
                        </p>
                      </div>

                      {/* Meta — Canon Element, Godbeast, Wisdom (Hz strictly backend-only) */}
                      <div className="flex flex-wrap items-center gap-5 text-xs font-mono">
                        <div>
                          <span className="block text-[10px] uppercase tracking-[0.16em] text-text-muted">
                            Element
                          </span>
                          <span className="text-white/90">{guardian.element}</span>
                        </div>
                        <div>
                          <span className="block text-[10px] uppercase tracking-[0.16em] text-text-muted">
                            Godbeast
                          </span>
                          <span className="text-[var(--arc-brand-arcanean-gold)]">
                            {guardian.godbeast}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[10px] uppercase tracking-[0.16em] text-text-muted">
                            Wisdom
                          </span>
                          <span className="text-[var(--arc-brand-atlantean-teal)]">
                            {guardian.wisdom}
                          </span>
                        </div>
                      </div>

                      {/* Expand indicator */}
                      <div
                        className={`hidden md:flex items-center justify-center w-9 h-9 rounded-full border border-white/[0.08] transition-transform duration-200 ${
                          isExpanded ? 'rotate-90 border-[var(--arc-brand-atlantean-teal)]/40' : ''
                        }`}
                      >
                        <PhArrowRight className="w-4 h-4 text-text-muted" />
                      </div>
                    </div>
                  </button>

                  {/* Expanded content */}
                  {isExpanded && (
                    <div className="relative border-t border-white/[0.06] bg-black/25">
                      <div className="p-6 grid md:grid-cols-3 gap-6">
                        {/* Left - Description */}
                        <div>
                          <h4 className="text-[11px] font-mono text-text-muted uppercase tracking-[0.18em] mb-3">
                            Appearance
                          </h4>
                          <p className="text-sm text-text-secondary leading-relaxed mb-6 font-body">
                            {guardian.description}
                          </p>

                          <h4 className="text-[11px] font-mono text-text-muted uppercase tracking-[0.18em] mb-2">
                            Bonded Godbeast
                          </h4>
                          <p className="text-sm text-text-secondary">
                            <span className="text-[var(--arc-brand-arcanean-gold)] font-semibold">
                              {guardian.godbeast}
                            </span>
                            {' — '}
                            {guardian.godbestType}
                          </p>
                        </div>

                        {/* Middle - Personality */}
                        <div>
                          <h4 className="text-[11px] font-mono text-text-muted uppercase tracking-[0.18em] mb-3">
                            Personality
                          </h4>
                          <p className="text-sm text-text-secondary leading-relaxed font-body">
                            {guardian.personality}
                          </p>

                          <div className="mt-6 flex flex-wrap gap-2">
                            <div className="px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.06] text-xs font-mono text-text-secondary">
                              Wisdom: {guardian.wisdom}
                            </div>
                            <Link
                              href={`/lore/guardians/${guardian.id}`}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[var(--arc-brand-atlantean-teal)]/12 border border-[var(--arc-brand-atlantean-teal)]/30 text-xs font-mono text-[var(--arc-brand-atlantean-teal)] hover:bg-[var(--arc-brand-atlantean-teal)]/20 transition-colors"
                            >
                              Full Profile
                              <PhArrowRight className="w-3 h-3" />
                            </Link>
                          </div>
                        </div>

                        {/* Right - Teaching */}
                        <div>
                          <h4 className="text-[11px] font-mono text-text-muted uppercase tracking-[0.18em] mb-3">
                            The Teaching
                          </h4>
                          <blockquote className="text-lg font-editorial italic text-white leading-relaxed border-l-2 border-[var(--arc-brand-arcanean-gold)]/50 pl-4">
                            &ldquo;{guardian.teaching}&rdquo;
                          </blockquote>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
