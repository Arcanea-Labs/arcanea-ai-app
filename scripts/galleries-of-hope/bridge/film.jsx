import React from "react";
import {
  registerRoot,
  Composition,
  Sequence,
  useCurrentFrame,
  interpolate,
  staticFile,
  Img,
  Html5Audio,
  AbsoluteFill,
  delayRender,
  continueRender,
  cancelRender,
} from "remotion";
import lines from "../../../apps/web/data/galleries-of-hope/bridge-film.json";

const plateFrames = 96;
const fade = 12;
const options = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const handle = delayRender("Local typefaces");
Promise.all(
  [
    ["Instrument", "serif"],
    ["Geist", "geist"],
  ].map(async ([name, path]) => {
    const font = new FontFace(name, "url(" + staticFile(path + ".woff2") + ")");
    await font.load();
    document.fonts.add(font);
  }),
)
  .then(() => continueRender(handle))
  .catch(cancelRender);

function Plate({ n }) {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, fade], [0, 1], options);
  const ink = interpolate(frame, [5, 20, 81, 95], [0, 1, 1, 0], options);
  const id = String(n + 1).padStart(2, "0");
  const label =
    n === 0
      ? "Arcanea   /   Galleries of Hope   /   2126"
      : n === 11
        ? "Arcanea   /   Galleries of Hope"
        : "What the Bridge Held     /     " + id;
  return (
    <AbsoluteFill style={{ opacity }}>
      <Img
        src={staticFile(id + ".webp")}
        style={{ height: "100%", width: "100%", objectFit: "contain" }}
      />
      <AbsoluteFill
        style={{
          background: "linear-gradient(transparent 72%, rgba(3,8,13,.86))",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 66,
          bottom: 42,
          color: "#f8f4eb",
          opacity: ink,
          transform: "translateY(" + (1 - ink) * 12 + "px)",
        }}
      >
        <div
          style={{
            font: "20px Geist",
            letterSpacing: "1.25px",
            marginBottom: 8,
            whiteSpace: "pre",
          }}
        >
          {label}
        </div>
        <div style={{ font: (n === 0 ? "81" : "56") + "px/1.04 Instrument" }}>
          {lines[n]}
        </div>
      </div>
    </AbsoluteFill>
  );
}
function Film() {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#090b0f" }}>
      <Html5Audio src={staticFile("score.mp3")} volume={0.78} />
      {lines.map((_, n) => (
        <Sequence
          key={n}
          from={n * plateFrames}
          durationInFrames={plateFrames + fade}
        >
          <Plate n={n} />
        </Sequence>
      ))}
      <AbsoluteFill
        style={{
          background: "#090b0f",
          opacity: interpolate(f, [1134, 1151], [0, 1], options),
        }}
      />
    </AbsoluteFill>
  );
}
registerRoot(() => (
  <Composition
    id="Bridge"
    component={Film}
    durationInFrames={plateFrames * 12}
    width={1440}
    height={960}
    fps={24}
  />
));
