import { ImageResponse } from "next/og";
import {
  emblemPalette,
  emblemPath,
  emblemViewBox,
} from "@arcanea/design-system/emblem";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: 32,
        height: 32,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: emblemPalette.obsidian,
        borderRadius: 7,
      }}
    >
      <svg
        viewBox={emblemViewBox}
        width={26}
        height={26}
        fill={emblemPalette.champagne}
      >
        <path d={emblemPath} />
      </svg>
    </div>,
    { ...size },
  );
}
