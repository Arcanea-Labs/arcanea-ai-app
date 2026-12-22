/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions, @typescript-eslint/ban-ts-comment, @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-function-type, react-hooks/exhaustive-deps, react-hooks/set-state-in-effect, react-hooks/rules-of-hooks, react-hooks/purity, react-hooks/refs, react-hooks/static-components, react-hooks/immutability, react-hooks/preserve-manual-memoization, jsx-a11y/alt-text, @next/next/no-img-element, @next/next/no-html-link-for-pages, react/no-unescaped-entities */
"use client";

import { m, MotionConfig, useInView } from "framer-motion";
import { MotionProvider } from "@/lib/motion";
import { useRef } from "react";
import Link from "next/link";
import { Plus, ArrowRight } from "@/lib/phosphor-icons";
import { CTASection } from "@/components/landing/cta-section";
import { GuardianShowcase } from "@/components/landing/guardian-showcase";
import { Reveal } from "@/components/motion/reveal";
import { FACTS } from "@/lib/facts";
import {
  SectionShell,
  SectionHeader,
} from "@/components/premium/section-shell";
import { SovereigntyPillars } from "@/components/premium/sovereignty-pillars";
import { LuminorTeamPreview } from "@/components/premium/luminor-team-preview";

/**
 * The homepage below the hero, in the TASTE.md Gate 5 order: what it is, what
 * we made with it, who helps, what you keep, objections, one action. Each
 * section answers one question. Studios, integrations, voice, the roadmap and
 * the repo registry have their own pages and are linked from the nav and footer.
 */

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

const FAQ_ITEMS = [
  {
    q: "What does it cost to start?",
    a: "An account is free. Chat runs on your own provider key and world drafts run on your Gemini key, so you pay the provider directly and Arcanea adds no markup. Image generation in Imagine uses account credits.",
  },
  {
    q: "What is a Luminor?",
    a: `An AI specialist with one craft and its own instructions: a storyteller, a composer, a systems architect. Chat offers ${FACTS.luminors} of them.`,
  },
  {
    q: "What does Arcanea remember?",
    a: "When you save a world, its characters, places, laws and events are stored in your account and stay attached to that world between sessions. Signed-in chats are saved too. An unsaved draft stays in your browser and downloads as JSON.",
  },
  {
    q: "Where do my provider keys go?",
    a: "They are saved in your browser, outside your Arcanea account. Each request carries the key through Arcanea's servers to the provider you chose.",
  },
  {
    q: "Do you train on my work?",
    a: "Arcanea does not train AI models on your work without your explicit consent. Requests go to the provider you choose, and that provider's terms apply. The privacy policy has the details.",
  },
  {
    q: "Can I sell what I create?",
    a: "Yes. You own what you make, and Arcanea takes no share of it. There is no built-in storefront for creators yet; the roadmap lists what is planned.",
  },
];

/** What /worlds/create returns; mirrors worldDraftSchema in lib/worlds/draft.ts. */
const DRAFT_PARTS = [
  { name: "Laws", detail: "what is always true, and what it costs" },
  { name: "Magic systems", detail: "how power works and who can use it" },
  { name: "Characters", detail: "names, histories, traits and voices" },
  { name: "Places", detail: "where they are and why they matter" },
  { name: "A first event", detail: "the moment the story starts from" },
  { name: "Palette and art brief", detail: "how the world should look" },
];

/** Condensed from the published World Starter at /shop/sample. */
const STARTER_RECORD = [
  {
    field: "Rule",
    value:
      "A damaged memory can be repaired only with an equally specific memory.",
  },
  {
    field: "Cost",
    value: "The repairer loses their lived connection to what they give.",
  },
  {
    field: "Pressure",
    value: "An archivist wants to preserve her father for a younger brother.",
  },
  {
    field: "Look",
    value:
      "Salt-clouded glass, copper repairs, narrow tide stairs, low morning light.",
  },
];

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--arc-brand-atlantean-teal)]";

// ---------------------------------------------------------------------------
// What it is: one sentence in, a world record out
// ---------------------------------------------------------------------------

