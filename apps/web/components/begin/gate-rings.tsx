"use client";

import { m } from "@/lib/motion";
import { GATES } from "@/lib/onboarding/gates";

interface GateRingsProps {
  /** How many of the ten rings are lit (0-10). */
  lit: number;
  /** Index of the ring that carries the accent colour, or null. */
  focus: number | null;
  accent: string;
  reduced: boolean;
}

const CENTER = 300;
const R0 = 44;
const STEP = 25;

/**
 * Ten concentric rings, one per Gate. The scene's backdrop and its progress
 * indicator in one: each answered step lights the next ring.
 * Decorative, so hidden from assistive tech.
 */
export function GateRings({ lit, focus, accent, reduced }: GateRingsProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 600 600"
      className="pointer-events-none absolute text-white left-1/2 top-1/2 h-[min(150vmin,1100px)] w-[min(150vmin,1100px)] -translate-x-1/2 -translate-y-1/2"
      focusable="false"
    >
      <defs>
        <radialGradient id="begin-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.28" />
          <stop offset="60%" stopColor={accent} stopOpacity="0.05" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle
        cx={CENTER}
        cy={CENTER}
        r={R0 + STEP * 6}
        fill="url(#begin-core)"
      />
      {GATES.map((g, i) => {
        const r = R0 + i * STEP;
        const isLit = i < lit;
        const isFocus = focus === i;
        return (
          <m.circle
            key={g.id}
            cx={CENTER}
            cy={CENTER}
            r={r}
            fill="none"
            strokeWidth={isFocus ? 2 : 1}
            stroke={isFocus ? accent : "currentColor"}
            initial={reduced ? false : { pathLength: 0, opacity: 0 }}
            animate={{
              pathLength: 1,
              opacity: isFocus ? 1 : isLit ? 0.34 : 0.08,
            }}
            transition={{
              duration: reduced ? 0 : 1.4,
              delay: reduced ? 0 : i * 0.07,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={
              isFocus ? { filter: `drop-shadow(0 0 6px ${accent})` } : undefined
            }
          />
        );
      })}
    </svg>
  );
}
