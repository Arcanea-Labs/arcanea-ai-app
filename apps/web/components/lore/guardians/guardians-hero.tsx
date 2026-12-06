/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions, @typescript-eslint/ban-ts-comment, @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-function-type, react-hooks/exhaustive-deps, react-hooks/set-state-in-effect, react-hooks/rules-of-hooks, react-hooks/purity, react-hooks/refs, react-hooks/static-components, react-hooks/immutability, react-hooks/preserve-manual-memoization, jsx-a11y/alt-text, @next/next/no-img-element, @next/next/no-html-link-for-pages, react/no-unescaped-entities */
'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { PhShield } from '@/lib/phosphor-icons';

const HERO_SPECIMENS = [
  {
    index: '01',
    name: 'Lyssandria',
    gate: 'Foundation',
    element: 'Earth',
    image: '/guardians/v4/lyssandria-hero-v4.webp',
    href: '/lore/guardians/lyssandria',
  },
  {
    index: '03',
    name: 'Draconia',
    gate: 'Fire',
    element: 'Fire',
    image: '/guardians/v4/draconia-hero-v4.webp',
    href: '/lore/guardians/draconia',
  },
  {
    index: '06',
    name: 'Lyria',
    gate: 'Sight',
    element: 'Void',
    image: '/guardians/v4/lyria-hero-v4.webp',
    href: '/lore/guardians/lyria',
  },
  {
    index: '07',
    name: 'Aiyami',
    gate: 'Crown',
    element: 'Spirit',
    image: '/guardians/v4/aiyami-hero-v4.webp',
    href: '/lore/guardians/aiyami',
  },
  {
    index: '10',
    name: 'Shinkami',
    gate: 'Source',
    element: 'Spirit',
    image: '/guardians/v4/shinkami-hero-v4.webp',
    href: '/lore/guardians/shinkami',
  },
] as const;

export function GuardiansHero() {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = heroRef.current;
    if (!root) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    void import('gsap').then(({ gsap }) => {
      if (disposed || !root) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const ring = root.querySelector<SVGPathElement>('[data-orbit-ring]');
        if (ring) {
          const length = ring.getTotalLength();
          gsap.set(ring, { strokeDasharray: length, strokeDashoffset: length });
          gsap.to(ring, {
            strokeDashoffset: 0,
            duration: 1.4,
            ease: 'power2.out',
          });
        }

        if (window.performance.now() <= 450) {
          const items = root.querySelectorAll<HTMLElement>('[data-hero-arrive]');
          if (items.length > 0) {
            gsap.fromTo(
              items,
              { y: 12, opacity: 0.9 },
              {
                y: 0,
                opacity: 1,
                duration: 0.52,
                stagger: 0.06,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
                overwrite: 'auto',
              },
            );
          }
        }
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
      className="relative overflow-hidden pt-20 pb-16 md:pt-24 md:pb-20"
    >
      {/* Background stage + authored SVG orbital hairline */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_20%,rgba(0,188,212,0.08),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_50%_80%,rgba(13,71,161,0.06),transparent_70%)]" />
        <svg
          className="absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 opacity-20"
          viewBox="0 0 400 400"
          fill="none"
        >
          <circle
            data-orbit-ring
            cx="200"
            cy="200"
            r="172"
            stroke="url(#guardiansOrbitGrad)"
            strokeWidth="1"
          />
          <circle
            cx="200"
            cy="200"
            r="128"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1"
            strokeDasharray="4 8"
          />
          <defs>
            <linearGradient id="guardiansOrbitGrad" x1="0" y1="0" x2="400" y2="400">
              <stop offset="0%" stopColor="var(--arc-brand-atlantean-teal)" stopOpacity="0.65" />
              <stop offset="50%" stopColor="var(--arc-brand-arcanean-gold)" stopOpacity="0.45" />
              <stop offset="100%" stopColor="var(--arc-brand-cosmic-blue)" stopOpacity="0.65" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        <div className="text-center max-w-3xl mx-auto">
          <div
            data-hero-arrive
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.08] mb-6 backdrop-blur-sm"
          >
            <PhShield className="w-3.5 h-3.5 text-[var(--arc-brand-atlantean-teal)]" />
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[var(--arc-brand-atlantean-teal)]">
              Keepers of the Ten Gates
            </span>
          </div>

          <h1
            data-hero-arrive
            className="text-5xl md:text-6xl lg:text-7xl font-display font-semibold tracking-[-0.03em] leading-[1.02] mb-6 text-white [text-wrap:balance]"
          >
            The Ten Guardians
          </h1>

          <p
            data-hero-arrive
            className="text-xl text-text-secondary max-w-2xl mx-auto font-editorial italic mb-3 leading-relaxed"
          >
            &ldquo;They are not merely powerful. They are the Ten who chose to stand
            between creation and dissolution — each one an axis upon which
            existence turns.&rdquo;
          </p>

          <p
            data-hero-arrive
            className="text-xs text-text-muted font-mono tracking-[0.18em] uppercase mb-6"
          >
            Legends of Arcanea · Book III
          </p>

          <p
            data-hero-arrive
            className="text-base text-text-secondary max-w-2xl mx-auto font-body leading-relaxed"
          >
            The Ten Guardians are not gods in the petitioning sense. They guard
            the Gates of awakening and ask that those who pass through earn
            the passage. Each carries a bonded Godbeast, an element, and a
            living teaching.
          </p>
        </div>

        {/* Curated Specimen Strip — clean v4 obsidian portraits with dark scrims */}
        <div
          data-hero-arrive
          className="mt-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4"
        >
          {HERO_SPECIMENS.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="group relative aspect-[16/10] sm:aspect-[4/3] overflow-hidden rounded-xl border border-white/[0.08] bg-[var(--arc-cosmic-void)] transition-[border-color,transform] duration-300 hover:border-[var(--arc-brand-atlantean-teal)]/40 motion-safe:hover:-translate-y-0.5"
            >
              <Image
                src={item.image}
                alt={`${item.name}, Guardian of the ${item.gate} Gate`}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 220px"
                className="object-cover object-center opacity-90 transition-transform duration-700 motion-safe:group-hover:scale-105"
                priority={item.index === '01' || item.index === '03'}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--arc-cosmic-void)] via-[var(--arc-cosmic-void)]/35 to-transparent" />
              <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2">
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--arc-brand-atlantean-teal)]">
                    [{item.index}] {item.gate}
                  </span>
                  <span className="text-sm font-display font-semibold text-white">
                    {item.name}
                  </span>
                </div>
                <span className="font-mono text-[10px] text-white/55">
                  {item.element}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