function WorldDraftSection() {
  return (
    <SectionShell ambient="teal" size="default" id="living-world">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
        <div>
          <h2 className="max-w-xl text-balance text-3xl font-display font-bold leading-[1.08] tracking-[-0.03em] text-white md:text-5xl">
            One sentence becomes a world you can argue with.
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/60 md:text-lg">
            Describe the idea. Arcanea writes a first draft with six parts. Keep
            what surprises you, change what doesn&apos;t fit, then save it to
            your account.
          </p>
          <dl className="mt-9 max-w-xl divide-y divide-white/[0.07] border-y border-white/[0.07]">
            {DRAFT_PARTS.map((part) => (
              <div
                key={part.name}
                className="grid gap-x-6 gap-y-1 py-3.5 sm:grid-cols-[11rem_1fr]"
              >
                <dt className="text-[15px] font-medium text-white/90">
                  {part.name}
                </dt>
                <dd className="text-[15px] text-white/55">{part.detail}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href="/worlds/create"
              className={`group inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[var(--arc-brand-atlantean-teal)] px-6 text-sm font-semibold text-[var(--arc-cosmic-void)] transition-colors hover:bg-white ${FOCUS_RING}`}
            >
              Draft a world
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              />
            </Link>
            <Link
              href="/worlds"
              className={`inline-flex min-h-[44px] items-center rounded text-sm text-white/65 underline-offset-4 transition-colors hover:text-white hover:underline ${FOCUS_RING}`}
            >
              Browse shared worlds
            </Link>
          </div>
        </div>

        <figure className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 backdrop-blur-sm sm:p-8">
          <p className="font-editorial text-2xl italic leading-snug text-[var(--arc-brand-arcanean-gold)] md:text-3xl">
            &ldquo;A coastal mystery about what people choose to
            remember.&rdquo;
          </p>
          <dl className="mt-7 space-y-5">
            {STARTER_RECORD.map((row) => (
              <div key={row.field}>
                <dt className="text-[13px] text-[var(--arc-brand-atlantean-teal)]">
                  {row.field}
                </dt>
                <dd className="mt-1 text-base leading-relaxed text-white/80">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
          <figcaption className="mt-7 border-t border-white/[0.08] pt-5 text-sm leading-relaxed text-white/55">
            From the World Starter, an AI-assisted original example with the
            finished scene and editable files.{" "}
            <Link
              href="/shop/sample"
              className={`rounded text-white/85 underline underline-offset-4 hover:text-white ${FOCUS_RING}`}
            >
              Read it free, no account needed
            </Link>
          </figcaption>
        </figure>
      </div>
    </SectionShell>
  );
}

// ---------------------------------------------------------------------------
// Who helps: the Luminor specialists
// ---------------------------------------------------------------------------

function LuminorTeamSection() {
  return (
    <SectionShell ambient="teal" size="compact" id="luminor-team">
      <div className="max-w-5xl mx-auto px-6">
        <SectionHeader
          title="Ask someone who knows the craft"
          subtitle={
            <>
              Take a scene to the Storyteller, a score to the Composer, a
              stubborn bug to the Debugger. Not sure who fits? Ask Lumina.
            </>
          }
          accent="white"
        />
        <LuminorTeamPreview />
      </div>
    </SectionShell>
  );
}

// ---------------------------------------------------------------------------
// What you keep
// ---------------------------------------------------------------------------

function SovereigntySection() {
  return (
    <SectionShell ambient="gold" size="default" id="sovereignty">
      <div className="max-w-6xl mx-auto px-6">
        <SectionHeader
          title="What you make is yours"
          subtitle="Your worlds, your keys and your files. Take them with you whenever you like."
          accent="white"
        />
        <SovereigntyPillars />
        <Reveal y={12}>
          <p className="mt-10 text-center">
            <Link
              href="/privacy"
              className={`inline-flex min-h-[44px] items-center rounded text-sm text-white/65 underline underline-offset-4 transition-colors hover:text-white ${FOCUS_RING}`}
            >
              Read the privacy policy
            </Link>
          </p>
        </Reveal>
      </div>
    </SectionShell>
  );
}

// ---------------------------------------------------------------------------
// FAQ
// ---------------------------------------------------------------------------

function FAQItem({ item }: { item: (typeof FAQ_ITEMS)[number] }) {
  return (
    <details className="group border-b border-white/[0.08]">
      <summary
        className={`flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-5 text-base font-medium leading-snug text-white/85 transition-colors hover:text-white [&::-webkit-details-marker]:hidden ${FOCUS_RING}`}
      >
        {item.q}
        <Plus
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-white/60 transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
        />
      </summary>
      <p className="max-w-2xl pb-6 text-[15px] leading-relaxed text-white/65">
        {item.a}
      </p>
    </details>
  );
}

function FAQInline() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section ref={ref} className="py-24 md:py-32">
      <div className="max-w-3xl mx-auto px-6">
        <m.div
          className="text-center mb-14"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl md:text-4xl font-display font-bold tracking-tight">
            Before you start
          </h2>
        </m.div>

        <div>
          {FAQ_ITEMS.map((item) => (
            <FAQItem key={item.q} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Exported below-fold composition
// ---------------------------------------------------------------------------

export function V3BelowFold() {
  return (
    <MotionProvider>
      <MotionConfig reducedMotion="user">
        <WorldDraftSection />
        <GuardianShowcase />
        <LuminorTeamSection />
        <SovereigntySection />
        <FAQInline />
        <CTASection />
      </MotionConfig>
    </MotionProvider>
  );
}
