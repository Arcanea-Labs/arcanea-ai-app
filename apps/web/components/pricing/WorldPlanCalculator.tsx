"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Globe, GitBranch, BookOpen } from "@/lib/phosphor-icons";
import type { PricingBillingState } from "@/app/pricing/pricing-client";
import { WELCOME_CREDITS, formatEuro } from "@/lib/billing/catalog";
import {
  CANON_ELEMENTS,
  buildWorldSeedSpec,
  estimateMonthlyPlan,
  type CanonElement,
  type WorldMedium,
} from "@/lib/billing/world-seed-engine";

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function WorldPlanCalculator({
  billing,
}: {
  billing: PricingBillingState;
}) {
  const [tab, setTab] = useState<"seed" | "calculator">("seed");

  // World Seed interactive preview state
  const [worldTitle, setWorldTitle] = useState("The Glass Meridian");
  const [premise, setPremise] = useState(
    "Archivists guard a fractured trade route where memory crystallizes into fuel.",
  );
  const [element, setElement] = useState<CanonElement>("Water");
  const [medium, setMedium] = useState<WorldMedium>("lore-bible");
  const [copiedPromptIndex, setCopiedPromptIndex] = useState<number | null>(
    null,
  );

  // Credit & plan sizing state
  const [byokOnly, setByokOnly] = useState(false);
  const [frontierChats, setFrontierChats] = useState(40);
  const [standardImages, setStandardImages] = useState(20);
  const [premiumImages, setPremiumImages] = useState(8);
  const [musicTracks, setMusicTracks] = useState(2);
  const [videoClips, setVideoClips] = useState(0);

  const seed = useMemo(
    () => buildWorldSeedSpec({ title: worldTitle, premise, element, medium }),
    [worldTitle, premise, element, medium],
  );

  const estimate = useMemo(
    () =>
      estimateMonthlyPlan({
        byokOnly,
        frontierChats,
        standardImages,
        premiumImages,
        musicTracks,
        videoClips,
      }),
    [
      byokOnly,
      frontierChats,
      standardImages,
      premiumImages,
      musicTracks,
      videoClips,
    ],
  );

  const slugName =
    seed.worldName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "world-seed";

  async function copyPrompt(text: string, index: number) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPromptIndex(index);
      setTimeout(() => setCopiedPromptIndex(null), 1800);
    } catch {
      setCopiedPromptIndex(null);
    }
  }

  return (
    <section
      aria-labelledby="interactive-world-workbench"
      className="max-w-5xl mx-auto mb-20 rounded-3xl border border-[var(--arc-cosmic-border-bright)] bg-[var(--arc-cosmic-deep)]/90 p-6 md:p-8"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[var(--arc-cosmic-border-bright)]">
        <div>
          <p className="text-[11px] font-mono text-[var(--arc-brand-atlantean-teal)] tracking-wider mb-1">
            Interactive preview &amp; sizing
          </p>
          <h2
            id="interactive-world-workbench"
            className="text-2xl font-display font-bold text-[var(--arc-text-primary)]"
          >
            Seed a world or size your monthly plan
          </h2>
          <p className="text-xs text-[var(--arc-text-secondary)] mt-1 max-w-2xl">
            No account needed to draft a canon-consistent World Seed or verify
            exact credit math from the catalog.{" "}
            {billing.live
              ? "Checkout is live below."
              : "Hosted checkout is opening soon; export your Markdown or JSON seed right now for free."}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Workbench mode"
          className="inline-flex rounded-xl border border-[var(--arc-cosmic-border-bright)] bg-[var(--arc-cosmic-void)] p-1 shrink-0"
        >
          <button
            type="button"
            role="tab"
            id="tab-world-seed"
            aria-selected={tab === "seed"}
            onClick={() => setTab("seed")}
            className={`min-h-10 px-4 py-2 rounded-lg text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)] ${
              tab === "seed"
                ? "bg-[var(--arc-cosmic-surface)] text-[var(--arc-text-primary)] border border-[var(--arc-brand-atlantean-teal)]/40"
                : "text-[var(--arc-text-secondary)] hover:text-[var(--arc-text-primary)]"
            }`}
          >
            1. World Seed Preview
          </button>
          <button
            type="button"
            role="tab"
            id="tab-credit-calc"
            aria-selected={tab === "calculator"}
            onClick={() => setTab("calculator")}
            className={`min-h-10 px-4 py-2 rounded-lg text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)] ${
              tab === "calculator"
                ? "bg-[var(--arc-cosmic-surface)] text-[var(--arc-text-primary)] border border-[var(--arc-brand-atlantean-teal)]/40"
                : "text-[var(--arc-text-secondary)] hover:text-[var(--arc-text-primary)]"
            }`}
          >
            2. Credit Calculator
          </button>
        </div>
      </div>

      {tab === "seed" ? (
        <div
          role="tabpanel"
          aria-labelledby="tab-world-seed"
          className="pt-6 grid lg:grid-cols-[0.95fr_1.05fr] gap-6"
        >
          <div className="space-y-4">
            <div>
              <label
                htmlFor="ws-title"
                className="block text-xs font-medium text-[var(--arc-text-primary)] mb-1.5"
              >
                World title
              </label>
              <input
                id="ws-title"
                type="text"
                value={worldTitle}
                onChange={(e) => setWorldTitle(e.target.value)}
                maxLength={80}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--arc-cosmic-surface)] border border-[var(--arc-cosmic-border-bright)] text-sm text-[var(--arc-text-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)]"
              />
            </div>

            <div>
              <label
                htmlFor="ws-premise"
                className="block text-xs font-medium text-[var(--arc-text-primary)] mb-1.5"
              >
                Core premise
              </label>
              <textarea
                id="ws-premise"
                rows={3}
                value={premise}
                onChange={(e) => setPremise(e.target.value)}
                maxLength={280}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--arc-cosmic-surface)] border border-[var(--arc-cosmic-border-bright)] text-sm text-[var(--arc-text-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)]"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="ws-element"
                  className="block text-xs font-medium text-[var(--arc-text-primary)] mb-1.5"
                >
                  Locked Five Element
                </label>
                <select
                  id="ws-element"
                  value={element}
                  onChange={(e) => setElement(e.target.value as CanonElement)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--arc-cosmic-surface)] border border-[var(--arc-cosmic-border-bright)] text-sm text-[var(--arc-text-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)]"
                >
                  {CANON_ELEMENTS.map((el) => (
                    <option key={el.id} value={el.id}>
                      {el.id} — {el.aspect}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="ws-medium"
                  className="block text-xs font-medium text-[var(--arc-text-primary)] mb-1.5"
                >
                  Output target
                </label>
                <select
                  id="ws-medium"
                  value={medium}
                  onChange={(e) => setMedium(e.target.value as WorldMedium)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--arc-cosmic-surface)] border border-[var(--arc-cosmic-border-bright)] text-sm text-[var(--arc-text-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)]"
                >
                  <option value="lore-bible">
                    Lore Bible &amp; Canon Rules
                  </option>
                  <option value="novel">Novel &amp; Character Arcs</option>
                  <option value="game">Game World &amp; Factions</option>
                  <option value="soundtrack">World Soundtrack Motifs</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="button"
                onClick={() =>
                  triggerDownload(
                    `${slugName}.world-seed.md`,
                    seed.markdown,
                    "text/markdown;charset=utf-8",
                  )
                }
                className="min-h-10 px-4 py-2 rounded-xl bg-gradient-to-r from-[var(--arc-brand-arcanean-gold)] to-[var(--arc-brand-atlantean-teal)] text-[var(--arc-cosmic-void)] text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)]"
              >
                Download Markdown seed
              </button>
              <button
                type="button"
                onClick={() =>
                  triggerDownload(
                    `${slugName}.world-seed.json`,
                    seed.json,
                    "application/json;charset=utf-8",
                  )
                }
                className="min-h-10 px-4 py-2 rounded-xl border border-[var(--arc-cosmic-border-bright)] text-xs font-semibold text-[var(--arc-text-primary)] hover:bg-[var(--arc-cosmic-surface)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--arc-brand-atlantean-teal)]"
              >
                Download JSON graph seed
              </button>
              <Link
                href="/chat"
                className="min-h-10 px-4 py-2 rounded-xl border border-dashed border-[var(--arc-brand-atlantean-teal)]/50 text-xs font-semibold text-[var(--arc-brand-atlantean-teal)] hover:bg-[var(--arc-brand-atlantean-teal)]/10 inline-flex items-center gap-1.5"
              >
                <Globe size={14} />
                Open in Studio chat
              </Link>
            </div>
          </div>

          <div
            aria-live="polite"
            className="rounded-2xl border border-[var(--arc-cosmic-border-bright)] bg-[var(--arc-cosmic-void)]/80 p-5 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen
                  size={15}
                  className="text-[var(--arc-brand-arcanean-gold)]"
                />
                <span className="font-display font-semibold text-base text-[var(--arc-text-primary)]">
                  {seed.worldName}
                </span>
              </div>
              <span className="text-[11px] font-mono text-[var(--arc-brand-atlantean-teal)]">
                {seed.element} · {seed.medium}
              </span>
            </div>

            <p className="text-xs text-[var(--arc-text-secondary)] leading-relaxed">
              {seed.coreTension}
            </p>

            <ul className="space-y-2.5 text-xs">
              {seed.anchors.map((anchor) => (
                <li
                  key={anchor.kind}
                  className="rounded-xl border border-[var(--arc-cosmic-border-bright)] bg-[var(--arc-cosmic-surface)]/70 p-3"
                >
                  <strong className="block text-[var(--arc-brand-arcanean-gold)] text-[11px] font-mono mb-0.5">
                    {anchor.kind}
                  </strong>
                  <span className="text-[var(--arc-text-secondary)]">
                    {anchor.detail}
                  </span>
                </li>
              ))}
            </ul>

            <div className="pt-1">
              <p className="text-[11px] font-mono text-[var(--arc-text-secondary)] mb-2">
                Ready continuation prompts (copy to BYOK or Spark)
              </p>
              <div className="space-y-2">
                {seed.starterPrompts.map((promptText, index) => (
                  <div
                    key={index}
                    className="flex items-start justify-between gap-2 rounded-xl border border-[var(--arc-cosmic-border-bright)] px-3 py-2 text-[11px] text-[var(--arc-text-secondary)]"
                  >
                    <span className="line-clamp-2">{promptText}</span>
                    <button
                      type="button"
                      onClick={() => copyPrompt(promptText, index)}
                      className="shrink-0 text-[11px] font-mono text-[var(--arc-brand-atlantean-teal)] hover:underline"
                    >
                      {copiedPromptIndex === index ? "Copied" : "Copy"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          role="tabpanel"
          aria-labelledby="tab-credit-calc"
          className="pt-6 grid lg:grid-cols-[1fr_0.95fr] gap-6"
        >
          <div className="space-y-4">
            <label className="flex items-center gap-3 rounded-xl border border-[var(--arc-cosmic-border-bright)] bg-[var(--arc-cosmic-surface)]/60 p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={byokOnly}
                onChange={(e) => setByokOnly(e.target.checked)}
                className="h-4 w-4 accent-[var(--arc-brand-atlantean-teal)]"
              />
              <span className="text-xs text-[var(--arc-text-primary)]">
                Bring My Own Key only (0 managed credits — Spark is €0 forever)
              </span>
            </label>

            <div className="grid sm:grid-cols-2 gap-3">
              {[
                {
                  id: "calc-frontier",
                  label: "Frontier chat msgs / mo (5 cr)",
                  value: frontierChats,
                  setter: setFrontierChats,
                  max: 500,
                },
                {
                  id: "calc-std-img",
                  label: "Standard images / mo (10 cr)",
                  value: standardImages,
                  setter: setStandardImages,
                  max: 250,
                },
                {
                  id: "calc-prm-img",
                  label: "Premium images / mo (25 cr)",
                  value: premiumImages,
                  setter: setPremiumImages,
                  max: 150,
                },
                {
                  id: "calc-music",
                  label: "Music tracks / mo (60 cr, planned)",
                  value: musicTracks,
                  setter: setMusicTracks,
                  max: 50,
                },
                {
                  id: "calc-video",
                  label: "Video clips / mo (150 cr, planned)",
                  value: videoClips,
                  setter: setVideoClips,
                  max: 40,
                },
              ].map((control) => (
                <div
                  key={control.id}
                  className="rounded-xl border border-[var(--arc-cosmic-border-bright)] bg-[var(--arc-cosmic-surface)]/60 p-3"
                >
                  <label
                    htmlFor={control.id}
                    className="block text-xs text-[var(--arc-text-secondary)] mb-1"
                  >
                    {control.label}
                  </label>
                  <input
                    id={control.id}
                    type="number"
                    min={0}
                    max={control.max}
                    disabled={byokOnly}
                    value={byokOnly ? 0 : control.value}
                    onChange={(e) => {
                      const parsed = Number.parseInt(e.target.value, 10);
                      control.setter(
                        Number.isFinite(parsed)
                          ? Math.min(control.max, Math.max(0, parsed))
                          : 0,
                      );
                    }}
                    className="w-full px-3 py-1.5 rounded-lg bg-[var(--arc-cosmic-void)] border border-[var(--arc-cosmic-border-bright)] text-sm font-mono text-[var(--arc-text-primary)] disabled:opacity-40"
                  />
                </div>
              ))}
            </div>
          </div>

          <div
            aria-live="polite"
            className="rounded-2xl border border-[var(--arc-brand-atlantean-teal)]/40 bg-[var(--arc-cosmic-void)]/90 p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[var(--arc-brand-atlantean-teal)]">
                  <GitBranch size={12} />
                  Recommended fit
                </span>
                <span className="text-xs font-mono text-[var(--arc-text-secondary)]">
                  {estimate.totalCredits.toLocaleString("en-US")} cr / month
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-2 mb-2">
                <h3 className="text-2xl font-display font-bold text-[var(--arc-text-primary)]">
                  {estimate.recommendedPlan.name}
                </h3>
                <span className="text-2xl font-display font-bold text-[var(--arc-brand-arcanean-gold)]">
                  {estimate.formattedMonthlyTotal}
                  <span className="text-xs font-mono font-normal text-[var(--arc-text-secondary)]">
                    /mo
                  </span>
                </span>
              </div>

              <p className="text-xs text-[var(--arc-text-secondary)] mb-4">
                {estimate.recommendedPlan.tagline}
              </p>

              <ul className="space-y-1.5 text-xs text-[var(--arc-text-secondary)]">
                <li className="flex items-center gap-2">
                  <Check
                    size={13}
                    className="text-[var(--arc-brand-atlantean-teal)] shrink-0"
                  />
                  <span>
                    Plan includes{" "}
                    <strong className="text-[var(--arc-text-primary)]">
                      {estimate.includedCredits.toLocaleString("en-US")}
                    </strong>{" "}
                    monthly credits ({WELCOME_CREDITS} welcome credits on Spark)
                  </span>
                </li>
                {estimate.topUpPacks.length > 0 ? (
                  estimate.topUpPacks.map((item) => (
                    <li key={item.pack.id} className="flex items-center gap-2">
                      <Check
                        size={13}
                        className="text-[var(--arc-brand-arcanean-gold)] shrink-0"
                      />
                      <span>
                        Top-up suggested: {item.quantity}x{" "}
                        {item.pack.credits.toLocaleString("en-US")} credits (
                        {formatEuro(item.pack.priceCents * item.quantity)})
                      </span>
                    </li>
                  ))
                ) : (
                  <li className="flex items-center gap-2">
                    <Check
                      size={13}
                      className="text-[var(--arc-brand-atlantean-teal)] shrink-0"
                    />
                    <span>
                      Headroom remaining:{" "}
                      {estimate.remainingPlanCredits.toLocaleString("en-US")}{" "}
                      credits / month
                    </span>
                  </li>
                )}
              </ul>
            </div>

            {estimate.withinWelcomeTrial && (
              <p className="rounded-xl border border-[var(--arc-brand-arcanean-gold)]/30 bg-[var(--arc-brand-arcanean-gold)]/10 px-3 py-2 text-[11px] text-[var(--arc-text-primary)]">
                Your volume fits inside Spark&apos;s {WELCOME_CREDITS} welcome
                credits before upgrading.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
