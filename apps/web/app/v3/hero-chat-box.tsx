/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions, @typescript-eslint/ban-ts-comment, @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-function-type, react-hooks/exhaustive-deps, react-hooks/set-state-in-effect, react-hooks/rules-of-hooks, react-hooks/purity, react-hooks/refs, react-hooks/static-components, react-hooks/immutability, react-hooks/preserve-manual-memoization, jsx-a11y/alt-text, @next/next/no-img-element, @next/next/no-html-link-for-pages, react/no-unescaped-entities */
"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { trackCtaClick } from "@/lib/analytics/track";

// ---------------------------------------------------------------------------
// Component: one idea in, the world maker opens with it filled in
// ---------------------------------------------------------------------------

const inlineLink =
  "rounded text-white underline underline-offset-4 hover:text-[var(--arc-emblem-champagne)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--arc-emblem-champagne)]";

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

  // The world maker drafts the characters, places and rules the headline
  // promises. An empty box still opens it: the button is never a dead control.
  const openWorldMaker = (text: string) => {
    const trimmed = text.trim();
    router.push(
      trimmed
        ? `/worlds/create?prompt=${encodeURIComponent(trimmed)}`
        : "/worlds/create",
    );
  };

  // Typed prompts only. The event carries no properties: the prompt text is
  // the creator's and never leaves the page as analytics.
  const submit = () => {
    trackCtaClick({ cta: "hero_submit", location: "home_hero" });
    openWorldMaker(message);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Safari ends a composition before this event and reports key code 229.
    const composing = e.nativeEvent.isComposing || e.keyCode === 229;
    if (e.key === "Enter" && !e.shiftKey && !composing) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        className={`relative rounded-2xl border transition-[border-color,box-shadow] duration-200 bg-[color-mix(in_srgb,var(--arc-emblem-obsidian)_80%,transparent)] backdrop-blur-xl ${
          isFocused
            ? "border-[var(--arc-emblem-champagne)] shadow-[0_8px_40px_rgba(0,0,0,0.5)]"
            : "border-white/[0.14] shadow-[0_4px_20px_rgba(0,0,0,0.4)] hover:border-white/[0.24]"
        }`}
      >
        <div className="relative flex items-end">
          <textarea
            maxLength={500}
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Describe your idea…"
            aria-label="Describe what you want to create"
            name="prompt"
            autoComplete="off"
            rows={1}
            className="flex-1 px-5 py-4 bg-transparent text-white/95 placeholder-white/50 resize-none focus:outline-none font-sans text-base leading-relaxed"
            style={{ minHeight: "56px", maxHeight: "120px" }}
          />

          <div className="flex items-center gap-2 p-2.5 pr-3">
            <button
              type="button"
              onClick={submit}
              className="inline-flex h-11 items-center justify-center gap-1.5 px-4 rounded-xl font-sans font-semibold text-sm transition-[background-color,transform] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white bg-[var(--arc-emblem-champagne)] text-[var(--arc-emblem-obsidian)] hover:bg-[var(--arc-emblem-ivory)] active:scale-[0.97] motion-reduce:active:scale-100"
            >
              Create
            </button>
          </div>
        </div>
      </div>

      <p className="mt-3 px-2 text-center text-sm leading-relaxed text-white/75">
        You need a free account and your own Gemini API key. Or{" "}
        <a href="/chat" className={inlineLink}>
          open chat
        </a>
        .
      </p>
    </div>
  );
}
