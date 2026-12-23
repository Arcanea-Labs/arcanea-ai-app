/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions, @typescript-eslint/ban-ts-comment, @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-function-type, react-hooks/exhaustive-deps, react-hooks/set-state-in-effect, react-hooks/rules-of-hooks, react-hooks/purity, react-hooks/refs, react-hooks/static-components, react-hooks/immutability, react-hooks/preserve-manual-memoization, jsx-a11y/alt-text, @next/next/no-img-element, @next/next/no-html-link-for-pages, react/no-unescaped-entities */
"use client";

/**
 * Arcanea brand mark. Two finishes of one emblem: the crystal render where
 * its facets can be seen, and the flat champagne cut where they would blur.
 */

import Image from "next/image";
import {
  emblemPath,
  emblemViewBox,
  wordmarkPath,
  wordmarkViewBox,
} from "@arcanea/design-system/emblem";
import crystalSrc from "@/assets/brand/arcanea-emblem-crystal.webp";

/** Below this size the crystal facets turn to noise. */
const CRYSTAL_MIN_SIZE = 40;

interface ArcaneanMarkProps {
  size?: number;
  className?: string;
  glow?: boolean;
  animate?: "none" | "pulse" | "breathe";
  /** Set where the mark is always in the first screen, such as the header. */
  eager?: boolean;
}

export function ArcaneanMark({
  size = 24,
  className = "",
  glow = false,
  animate = "none",
  eager = false,
}: ArcaneanMarkProps) {
  const animClass =
    animate === "pulse"
      ? "animate-pulse"
      : animate === "breathe"
        ? "animate-[breathe_2s_ease-in-out_infinite]"
        : "";

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${animClass} ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {glow && (
        <div
          className="absolute inset-[-4px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(0,188,212,0.2) 0%, rgba(0,188,212,0.06) 50%, transparent 70%)",
            filter: "blur(3px)",
          }}
        />
      )}
      {size < CRYSTAL_MIN_SIZE ? (
        <svg
          viewBox={emblemViewBox}
          width={size}
          height={size}
          className="relative"
          fill="var(--arc-emblem-champagne)"
          focusable="false"
        >
          <path d={emblemPath} />
        </svg>
      ) : (
        <Image
          src={crystalSrc}
          alt=""
          width={size}
          height={size}
          loading={eager ? "eager" : "lazy"}
          className="relative"
          style={{ width: size, height: size }}
        />
      )}
    </div>
  );
}

/** The drawn name. Decorative: the parent link or heading carries the label. */
export function ArcaneaWordmark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox={wordmarkViewBox}
      className={className}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path fillRule="evenodd" d={wordmarkPath} />
    </svg>
  );
}

/** Small mark for inline use (message avatars, 20px) */
export function ArcaneanMarkSmall({ className = "" }: { className?: string }) {
  return <ArcaneanMark size={20} className={className} />;
}

/** Medium mark with glow (empty state, thinking, 40px) */
export function ArcaneanMarkGlow({
  className = "",
  animate = "none" as ArcaneanMarkProps["animate"],
}) {
  return (
    <ArcaneanMark size={40} glow animate={animate} className={className} />
  );
}

export default ArcaneanMark;
