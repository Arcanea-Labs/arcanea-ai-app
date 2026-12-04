import { ASCENT_OG_SIZE, renderAscentOG } from "@/lib/gallery/ascent-og";
import { ASCENT_WORKS } from "@/lib/gallery/the-ascent";

export const runtime = "nodejs";
export const size = ASCENT_OG_SIZE;
export const contentType = "image/png";
export const alt =
  "The Ascent: ten Guardians in liquid glass, from Foundation to Source";

export default async function Image() {
  const summit = ASCENT_WORKS[ASCENT_WORKS.length - 1];
  return renderAscentOG({
    imagePath: summit.ogSource,
    kicker: "Flagship collection · Ten works",
    title: "The Ascent",
    line: "Ten Guardians in liquid glass, Foundation to Source.",
  });
}
