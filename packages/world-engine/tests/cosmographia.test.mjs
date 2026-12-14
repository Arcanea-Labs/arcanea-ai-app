import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import * as C from "../src/world-genome.ts";
const w = C.buildWorld(),
  R = C.primaries.radiusKm;
const close = (a, b, tol = 1e-7) =>
  assert.ok(Math.abs(a - b) < tol, a + " != " + b);
const sha = (b) => createHash("sha256").update(b).digest("hex");
test("physical parameters propagate without independently editable derived values", () => {
  const d = C.derive();
  close(d.localDays, 360);
  close(d.massEarth, 3.305, 0.001);
  close(d.densityGcm3, 3.75, 0.011);
  close(d.orbitalAU, 1.194, 0.001);
  const q = C.derive({ ...C.primaries, radiusKm: R * 2, rotationHours: 60 });
  close(q.massEarth, 4 * d.massEarth);
  close(q.densityGcm3, d.densityGcm3 / 2);
  close(q.localDays, 180);
  assert.throws(() => C.derive({ ...C.primaries, radiusKm: 0 }));
});
test("spherical distances and signed triangles at the date line and pole", () => {
  close(C.distance([179, 0], [-179, 0]), (R * Math.PI) / 90);
  close(C.distance([3, 90], [142, 90]), 0);
  close(C.distance([0, 0], [180, 0]), R * Math.PI);
  const octant = [
    [135, 0],
    [-135, 0],
    [0, 90],
  ];
  close(C.polygonArea(octant), (Math.PI * R * R) / 2, 0.00001);
  close(C.polygonArea(octant.reverse()), (Math.PI * R * R) / 2, 0.00001);
  assert.throws(() =>
    C.polygonArea([
      [0, 0],
      [180, 0],
      [0, 30],
    ]),
  );
  assert.throws(() => C.distance([3, 91], [2, 0]));
});
test("opposite cameras cover the sphere once except the shared limb", () => {
  for (const lat of [-90, -45, 0, 45, 90]) {
    const a = C.projection("orthographic", [174, lat]),
      b = C.projection("orthographic", [-6, -lat]);
    for (let i = 0; i < 1000; i++) {
      const p = C.cellCenter(179 * i + 1);
      assert.notEqual(!!a.forward(p), !!b.forward(p));
      const camera = a.forward(p) ? a : b;
      close(C.distance(p, camera.inverse(...camera.forward(p))), 0, 0.0001);
    }
    assert.equal(a.inverse(2 * R, 0), null);
  }
});
test("bars measure surface geodesics at specified origins", () => {
  for (const kind of ["orthographic", "equidistant", "equirectangular"]) {
    const p = C.projection(kind, [179, kind === "equirectangular" ? 0 : 78]);
    const x = p.bar(5000) / 2;
    close(C.distance(p.inverse(-x, 0), p.inverse(x, 0)), 5000);
  }
});
test("equal area land budget, deterministic seed and polar continuity", () => {
  const again = C.buildWorld();
  assert.deepEqual(again.metres, w.metres);
  assert.deepEqual(again.places, w.places);
  assert.notEqual(C.buildWorld(123).tag, w.tag);
  assert.equal(w.metres.filter((z) => z > 0).length, 68400);
  close(w.landKm2 + w.oceanKm2, 4 * Math.PI * R ** 2, 0.00001);
  close(w.landKm2 / C.derive().surfaceKm2, 0.38);
  for (const lat of [-90, 90])
    close(C.elevation(w, [45, lat]), C.elevation(w, [172, lat]));
  assert.equal(C.cellIndex([180, 2]), C.cellIndex([-180, 2]));
  for (let i = 0; i < w.metres.length; i++)
    assert.equal(C.cellIndex(C.cellCenter(i)), i);
});
test("civilization and character surveys differ, preserve land totals and withhold the site", () => {
  const v = C.discovery(w, "verithal", "recovery"),
    early = C.discovery(w, "verithal", "hush"),
    i = C.discovery(w, "ivo", "recovery");
  assert.equal(v.count, 23940);
  assert.equal(i.count, 2052);
  assert.equal(early.count, 8208);
  let seen = 0;
  for (let k = 0; k < w.metres.length; k++) {
    if (v.visible(k)) {
      seen++;
      assert.ok(w.metres[k] > 0);
    }
    if (early.visible(k)) assert.ok(v.visible(k));
  }
  assert.equal(seen, v.count);
  assert.ok(
    !C.renderPlate(w, {
      edition: "Architectural",
      observer: "ivo",
      era: "hush",
    }).includes("Archive"),
  );
  assert.throws(() => C.discovery(w, "unknown", "hush"));
});
test("normalized duplicate names, stale features and terrain splices fail closed", () => {
  const [a, b] = w.places;
  assert.throws(() =>
    C.validatePlaces(
      [a, { ...b, label: " " + a.label.toUpperCase() }],
      w.revision,
    ),
  );
  assert.throws(() => C.validatePlaces([a], "old"));
  assert.throws(() =>
    C.renderPlate({ ...w, revision: "old" }, { edition: "Regional" }),
  );
  const metres = w.metres.slice();
  metres[2]++;
  assert.throws(() =>
    C.renderPlate({ ...w, metres }, { edition: "Planetary" }),
  );
  assert.throws(() => C.renderPlate(w, { edition: "Planetary", latitude: 91 }));
});
test("independent systems agree with locked source, no asserted lattice or named satellites", () => {
  const canon = readFileSync(
    new URL("../../../.arcanea/lore/CANON_LOCKED.md", import.meta.url),
    "utf8",
  );
  assert.equal(
    sha(canon.replaceAll("\r\n", "\n")),
    "58c9c86fd3b540e274d478b91096523031132388b7b18b2fa1d67dee676bf54f",
  );
  const { gates, houses, wisdoms } = C.genome.systems;
  assert.deepEqual([gates.length, houses.length, wisdoms.length], [10, 7, 7]);
  for (const name of [...gates, ...houses, ...wisdoms])
    assert.ok(canon.includes(name), name);
  assert.equal(C.genome.topology.aethericLattice.status, "hypothesis");
  assert.equal(C.genome.names.moons, null);
  assert.equal(new Set(w.places.map((p) => p.layer)).size, 4);
});
test("academy sites align across scales, footprints fit, scale bar is 100 px at 2 px/m", () => {
  const {
    site: [width, height],
    buildings,
  } = C.genome.academy;
  for (const [, x, y, b, h] of buildings)
    assert.ok(
      x >= -width / 2 &&
        x + b <= width / 2 &&
        y >= -height / 2 &&
        y + h <= height / 2,
    );
  const plan = C.renderPlate(w, { edition: "Architectural" });
  assert.match(plan, /width="800" height="480"/);
  assert.match(plan, /M65 718L165 718/);
  assert.match(plan, /width="208" height="144"/);
  const origin = w.places[1].position;
  close(C.elevation(w, origin), 0);
  close(C.distance(origin, w.places[2].position), Math.hypot(1.1, 0.65));
});
test("seven plates share a revision, terrain and valid drawing coordinates", () => {
  assert.equal(C.editions.length, 7);
  for (const edition of C.editions) {
    const svg = C.renderPlate(w, { edition });
    assert.ok(svg.includes(w.revision));
    assert.doesNotMatch(svg, /NaN|undefined|Infinity|<image|<script/);
  }
});
test("offline viewer boots, rotates, switches projection and masks, matches the reproducible exports", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "cosmographia-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  execFileSync(process.execPath, [
    fileURLToPath(
      new URL("../scripts/export-cosmographia.mjs", import.meta.url),
    ),
    dir,
  ]);
  const read = (f) => readFileSync(join(dir, f), "utf8");
  for (const [file, hash] of Object.entries(JSON.parse(read("checksums.json"))))
    assert.equal(sha(readFileSync(join(dir, file))), hash);
  const controls = {
    observer: { value: "author" },
    era: { value: "recovery" },
  };
  const getElementById = (id) =>
    (controls[id] ??= { value: 0, checked: false });
  const nav = {};
  const script = read("Atlas.html")
    .split('<script type="module">')[1]
    .split("</script>")[0];
  globalThis.document = { getElementById, querySelector: () => nav };
  try {
    await import(
      "data:text/javascript;base64," + Buffer.from(script).toString("base64")
    );
    assert.equal(sha(controls.plate.innerHTML), sha(read("Planetary.svg")));
    controls.longitude.value = 45;
    nav.oninput();
    assert.notEqual(sha(controls.plate.innerHTML), sha(read("Planetary.svg")));
    controls.longitude.value = 0;
    controls.flat.checked = true;
    nav.oninput();
    assert.equal(
      sha(controls.plate.innerHTML),
      sha(read("Equirectangular.svg")),
    );
    controls.flat.checked = false;
    controls.edition.value = "Living Worlds";
    controls.edition.oninput();
    nav.oninput();
    assert.equal(sha(controls.plate.innerHTML), sha(read("Living-Worlds.svg")));
  } finally {
    delete globalThis.document;
  }
});
