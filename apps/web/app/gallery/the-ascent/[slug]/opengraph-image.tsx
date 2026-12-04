import { notFound } from "next/navigation";

import { ASCENT_OG_SIZE, renderAscentOG } from "@/lib/gallery/ascent-og";
import {
  ASCENT_BY_SLUG,
  ASCENT_WORKS,
  gateLabel,
} from "@/lib/gallery/the-ascent";

export const runtime = "nodejs";
export const size = ASCENT_OG_SIZE;
export const contentType = "image/png";
export const alt =
  "A Guardian portrait from The Ascent, Arcanea's flagship gallery";

export function generateStaticParams() {
  return ASCENT_WORKS.map((work) => ({ slug: work.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const work = ASCENT_BY_SLUG.get((await params).slug);
  if (!work) notFound();
  return renderAscentOG({
    imagePath: work.ogSource,
    kicker: `${gateLabel(work.order)} · ${work.gate}`,
    title: work.guardian,
    line: work.line,
  });
}
