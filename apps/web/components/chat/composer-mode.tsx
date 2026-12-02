"use client";

import { useRef } from "react";
import { PhChatCircle, PhImage } from "@/lib/phosphor-icons";
import type { ComposerMode } from "@/lib/chat/thread-image";

const MODES: ReadonlyArray<{
  id: ComposerMode;
  label: string;
  icon: typeof PhImage;
}> = [
  { id: "chat", label: "Chat", icon: PhChatCircle },
  { id: "image", label: "Image", icon: PhImage },
];

/**
 * What the composer makes when the creator presses send. One input, two
 * outputs: a reply in the conversation, or an image in the conversation.
 */
export function ComposerModeSwitch({
  mode,
  onChange,
  disabled,
}: {
  mode: ComposerMode;
  onChange: (mode: ComposerMode) => void;
  disabled?: boolean;
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  function move(from: number, step: number) {
    const next = (from + step + MODES.length) % MODES.length;
    onChange(MODES[next].id);
    refs.current[next]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label="What to create"
      className="flex items-center rounded-lg border border-white/[0.06] bg-white/[0.03] p-0.5"
    >
      {MODES.map((option, index) => {
        const selected = option.id === mode;
        const Icon = option.icon;
        return (
          <button
            key={option.id}
            ref={(element) => {
              refs.current[index] = element;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            disabled={disabled}
            onClick={() => onChange(option.id)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                event.preventDefault();
                move(index, 1);
              } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                event.preventDefault();
                move(index, -1);
              }
            }}
            className={`flex min-h-[40px] items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--arc-brand-atlantean-teal)]/40 disabled:opacity-40 motion-reduce:transition-none ${
              selected
                ? "bg-white/[0.08] text-[var(--arc-text-primary)]"
                : "text-[var(--arc-text-secondary)] hover:text-[var(--arc-text-primary)]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
