import Link from "next/link";
import { GATES, type Gate } from "@/lib/universe/canon";
import styles from "./universe.module.css";

/**
 * Ten rings, one per Gate. Foundation is the outer ring; the walk goes inward
 * until the Source Gate, the lit centre. Built from the Gate table, so it can
 * only show what the vault locks: order, names and elements. It draws no
 * Guardian or Godbeast figure.
 */

const SIZE = 600;
const CENTER = SIZE / 2;
const OUTER = 262;
const STEP = 23.5;
const SWEEP = 250;

const polar = (radius: number, degrees: number) => {
  const radians = ((degrees - 90) * Math.PI) / 180;
  return {
    x: CENTER + radius * Math.cos(radians),
    y: CENTER + radius * Math.sin(radians),
  };
};

const arcPath = (radius: number, from: number, to: number) => {
  const start = polar(radius, from);
  const end = polar(radius, to);
  const large = to - from > 180 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${large} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
};

interface RingProps {
  /** Decorative rings drift slowly and carry no links. */
  decorative?: boolean;
  /** Highlights one Gate on the interactive ring. */
  activeSlug?: string;
  className?: string;
}

function RingGate({
  gate,
  decorative,
  active,
}: {
  gate: Gate;
  decorative: boolean;
  active: boolean;
}) {
  const index = gate.number - 1;
  const radius = OUTER - index * STEP;
  const isSource = gate.slug === "source";
  const from = index * 36;
  const to = from + SWEEP;
  const node = polar(radius, to);
  const duration = `${150 + index * 22}s`;
  const direction = index % 2 === 0 ? "normal" : "reverse";

  const body = isSource ? (
    <>
      <circle cx={CENTER} cy={CENTER} r={34} className={styles.ringCoreGlow} />
      <circle cx={CENTER} cy={CENTER} r={radius} className={styles.ringTrack} />
      <circle cx={CENTER} cy={CENTER} r={9} className={styles.ringCore} />
    </>
  ) : (
    <>
      <circle cx={CENTER} cy={CENTER} r={radius} className={styles.ringTrack} />
      <path d={arcPath(radius, from, to)} className={styles.ringArc} />
      <circle cx={node.x} cy={node.y} r={active ? 7 : 4.5} className={styles.ringNode} />
    </>
  );

  return (
    <g className={styles.accent} data-element={gate.element}>
      <g
        className={decorative ? styles.drift : undefined}
        style={
          decorative
            ? ({ "--drift-dur": duration, animationDirection: direction } as React.CSSProperties)
            : undefined
        }
      >
        {body}
      </g>
    </g>
  );
}

export function GateRing({ decorative = false, activeSlug, className }: RingProps) {
  if (decorative) {
    return (
      <svg
        className={`${styles.ring} ${className ?? ""}`}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        aria-hidden="true"
        focusable="false"
      >
        {GATES.map((gate) => (
          <RingGate key={gate.slug} gate={gate} decorative active={false} />
        ))}
      </svg>
    );
  }

  return (
    <svg
      className={`${styles.ring} ${className ?? ""}`}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      role="group"
      aria-label="The ten Gates, outer ring to centre"
    >
      {GATES.map((gate) => {
        const index = gate.number - 1;
        const radius = OUTER - index * STEP;
        const isSource = gate.slug === "source";
        const node = isSource
          ? { x: CENTER, y: CENTER }
          : polar(radius, index * 36 + SWEEP);
        const hit = isSource ? 30 : 18;
        return (
          <g key={gate.slug}>
            <RingGate gate={gate} decorative={false} active={gate.slug === activeSlug} />
            <Link
              href={`/lore/gates/${gate.slug}`}
              aria-label={`Gate ${gate.number}: ${gate.name}. ${gate.domain}.`}
            >
              <g className={`${styles.ringLink} ${styles.accent}`} data-element={gate.element}>
                <title>{`${gate.number}. ${gate.name} Gate`}</title>
                <circle cx={node.x} cy={node.y} r={hit} fill="transparent" />
                <circle cx={node.x} cy={node.y} r={hit} className={styles.ringHalo} />
                {gate.slug === "source" ? null : (
                  <circle cx={node.x} cy={node.y} r={4.5} className={styles.ringNode} />
                )}
              </g>
            </Link>
          </g>
        );
      })}
    </svg>
  );
}
