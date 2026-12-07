import type { CSSProperties } from "react";

const ELEMENT_GLOW: Record<string, string> = {
  Earth: "var(--arc-earth)",
  Water: "var(--arc-water)",
  Fire: "var(--arc-fire)",
  Air: "var(--arc-wind)",
  Void: "var(--arc-void)",
  Spirit: "var(--arc-brand-arcanean-gold)",
};

/** Inline custom property that tints a plate's glow by its Gate's element. */
export function glowStyle(element: string): CSSProperties {
  return {
    ["--plate-glow" as string]:
      ELEMENT_GLOW[element] ?? "var(--arc-brand-atlantean-teal)",
  } as CSSProperties;
}

export function ArrowIcon({
  direction = "right",
}: {
  direction?: "left" | "right";
}) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      style={direction === "left" ? { transform: "scaleX(-1)" } : undefined}
    >
      <path
        d="M3 8h9.5M8.5 3.5 13 8l-4.5 4.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
