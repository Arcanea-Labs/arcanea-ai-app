"use client";

import Image from "next/image";
import { m, EASE } from "@/lib/motion";
import type { Gate } from "@/lib/onboarding/gates";

export const SERIF = {
  fontFamily: "var(--font-editorial), Georgia, serif",
} as const;

export function GuardianPortrait({
  gate,
  reduced,
}: {
  gate: Gate;
  reduced: boolean;
}) {
  return (
    <m.div
      initial={reduced ? false : { opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: reduced ? 0 : 1.1, ease: EASE.smooth }}
      className="relative mx-auto mt-6 h-56 w-44 overflow-hidden rounded-[2rem] border border-white/10 sm:h-72 sm:w-56"
      style={{ boxShadow: `0 0 90px ${gate.color}33` }}
    >
      {gate.portrait ? (
        <Image
          src={gate.portrait}
          alt={`${gate.guardian}, Guardian of the ${gate.gate} Gate`}
          fill
          sizes="(min-width: 640px) 224px, 176px"
          className="object-cover"
          priority
        />
      ) : (
        <div
          role="img"
          aria-label={`${gate.guardian}, Guardian of the ${gate.gate} Gate`}
          className="flex h-full w-full flex-col items-center justify-center"
          style={{
            background: `radial-gradient(circle at 50% 40%, ${gate.color}33, transparent 70%)`,
          }}
        >
          <span
            className="text-6xl"
            style={{
              ...SERIF,
              color: `color-mix(in srgb, ${gate.color} 62%, white)`,
            }}
          >
            {gate.hz}
          </span>
          <span className="mt-1 text-xs tracking-[0.3em] text-white/50">
            HZ
          </span>
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[var(--arc-cosmic-void)]/80 to-transparent" />
    </m.div>
  );
}

export function Heading({
  id,
  refEl,
  children,
}: {
  id: string;
  refEl: React.RefObject<HTMLHeadingElement | null>;
  children: React.ReactNode;
}) {
  return (
    <h2
      id={id}
      ref={refEl}
      tabIndex={-1}
      className="text-4xl leading-tight outline-none sm:text-6xl"
      style={SERIF}
    >
      {children}
    </h2>
  );
}

export function Choice({
  label,
  line,
  hint,
  selected,
  onClick,
  wide,
}: {
  label: string;
  line: string;
  hint?: string;
  selected: boolean;
  onClick: () => void;
  wide?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`group relative min-h-14 rounded-2xl border px-5 py-4 text-left transition-[border-color,background-color,transform] duration-200 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--begin-accent)] motion-reduce:transition-none motion-reduce:active:scale-100 ${
        selected
          ? "border-[var(--begin-accent)] bg-white/[0.08]"
          : "border-white/10 bg-white/[0.03] hover:border-white/30 hover:bg-white/[0.06]"
      } ${wide ? "flex items-baseline justify-between gap-4" : ""}`}
    >
      <span className="block">
        <span className="block text-base text-white">{label}</span>
        <span className="mt-0.5 block text-xs text-white/50">{line}</span>
      </span>
      {hint && (
        <span
          className="hidden font-mono text-[11px] text-white/30 sm:block"
          aria-hidden="true"
        >
          {hint}
        </span>
      )}
    </button>
  );
}

export function PrimaryButton({
  children,
  onClick,
  type = "button",
  disabled,
  dark,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  dark: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{ color: dark ? "var(--arc-cosmic-void)" : "white" }}
      className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--begin-accent)] px-6 text-sm font-medium transition-[opacity,transform,filter] duration-200 hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none motion-reduce:active:scale-100"
    >
      {children}
    </button>
  );
}

export function BackLink({ onClick }: { onClick: () => void }) {
  return (
    <div className="mt-8">
      <button
        type="button"
        onClick={onClick}
        className="text-xs text-white/40 underline underline-offset-2 transition-colors hover:text-white/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--begin-accent)]"
      >
        Back
      </button>
    </div>
  );
}
