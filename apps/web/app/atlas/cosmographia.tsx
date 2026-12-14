"use client";
import { useMemo, useState, useDeferredValue } from "react";
import {
  buildWorld,
  renderPlate,
  editions,
  type Edition,
  type Era,
  type Observer,
} from "../../../../packages/world-engine/src/world-genome";

export default function Cosmographia() {
  const world = useMemo(() => buildWorld(), []);
  const [edition, setEdition] = useState<Edition>("Planetary");
  const [observer, setObserver] = useState<Observer>("author");
  const [era, setEra] = useState<Era>("recovery");
  const [longitude, setLongitude] = useState(0);
  const [latitude, setLatitude] = useState(0);
  const [flat, setFlat] = useState(false);
  const global = edition === "Planetary" || edition === "Living Worlds";
  const cameraLon = useDeferredValue(longitude),
    cameraLat = useDeferredValue(latitude);
  const svg = useMemo(
    () =>
      renderPlate(world, {
        edition,
        observer,
        era,
        longitude: cameraLon,
        latitude: cameraLat,
        flat,
      }),
    [world, edition, observer, era, cameraLon, cameraLat, flat],
  );
  const src = useMemo(
    () => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg),
    [svg],
  );
  const control =
    "ml-2 min-h-11 rounded-md border border-white/30 bg-[#09121d] px-3 text-white focus-visible:outline-2 focus-visible:outline-cyan-300";
  return (
    <section aria-label="Cosmographia staging atlas" className="space-y-4">
      <h2 className="text-3xl font-serif">Cosmographia</h2>
      <p className="text-white/75">
        A proposed geography for the Vantara March. The historical survey below
        uses a separate timeline.
      </p>
      <div className="flex flex-wrap gap-4 items-center">
        <label>
          Edition
          <select
            className={control}
            value={edition}
            onChange={(e) => {
              const next = e.target.value as Edition;
              setEdition(next);
              setObserver(next === "Living Worlds" ? "verithal" : "author");
            }}
          >
            {editions.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        {edition !== "Cosmic" && (
          <>
            <label>
              Survey
              <select
                className={control}
                value={observer}
                onChange={(e) => setObserver(e.target.value as Observer)}
              >
                <option value="author">Author</option>
                <option value="verithal">Verithal</option>
                <option value="ivo">Ivo Solvane</option>
              </select>
            </label>
            <label>
              Era
              <select
                className={control}
                value={era}
                onChange={(e) => setEra(e.target.value as Era)}
              >
                <option value="hush">Hush</option>
                <option value="recovery">Recovery</option>
              </select>
            </label>
          </>
        )}
        {global && (
          <button className={control} onClick={() => setFlat(!flat)}>
            {flat ? "Show hemispheres" : "Show world sheet"}
          </button>
        )}
      </div>
      {global && (
        <div className="flex flex-wrap gap-6">
          {(
            [
              ["Longitude", longitude, setLongitude, 180],
              ["Latitude", latitude, setLatitude, 90],
            ] as const
          ).map(([label, value, set, max]) =>
            flat && label === "Latitude" ? null : (
              <label key={label} className="flex items-center gap-3">
                {label} {value}°
                <input
                  type="range"
                  min={-max}
                  max={max}
                  step="5"
                  value={value}
                  onChange={(e) => set(Number(e.target.value))}
                />
              </label>
            ),
          )}
        </div>
      )}
      <div
        className="overflow-x-auto"
        tabIndex={0}
        role="region"
        aria-label="Scrollable map"
      >
        {/* An inline data image preserves programmatically drawn text and avoids remote optimization. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          width={1200}
          height={800}
          className="w-full min-w-[760px]"
          alt={svg.match(/<desc>(.*?)<\/desc>/)?.[1] ?? edition}
        />
      </div>
      <button
        className="inline-block py-3 underline underline-offset-4"
        onClick={() => {
          const a = document.createElement("a");
          a.href = URL.createObjectURL(
            new Blob([svg], { type: "image/svg+xml" }),
          );
          a.download =
            [world.revision, edition, observer, era].join("-") + ".svg";
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        }}
      >
        Download this plate
      </button>
    </section>
  );
}
