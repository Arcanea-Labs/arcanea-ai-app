import Image from "next/image";
import type { HopeAsset } from "@/lib/visual-encyclopedia/galleries-of-hope";
import styles from "./galleries-of-hope.module.css";

interface PlateProps {
  asset: HopeAsset | null;
  alt: string;
  palette: [string, string, string];
  label: string;
  numeral: string;
  wide?: boolean;
  priority?: boolean;
  sizes?: string;
}

/**
 * One artwork slot. Shows the approved image when it exists, otherwise a
 * designed placeholder that says plainly it is a prompt study.
 */
export function HopePlate({
  asset,
  alt,
  palette,
  label,
  numeral,
  wide,
  priority,
  sizes = "(max-width: 768px) 100vw, 50vw",
}: PlateProps) {
  const vars = {
    "--hope-a": palette[0],
    "--hope-b": palette[1],
    "--hope-c": palette[2],
  } as React.CSSProperties;
  if (asset) {
    return (
      <div
        className={styles.plate}
        style={vars}
        data-wide={wide ? "" : undefined}
      >
        <Image
          src={asset.url}
          alt={alt}
          width={asset.width}
          height={asset.height}
          sizes={sizes}
          priority={priority}
          className={styles.plateImage}
        />
      </div>
    );
  }
  return (
    <div
      className={`${styles.plate} ${styles.plateStudy}`}
      style={vars}
      data-wide={wide ? "" : undefined}
      role="img"
      aria-label={`${alt} (prompt study, artwork not yet generated)`}
    >
      <span className={styles.plateNumeral} aria-hidden="true">
        {numeral}
      </span>
      <span className={styles.plateLabel}>{label}</span>
    </div>
  );
}
