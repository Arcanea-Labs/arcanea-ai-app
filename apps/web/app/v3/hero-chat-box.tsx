/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions, @typescript-eslint/ban-ts-comment, @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-function-type, react-hooks/exhaustive-deps, react-hooks/set-state-in-effect, react-hooks/rules-of-hooks, react-hooks/purity, react-hooks/refs, react-hooks/static-components, react-hooks/immutability, react-hooks/preserve-manual-memoization, jsx-a11y/alt-text, @next/next/no-img-element, @next/next/no-html-link-for-pages, react/no-unescaped-entities */
"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import navLogo from "@/assets/brand/arcanea-mark.jpg";
import { trackCtaClick } from "@/lib/analytics/track";
import {
  PhPencil,
  PhFeather,
  PhPaintBrush,
  PhMusicNotes as MusicNote,
} from "@/lib/phosphor-icons";

// ---------------------------------------------------------------------------
// Starter cards — the 4 creation modes
// ---------------------------------------------------------------------------

const STARTER_CARDS = [
  {
    icon: PhPencil,
    label: "Draft a world",
    prompt:
      "A city that burns its own memories for warmth, and the archivist who refuses to give hers up.",
    href: "/worlds/create",
  },
  {
    icon: PhFeather,
    label: "Write a scene",
    prompt:
      "Write an opening scene where two people want the same thing for opposite reasons. Keep it in one room and end on a choice.",
  },
  {
    icon: PhPaintBrush,
    label: "Set the look",
    prompt:
      "Help me set the visual direction for my world: palette, light, materials, camera distance, and what never appears in frame.",
  },
  {
    icon: MusicNote,
    label: "Score a scene",
    prompt:
      "Write a music brief for one scene in my world: tempo, instruments, mood, and the moment it turns.",
  },
];

// ---------------------------------------------------------------------------
// Component — Direct-to-chat, no preview intermediary
// ---------------------------------------------------------------------------

export function HeroChatBox() {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [message, setMessage] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [message]);

  const goToChat = (text: string) => {
    const trimmed = text.trim();
    // Next.js router for instant SPA navigation (no full page reload).
    // An empty box still opens chat: the primary CTA is never a dead control.
    router.push(
      trimmed ? `/chat?prompt=${encodeURIComponent(trimmed)}` : "/chat",
    );
  };

  // Typed prompts only. The event carries no properties: the prompt text is
  // the creator's and never leaves the page as analytics.
  const submit = () => {
    trackCtaClick({ cta: "hero_submit", location: "home_hero" });
    goToChat(message);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const hasText = message.trim().length > 0;

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        className={`relative rounded-2xl border transition-[border-color,box-shadow] duration-200 bg-white/[0.05] backdrop-blur-xl ${
          isFocused
            ? "border-[var(--arc-brand-atlantean-teal)]/60 shadow-[0_8px_40px_rgba(0,0,0,0.5)]"
            : "border-white/[0.14] shadow-[0_4px_20px_rgba(0,0,0,0.4)] hover:border-white/[0.24]"
        }`}
      >
        <div className="relative flex items-end">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="A city that sells its memories to stay warm…"
            aria-label="Describe what you want to create"
            name="prompt"
            autoComplete="off"
            rows={1}
            className="flex-1 px-5 py-4 bg-transparent text-white/95 placeholder-white/50 resize-none focus:outline-none font-sans text-base leading-relaxed"
            style={{ minHeight: "56px", maxHeight: "120px" }}
          />

          {/* Model info & Send action */}
          <div className="flex items-center gap-2 p-2.5 pr-3">
            <button
              type="button"
              onClick={submit}
              className="inline-flex h-10 items-center justify-center gap-1.5 px-4 rounded-xl font-sans font-semibold text-sm transition-[background-color,transform] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white bg-[var(--arc-brand-atlantean-teal)] text-[var(--arc-cosmic-void)] hover:bg-white active:scale-[0.97]"
              aria-label={hasText ? "Start creating in chat" : "Open chat"}
            >
              <span>{hasText ? "Create" : "Start"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Honest access line — no simulated metrics */}
      <p className="mt-2.5 px-2 text-center text-[13px] leading-relaxed text-white/60">
        Chat runs on your own provider key.{" "}
        <a
          href="/settings/providers"
          className="rounded text-white/85 underline underline-offset-4 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--arc-brand-atlantean-teal)]"
        >
          Add your key
        </a>
        {" or "}
        <a
          href="/auth/signup"
          className="rounded text-white/85 underline underline-offset-4 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--arc-brand-atlantean-teal)]"
        >
          create a free account
        </a>{" "}
        to keep your worlds.
      </p>

      {/* Starter cards — 4 creation modes */}
      <div className="mt-5 grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-center gap-2">
        {STARTER_CARDS.map((card) => {
          const Icon = card.icon;
          const handleClick = () => {
            trackCtaClick({
              cta: `chip_${card.label.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`,
              location: "home_hero",
            });
            if ("href" in card && card.href) {
              const sep = card.href.includes("?") ? "&" : "?";
              router.push(
                `${card.href}${sep}prompt=${encodeURIComponent(card.prompt)}`,
              );
            } else {
              goToChat(card.prompt);
            }
          };
          return (
            <button
              key={card.label}
              type="button"
              onClick={handleClick}
              className="group flex min-h-[44px] items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-[13px] text-white/75 hover:text-white/90 bg-white/[0.04] hover:bg-gradient-to-r hover:from-[var(--arc-brand-atlantean-teal)]/[0.06] hover:to-transparent border border-white/[0.08] hover:border-[var(--arc-brand-atlantean-teal)]/20 hover:shadow-[0_0_16px_color-mix(in_srgb,var(--arc-brand-atlantean-teal)_6%,transparent)] active:scale-[0.98] transition-[color,background-color,border-color,box-shadow,transform] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--arc-brand-atlantean-teal)]"
              aria-label={`${card.label}: ${card.prompt}`}
            >
              <Icon
                aria-hidden="true"
                className="w-3.5 h-3.5 text-white/55 group-hover:text-[var(--arc-brand-atlantean-teal)] transition-colors"
              />
              {card.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
