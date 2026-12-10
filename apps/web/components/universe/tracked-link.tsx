"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { trackCtaClick } from "@/lib/analytics/track";

type Props = Omit<ComponentProps<typeof Link>, "onClick"> & {
  /** Static slug label, never user text. */
  cta: string;
  location: string;
};

/** A Link that records one static cta_click event. */
export function TrackedLink({ cta, location, children, ...rest }: Props) {
  return (
    <Link {...rest} onClick={() => trackCtaClick({ cta, location })}>
      {children}
    </Link>
  );
}
