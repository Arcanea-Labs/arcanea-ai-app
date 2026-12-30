import { ImageResponse } from "next/og";
import { readFileSync } from "fs";
import { join } from "path";
import { emblemPalette } from "@arcanea/design-system/emblem";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  const mark = readFileSync(
    join(process.cwd(), "assets/brand/arcanea-mark.jpg"),
  ).toString("base64");

  // iOS rounds the corners itself, so the plate runs edge to edge.
  return new ImageResponse(
    <div
      style={{
        width: 180,
        height: 180,
        display: "flex",
        background: emblemPalette.obsidian,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- rendered to PNG by ImageResponse */}
      <img
        alt=""
        src={`data:image/jpeg;base64,${mark}`}
        width={180}
        height={180}
      />
    </div>,
    { ...size },
  );
}
