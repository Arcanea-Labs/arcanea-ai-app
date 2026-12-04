import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { brand, cosmic, text as textToken } from "@arcanea/design-system";

export const ASCENT_OG_SIZE = { width: 1200, height: 630 };

// Satori decodes PNG/JPEG, not WebP, so each work has a 1200×630 JPEG
// derivative in public/images/the-ascent/og. These routes are prerendered at
// build time (generateStaticParams), where cwd is apps/web.
async function readPublic(publicPath: string): Promise<Buffer> {
  return readFile(path.join(process.cwd(), "public", publicPath));
}

async function readGeist(weight: "Regular" | "Medium"): Promise<Buffer> {
  return readFile(
    path.join(
      process.cwd(),
      "node_modules/geist/dist/fonts/geist-sans",
      `Geist-${weight}.ttf`,
    ),
  );
}

export async function renderAscentOG({
  imagePath,
  kicker,
  title,
  line,
}: {
  imagePath: string;
  kicker: string;
  title: string;
  line: string;
}): Promise<ImageResponse> {
  const [image, regular, medium] = await Promise.all([
    readPublic(imagePath),
    readGeist("Regular"),
    readGeist("Medium"),
  ]);
  const src = `data:image/jpeg;base64,${image.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: cosmic.void,
          fontFamily: "Geist",
        }}
      >
        {/* Satori renders plain <img>; next/image does not exist in ImageResponse. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          width={1200}
          height={630}
          alt=""
          style={{ position: "absolute", top: 0, left: 0, objectFit: "cover" }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            display: "flex",
            backgroundImage:
              "linear-gradient(90deg, rgba(9,9,11,0.94) 0%, rgba(9,9,11,0.82) 38%, rgba(9,9,11,0.2) 66%, rgba(9,9,11,0) 80%)",
          }}
        />
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            padding: "64px 72px",
            width: 640,
            height: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 22,
              fontWeight: 500,
              color: brand.atlanteanTeal,
              letterSpacing: 1,
            }}
          >
            {kicker}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 18,
              fontSize: 96,
              fontWeight: 500,
              lineHeight: 0.95,
              letterSpacing: -3,
              color: textToken.primary,
            }}
          >
            {title}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 22,
              fontSize: 30,
              lineHeight: 1.3,
              color: "rgba(255,255,255,0.78)",
            }}
          >
            {line}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 40,
              fontSize: 20,
              color: "rgba(255,255,255,0.5)",
            }}
          >
            arcanea.ai · The Ascent
          </div>
        </div>
      </div>
    ),
    {
      ...ASCENT_OG_SIZE,
      fonts: [
        { name: "Geist", data: regular, weight: 400, style: "normal" },
        { name: "Geist", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
}
