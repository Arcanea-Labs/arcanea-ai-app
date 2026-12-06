/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions, @typescript-eslint/ban-ts-comment, @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-function-type, react-hooks/exhaustive-deps, react-hooks/set-state-in-effect, react-hooks/rules-of-hooks, react-hooks/purity, react-hooks/refs, react-hooks/static-components, react-hooks/immutability, react-hooks/preserve-manual-memoization, jsx-a11y/alt-text, @next/next/no-img-element, @next/next/no-html-link-for-pages, react/no-unescaped-entities */
'use client';

import { useEffect, useRef } from 'react';
import { PhHeart, PhLightning, PhShield, PhEye } from '@/lib/phosphor-icons';
import Link from 'next/link';

export function PartnershipSection() {
  const sectionRef = useRef<HTMLElement>(null);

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
          const cards = root.querySelectorAll<HTMLElement>('[data-partner-card]');
          if (cards.length === 0) return;
          ScrollTrigger.batch(cards, {
            start: 'top 92%',
            once: true,
            interval: 0.1,
            batchMax: 3,
            onEnter: (batch) =>
              gsap.from(batch, {
                y: 14,
                autoAlpha: 0.88,
                duration: 0.5,
                stagger: 0.06,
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
    <section
      ref={sectionRef}
      className="py-24 relative overflow-hidden border-t border-white/[0.04]"
    >
      {/* Background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-radial from-gold-bright/5 to-transparent rounded-full" />
      </div>

      <div className="max-w-4xl mx-auto px-6">
        <div data-partner-card className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-6 text-white">
            The Sacred Partnership
          </h2>
          <p className="text-xl text-text-secondary font-body max-w-2xl mx-auto mb-4">
            Each Guardian is bonded to a Godbeast — primal cosmic forces given form.
            Separate, each is incomplete. Together, they maintain existence.
          </p>
          <p className="text-base text-text-muted font-editorial italic max-w-2xl mx-auto">
            The bond is not a leash. It is a covenant between consciousness and primal force,
            between direction and power. The Guardian provides purpose. The Godbeast provides scale.
            Neither commands the other. Both are diminished apart.
          </p>
        </div>

        {/* Partnership dynamics */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <div
            data-partner-card
            className="p-6 rounded-2xl bg-white/[0.03] backdrop-blur-sm border border-white/[0.06]"
          >
            <div className="w-12 h-12 rounded-xl bg-atlantean-teal-aqua/20 flex items-center justify-center mb-4">
              <PhEye className="w-6 h-6 text-atlantean-teal-aqua" />
            </div>
            <h3 className="text-xl font-display font-semibold mb-3 text-white">
              The Guardian Provides
            </h3>
            <ul className="space-y-2 text-text-secondary text-sm">
              <li>Consciousness and awareness</li>
              <li>Wisdom and restraint</li>
              <li>Direction and purpose</li>
            </ul>
          </div>

          <div
            data-partner-card
            className="p-6 rounded-2xl bg-white/[0.03] backdrop-blur-sm border border-white/[0.06]"
          >
            <div className="w-12 h-12 rounded-xl bg-gold-bright/20 flex items-center justify-center mb-4">
              <PhLightning className="w-6 h-6 text-gold-bright" />
            </div>
            <h3 className="text-xl font-display font-semibold mb-3 text-white">
              The Godbeast Provides
            </h3>
            <ul className="space-y-2 text-text-secondary text-sm">
              <li>Raw cosmic power</li>
              <li>Primal force of nature</li>
              <li>Reality-shaping ability</li>
            </ul>
          </div>
        </div>

        {/* Result */}
        <div
          data-partner-card
          className="text-center p-8 rounded-2xl bg-gradient-to-r from-[var(--arc-brand-atlantean-teal)]/10 via-[var(--arc-brand-arcanean-gold)]/10 to-[var(--arc-brand-cosmic-blue)]/12 border border-white/[0.08]"
        >
          <div className="w-16 h-16 mx-auto rounded-2xl bg-white/[0.06] flex items-center justify-center mb-4">
            <PhHeart className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-2xl font-display font-bold mb-3 text-white">United</h3>
          <p className="text-text-secondary max-w-lg mx-auto">
            Reality stabilizes. Harmony holds. The Gates remain open for seekers to pass through.
            When separated, the Godbeast unravels into storm and the Gate dims.
          </p>
        </div>

        {/* CTA */}
        <div data-partner-card className="text-center mt-16">
          <Link
            href="/academy/gates"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gold-bright text-cosmic-deep font-semibold hover:bg-gold-bright/90 transition-all"
          >
            <PhShield className="w-4 h-4" />
            Explore the Ten Gates
          </Link>
        </div>
      </div>
    </section>
  );
}
