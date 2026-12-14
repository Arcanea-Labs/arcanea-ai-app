// Cosmographia is an authoring fixture. Nothing here promotes an Atlas assertion.
export type LonLat = readonly [number, number];
type V = [number, number, number];
const rad = Math.PI / 180,
  { sin, cos, asin, atan2, hypot, PI } = Math;
export const primaries = Object.freeze({
  radiusKm: 10800,
  gravityEarth: 1.15,
  rotationHours: 30,
  orbitalEarthDays: 450,
  stellarSolarMass: 1.12,
  luminositySolar: 1.42,
  landFraction: 0.38,
  tiltDegrees: 24,
});
export function derive(
  p: typeof primaries | { [K in keyof typeof primaries]: number } = primaries,
) {
  if (
    Object.entries(p).some(
      ([k, n]) => !Number.isFinite(n) || (k === "tiltDegrees" ? n < 0 : n <= 0),
    ) ||
    p.landFraction >= 1 ||
    p.tiltDegrees > 180
  )
    throw Error("Invalid planetary parameters");
  // Earth gravity here means GM / mean radius², without rotation.
  const massEarth = p.gravityEarth * (p.radiusKm / 6371) ** 2,
    mu = massEarth * 3.98600435507e14;
  const orbitalAU =
    Math.cbrt(
      (1.32712440041279419e20 * p.stellarSolarMass + mu) *
        ((p.orbitalEarthDays * 86400) / (2 * PI)) ** 2,
    ) / 149597870700;
  return {
    massEarth,
    densityGcm3:
      mu / 6.6743e-11 / (((4 * PI) / 3) * (1000 * p.radiusKm) ** 3) / 1000,
    orbitalAU,
    fluxEarth: p.luminositySolar / orbitalAU ** 2,
    localDays: (p.orbitalEarthDays * 24) / p.rotationHours,
    surfaceKm2: 4 * PI * p.radiusKm ** 2,
  };
}
export const wrap = (x: number) => ((((x + 180) % 360) + 360) % 360) - 180;
function xyz([lon, lat]: LonLat): V {
  if (!Number.isFinite(lon) || !Number.isFinite(lat) || Math.abs(lat) > 90)
    throw Error("Invalid coordinate");
  const a = wrap(lon) * rad,
    b = lat * rad;
  return [cos(a) * cos(b), sin(a) * cos(b), sin(b)];
}
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export function distance(
  a: LonLat,
  b: LonLat,
  R = primaries.radiusKm as number,
) {
  const u = xyz(a),
    v = xyz(b);
  return R * atan2(hypot(...cross(u, v)), dot(u, v));
}
// Signed solid angles, minor arcs, simple polygons. Return smaller enclosed area.
export function polygonArea(
  ring: readonly LonLat[],
  R = primaries.radiusKm as number,
) {
  if (ring.length < 3) throw Error("Need three vertices");
  const points = ring.map(xyz),
    a = points[0];
  let sum = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const b = points[i],
      c = points[i + 1];
    if (Math.min(dot(a, b), dot(b, c), dot(c, a)) < -1 + 1e-12)
      throw Error("Ambiguous antipodal arc");
    sum +=
      2 * atan2(dot(a, cross(b, c)), 1 + dot(a, b) + dot(b, c) + dot(c, a));
  }
  const s = Math.abs(sum) % (4 * PI);
  return Math.min(s, 4 * PI - s) * R * R;
}
export type Projection = "orthographic" | "equidistant" | "equirectangular";
export function projection(
  kind: Projection,
  center: LonLat,
  R = primaries.radiusKm as number,
) {
  const n = xyz(center),
    e = xyz([center[0] + 90, 0]),
    u = cross(n, e);
  return {
    forward(p: LonLat): LonLat | null {
      const v = xyz(p);
      if (kind === "equirectangular")
        return [wrap(p[0] - center[0]) * rad * R, p[1] * rad * R];
      const x = dot(v, e),
        y = dot(v, u),
        z = dot(v, n),
        d = hypot(x, y);
      if (kind === "orthographic") return z < -1e-12 ? null : [R * x, R * y];
      if (d < 1e-12) return z < 0 ? null : [0, 0];
      const k = (R * atan2(d, z)) / d;
      return [k * x, k * y];
    },
    inverse(x: number, y: number): LonLat | null {
      if (kind === "equirectangular")
        return Math.abs(y) > (PI * R) / 2
          ? null
          : [wrap(center[0] + x / R / rad), y / R / rad];
      const d = hypot(x, y) / R;
      if (d > (kind === "orthographic" ? 1 : PI) + 1e-12) return null;
      if (!d) return center;
      const c = kind === "orthographic" ? asin(Math.min(1, d)) : d,
        k = sin(c) / (d * R);
      const v = n.map((a, i) => a * cos(c) + k * (x * e[i] + y * u[i]));
      return [
        wrap(atan2(v[1], v[0]) / rad),
        atan2(v[2], hypot(v[0], v[1])) / rad,
      ];
    },
    // Endpoints are equally spaced along the central parallel through the projection origin.
    bar(km: number) {
      return kind === "orthographic" ? 2 * R * sin(km / (2 * R)) : km;
    },
  };
}
export const genome = {
  revision: "cosmographia.v0.2",
  seed: 731902,
  parameters: primaries,
  grid: [600, 300] as const,
  chartedFraction: 0.35,
  coordinateSystem:
    "Staging sphere · east positive · arbitrary zero meridian · mean sea level",
  names: { star: null, planet: null, moons: null },
  topology: {
    physicalCoordinates: false,
    links: [],
    aethericLattice: { status: "hypothesis", protectedMysteryCandidate: true },
  },
  systems: {
    gates: [
      "Foundation",
      "Flow",
      "Fire",
      "Heart",
      "Voice",
      "Sight",
      "Crown",
      "Starweave",
      "Unity",
      "Source",
    ],
    houses: [
      "Lumina",
      "Nero",
      "Pyros",
      "Aqualis",
      "Terra",
      "Ventus",
      "Synthesis",
    ],
    wisdoms: [
      "Sophron",
      "Kardia",
      "Valora",
      "Eudaira",
      "Orakis",
      "Poiesis",
      "Enduran",
    ],
  },
  plates: {
    supersededStudies: [
      "Starlight-Empire-Codex-2026-12-14-v1/01-Rio-Claro",
      "Starlight-Empire-Codex-2026-12-14-v1/02-Lluvia-cantante",
      "Starlight-Empire-Codex-2026-12-14-v1/03-La-Costa",
      "Starlight-Empire-Codex-2026-12-14-v1/03-Wind-Loom-v2",
      "Starlight-Empire-Codex-2026-12-14-v1/04-La-Que-Espera",
      "Solavila-Codex-2026-12-14-v1/wide",
      "Solavila-Codex-2026-12-14-v1/portrait",
    ],
    priorAI: "visual studies · superseded for factual cartography",
    publication: "editorial staging only",
  },
  // Projected metres east, north, width, height. Proposed dimensions, not an archaeological survey.
  academy: {
    site: [400, 240],
    walks: [
      [-66, 18, 28, 8],
      [38, 18, 29, 8],
      [-4, -76, 8, 42],
      [-122, -76, 8, 88],
      [110, -76, 8, 91],
    ],
    buildings: [
      ["Archive", -170, 12, 104, 72],
      ["Court", -38, -34, 76, 68],
      ["Hall", 67, 15, 99, 68],
      ["Quay", -155, -98, 310, 22],
    ] as [string, number, number, number, number][],
  },
};
const [W, H] = genome.grid,
  N = W * H;
export function cellCenter(i: number): LonLat {
  return [
    (((i % W) + 0.5) / W) * 360 - 180,
    asin((2 * (Math.floor(i / W) + 0.5)) / H - 1) / rad,
  ];
}
export function cellIndex([x, y]: LonLat) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(y) > 90)
    throw Error("Invalid location");
  return (
    Math.min(H - 1, Math.floor((sin(y * rad) + 1) * 0.5 * H)) * W +
    (Math.abs(y) === 90 ? 0 : Math.floor(((wrap(x) + 180) / 360) * W) % W)
  );
}
// A seeded 3-D value field sampled on the unit sphere avoids a date-line seam.
function lattice(x: number, y: number, z: number, seed: number) {
  let h =
    seed ^
    Math.imul(x, 73856093) ^
    Math.imul(y, 19349663) ^
    Math.imul(z, 83492791);
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
  return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1;
}
const fade = (x: number) => x * x * (3 - 2 * x);
const mix = (x: number, y: number, t: number) => x + (y - x) * t;
function noise(a: number, b: number, c: number, seed: number) {
  const x = Math.floor(a),
    y = Math.floor(b),
    z = Math.floor(c),
    p = fade(a - x),
    q = fade(b - y);
  function layer(k: number) {
    return mix(
      mix(lattice(x, y, k, seed), lattice(x + 1, y, k, seed), p),
      mix(lattice(x, y + 1, k, seed), lattice(x + 1, y + 1, k, seed), p),
      q,
    );
  }
  return mix(layer(z), layer(z + 1), fade(c - z));
}
function field([x, y, z]: V, seed: number) {
  let sum = 0,
    amp = 1;
  for (let f = 2.7, k = 0; k < 7; k++, f *= 2.09, amp *= 0.54)
    sum += amp * noise(x * f + 2.7, y * f - 1.6, z * f + 0.4, seed + k);
  return sum;
}
export type Observer = "author" | "verithal" | "ivo";
export type Era = "hush" | "recovery";
type Place = {
  id: string;
  label: string;
  position: LonLat;
  levelM: number;
  layer: "atmosphere" | "surface" | "underwater" | "subsurface";
  revision: string;
};
export function validatePlaces(places: Place[], revision: string) {
  const ids = new Set(),
    labels = new Set();
  for (const p of places) {
    if (
      (p.layer === "atmosphere" && p.levelM <= 0) ||
      (p.layer === "underwater" && p.levelM >= 0) ||
      Math.abs(p.position[0]) > 180
    )
      throw Error("Invalid vertical layer or longitude");
    const label = p.label.normalize("NFKC").trim().toLowerCase();
    if (!p.id || !label || ids.has(p.id) || labels.has(label))
      throw Error("Duplicate or empty label / id");
    if (
      p.revision !== revision ||
      p.position[0] < -180 ||
      p.position[0] >= 180 ||
      !Number.isFinite(p.levelM)
    )
      throw Error("Invalid revision or coordinate");
    xyz(p.position);
    ids.add(p.id);
    labels.add(label);
  }
}
export function buildWorld(seed: number = genome.seed) {
  if (!Number.isSafeInteger(seed) || seed < 0 || seed > 0xffffffff)
    throw Error("Invalid seed");
  const revision = genome.revision + "-" + seed;
  const values = Float64Array.from({ length: N }, (_, i) =>
    field(xyz(cellCenter(i)), seed),
  );
  const order = Uint32Array.from(values, (_, i) => i).sort(
    (a, b) => values[b] - values[a] || a - b,
  );
  const count = Math.round(N * primaries.landFraction);
  const sea = (values[order[count - 1]] + values[order[count]]) / 2;
  const metres = Int16Array.from(values, (x) =>
    x > sea
      ? Math.max(1, Math.round((x - sea) * 5200))
      : Math.min(-1, Math.round((x - sea) * 4600)),
  );
  const land = order.slice(0, count);
  if (metres.reduce((n, h) => n + Number(h > 0), 0) !== count)
    throw Error("Sea threshold tie");
  // Stable site on the east edge of a land cell with ocean immediately east.
  const coast = land.find(
    (i) =>
      i % W > 2 &&
      i % W < W - 1 &&
      metres[i - 2] > 0 &&
      metres[i - 3] > 0 &&
      metres[i + 1] < 0 &&
      Math.abs(cellCenter(i)[1]) < 40 &&
      metres[i - 1] > 0 &&
      metres[i + W] > 0 &&
      metres[i - W] > 0,
  );
  if (coast === undefined) throw Error("No eligible coastal site");
  const ll = cellCenter(coast);
  // Linear sea-level crossing between adjacent cell centres. Keep the staging
  // anchors independent of the camera and of the atlas history slider.
  const site: LonLat = [
    wrap(
      ll[0] + ((360 / W) * metres[coast]) / (metres[coast] - metres[coast + 1]),
    ),
    ll[1],
  ];
  const local = projection("equidistant", site);
  const place = (
    id: string,
    label: string,
    x: number,
    y: number,
    levelM: number,
    layer: Place["layer"],
  ): Place => ({
    id,
    label,
    levelM,
    layer,
    position: local.inverse(x, y)!,
    revision,
  });
  const places: Place[] = [
    place(
      "march",
      "Vantara March",
      -240,
      60,
      Math.round(elevation({ metres }, local.inverse(-240, 60)!)),
      "surface",
    ),
    place("academy", "Drowned Academy", 0, 0, -6, "underwater"),
    place(
      "settlement",
      "Fishing settlement",
      -1.1,
      0.65,
      Math.round(elevation({ metres }, local.inverse(-1.1, 0.65)!)),
      "surface",
    ),
    place("air", "Atmospheric settlement", -0.8, -1, 1250, "atmosphere"),
    place("deep", "Subsurface works", -1.4, -0.45, -90, "subsurface"),
    place("water", "Underwater settlement", 0.9, 0.75, -4, "underwater"),
  ];
  validatePlaces(places, revision);
  const scores = new Float64Array(N),
    origin = xyz(site);
  for (const i of land)
    scores[i] = dot(origin, xyz(cellCenter(i))) + 0.025 * values[i];
  land.sort((a, b) => scores[b] - scores[a] || a - b);
  const rank = new Uint32Array(N);
  land.forEach((i, j) => {
    rank[i] = j + 1;
  });
  const km2 = derive().surfaceKm2 / N;
  return {
    revision,
    seed,
    metres,
    coast,
    places,
    rank,
    tag: revisionTag(metres, rank, places),
    cellKm2: km2,
    landKm2: count * km2,
    oceanKm2: (N - count) * km2,
    landCount: count,
  };
}
// Fast integrity check for accidental mixed-revision inputs. Archive uses SHA-256.
function revisionTag(z: Int16Array, rank: Uint32Array, places: Place[]) {
  let h = 2166136261;
  const update = (v: number) => {
    h = Math.imul(h ^ v, 16777619);
  };
  for (let i = 0; i < z.length; i++) {
    update(z[i]);
    update(rank[i]);
  }
  for (const c of JSON.stringify([genome, places])) update(c.charCodeAt(0));
  return h >>> 0;
}
export type World = ReturnType<typeof buildWorld>;
export function discovery(w: World, observer: Observer, era: Era) {
  if (
    !["author", "verithal", "ivo"].includes(observer) ||
    !["hush", "recovery"].includes(era)
  )
    throw Error("Unknown perspective");
  const fraction =
    observer === "author"
      ? 1
      : observer === "ivo"
        ? era === "hush"
          ? 0
          : 0.03
        : era === "hush"
          ? 0.12
          : genome.chartedFraction;
  const count = Math.round(w.landCount * fraction);
  return {
    count,
    chartedKm2: count * w.cellKm2,
    visible: (i: number) =>
      observer === "author" || (w.rank[i] > 0 && w.rank[i] <= count),
  };
}

export const editions = [
  "Cosmic",
  "Planetary",
  "Continental",
  "Regional",
  "Metropolitan",
  "Architectural",
  "Living Worlds",
] as const;
export type Edition = (typeof editions)[number];
export type View = {
  edition: Edition;
  observer?: Observer;
  era?: Era;
  longitude?: number;
  latitude?: number;
  flat?: boolean;
};
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
const ink = "#eef4ed",
  muted = "#a3bfca",
  teal = "#58ded9",
  gold = "#ffd379";
const text = (
  x: number,
  y: number,
  s: string,
  size = 17,
  fill = ink,
  anchor = "start",
) =>
  '<text x="' +
  x +
  '" y="' +
  y +
  '" font-size="' +
  size +
  '" fill="' +
  fill +
  '" text-anchor="' +
  anchor +
  '">' +
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;") +
  "</text>";
const line = (
  x: number,
  y: number,
  a: number,
  b: number,
  color = muted,
  width = 1,
) =>
  '<path d="M' +
  x +
  " " +
  y +
  "L" +
  a +
  " " +
  b +
  '" stroke="' +
  color +
  '" stroke-width="' +
  width +
  '"/>';
const ring = (x: number, y: number, r: number, stroke = muted, fill = "none") =>
  '<circle cx="' +
  x +
  '" cy="' +
  y +
  '" r="' +
  r +
  '" stroke="' +
  stroke +
  '" fill="' +
  fill +
  '"/>';
const palette = [
  "#07121f",
  "#0a2035",
  "#103049",
  "#17445b",
  "#21576a",
  "#32788a",
  "#71aeae",
  "#c9ce9d",
  "#91af82",
  "#729675",
  "#4c7b6e",
  "#41675f",
  "#7d7965",
  "#ada18c",
  "#eee8d6",
  "#23313c",
];
const levels = [
  -5000, -3500, -2200, -1200, -500, -120, 0, 180, 580, 1050, 1600, 2400, 3300,
  4400,
];
function band(z: number) {
  let i = 0;
  while (i < levels.length && z >= levels[i]) i++;
  return i;
}
// Bilinear reconstruction is for drawing. All statistics use original equal-area cells.
export function elevation(w: { metres: Int16Array }, [lon, lat]: LonLat) {
  const a = ((wrap(lon) + 180) * W) / 360 - 0.5,
    b = Math.max(0, Math.min(H - 1, ((sin(lat * rad) + 1) * H) / 2 - 0.5));
  const i = Math.floor(a),
    j = Math.floor(b),
    k = (i + W) % W;
  const row = (y: number) =>
    mix(w.metres[y * W + k], w.metres[y * W + ((k + 1) % W)], a - i);
  const sample = mix(row(j), row(Math.min(H - 1, j + 1)), b - j);
  // Converge to a single height at either pole.
  const cap = (1 - Math.abs(sin(lat * rad))) * H;
  return cap >= 1 ? sample : mix(w.metres[lat > 0 ? N - W : 0], sample, cap);
}
function relief(
  w: World,
  P: ReturnType<typeof projection>,
  cx: number,
  cy: number,
  width: number,
  height: number,
  unit: number,
  mask: ReturnType<typeof discovery>,
  step: number,
) {
  // Inverse mapping clips the far hemisphere rather than stretching polygons over a seam.
  const paths = palette.map(() => [] as string[]);
  for (let y = 0; y < height; y += step) {
    let last = -1,
      from = 0;
    for (let x = 0; x <= width; x += step) {
      const p =
        x >= width
          ? null
          : P.inverse(
              (x + step / 2 - width / 2) * unit,
              (height / 2 - y - step / 2) * unit,
            );
      const color = !p
        ? -1
        : mask.visible(cellIndex(p))
          ? band(
              mask.count === w.landCount
                ? elevation(w, p)
                : w.metres[cellIndex(p)],
            )
          : 15;
      if (color !== last) {
        if (last !== -1)
          paths[last].push(
            "M" +
              from +
              " " +
              y +
              "h" +
              (x - from) +
              "v" +
              step +
              "H" +
              from +
              "Z",
          );
        from = x;
        last = color;
      }
    }
  }
  return (
    '<g transform="translate(' +
    (cx - width / 2) +
    " " +
    (cy - height / 2) +
    ')" shape-rendering="crispEdges">' +
    paths
      .map((d, i) =>
        d.length
          ? '<path fill="' + palette[i] + '" d="' + d.join("") + '"/>'
          : "",
      )
      .join("") +
    "</g>"
  );
}
function grid(
  P: ReturnType<typeof projection>,
  x: number,
  y: number,
  unit: number,
  spacing: number,
) {
  let path = "";
  function trace(count: number, f: (n: number) => LonLat) {
    let last: LonLat | null = null;
    for (let n = 0; n <= count; n++) {
      const p = P.forward(f(n));
      if (p)
        path +=
          (last && hypot(last[0] - p[0], last[1] - p[1]) / unit < 45
            ? "L"
            : "M") +
          (x + p[0] / unit).toFixed(1) +
          " " +
          (y - p[1] / unit).toFixed(1);
      last = p;
    }
  }
  for (let a = -180; a < 180; a += spacing) trace(180, (n) => [a, n - 90]);
  for (let b = -90 + spacing; b < 90; b += spacing)
    trace(360, (n) => [n - 180, b]);
  return (
    '<path d="' + path + '" stroke="#bce9fe" stroke-opacity=".22" fill="none"/>'
  );
}
function scale(x: number, y: number, width: number, label: string) {
  return (
    line(x, y, x + width, y, ink, 3) +
    line(x, y - 6, x, y + 5, ink, 2) +
    line(x + width, y - 6, x + width, y + 5, ink, 2) +
    text(x + width + 13, y + 5, label, 16)
  );
}
function marker(x: number, y: number) {
  return ring(x, y, 7, "#0a1422", gold) + ring(x, y, 12, gold);
}
function header(title: string, sub: string, w: World) {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800" role="img" font-family="Geist,Segoe UI,sans-serif"><title>' +
    title +
    "</title><desc>" +
    sub +
    '</desc><rect width="1200" height="800" fill="#09121d"/>' +
    text(
      48,
      42,
      "Arcanea    /    Cosmographia    •    Staging survey",
      17,
      teal,
    ) +
    text(1152, 42, w.revision, 16, muted, "end") +
    text(46, 102, title, 42) +
    text(48, 139, sub, 18, muted) +
    line(48, 159, 1152, 159, "#304559")
  );
}
function footer(note: string) {
  return (
    line(48, 744, 1152, 744, "#304559") +
    text(48, 776, note, 16, muted) +
    "</svg>"
  );
}
function cosmic(w: World) {
  const d = derive(),
    p = primaries,
    r = 213;
  let s = header(
    "Cosmic   /   Circular orbit",
    "Two-body model   ·   Physical names and satellite orbits remain unresolved.",
    w,
  );
  s +=
    ring(342, 435, r, "#559698") +
    ring(342, 435, 16, gold, gold) +
    line(360, 435, 555, 435, muted) +
    ring(555, 435, 9, teal, teal) +
    text(456, 415, d.orbitalAU.toFixed(5) + " AU", 17, teal, "middle");
  s +=
    scale(130, 692, (r * 0.5) / d.orbitalAU, "0.5 AU") +
    text(342, 478, "Host star", 16, muted, "middle");
  const rows = [
    ["Radius", fmt(p.radiusKm) + " km"],
    ["Gravity", p.gravityEarth + " × Earth"],
    ["Mass", d.massEarth.toFixed(5) + " × Earth"],
    ["Mean density", d.densityGcm3.toFixed(4) + " g/cm³"],
    ["Rotation", p.rotationHours + " h"],
    ["Orbit", p.orbitalEarthDays + " Earth days"],
    ["Local rotations", String(d.localDays)],
    ["Axial tilt", p.tiltDegrees + "°"],
    ["Stellar mass", p.stellarSolarMass + " × Sun"],
    ["Luminosity", p.luminositySolar + " × Sun"],
    ["Irradiance", d.fluxEarth.toFixed(4) + " × Earth"],
  ];
  rows.forEach(([a, b], i) => {
    s +=
      text(670, 225 + i * 45, a, 19, muted) +
      text(1140, 225 + i * 45, b, 20, ink, "end");
  });
  return (
    s +
    footer(
      "Orbital distances to scale. Body symbols enlarged. No inference about interior structure or habitability.",
    )
  );
}
function globalPlate(w: World, v: View, mask: ReturnType<typeof discovery>) {
  const R = primaries.radiusKm,
    flat = v.flat,
    lon = wrap(v.longitude ?? 0),
    lat = v.latitude ?? 0;
  const author = (v.observer ?? "author") === "author";
  const caption = author
    ? fmt(w.landKm2) + " km² land   /   " + fmt(w.oceanKm2) + " km² ocean"
    : fmt(mask.chartedKm2) +
      " km² charted land   /   " +
      ((100 * mask.count) / w.landCount).toFixed(1) +
      "% of land";
  let s = header(
    v.edition + "   /   " + (flat ? "World sheet" : "Opposite hemispheres"),
    caption +
      "     ·     " +
      (v.observer ?? "author") +
      "   ·   " +
      (v.era ?? "recovery"),
    w,
  );
  const width = flat ? 960 : 468,
    height = flat ? 480 : 468,
    unit = flat ? (2 * PI * R) / width : (2 * R) / width;
  if (!Number.isFinite(lon) || !Number.isFinite(lat) || Math.abs(lat) > 90)
    throw Error("Invalid camera");
  const centers: LonLat[] = flat
    ? [[lon, 0]]
    : [
        [lon, lat],
        [wrap(lon + 180), -lat],
      ];
  for (const [i, c] of centers.entries()) {
    const x = flat ? 600 : i ? 878 : 322,
      y = 425,
      P = projection(flat ? "equirectangular" : "orthographic", c);
    s +=
      relief(w, P, x, y, width, height, unit, mask, 1) +
      grid(P, x, y, unit, 30);
    if (!flat) s += ring(x, y, width / 2, "#83aebb");
    const a = P.forward(w.places[1].position);
    if (a && mask.visible(w.coast))
      s += marker(x + a[0] / unit, y - a[1] / unit);
    s += text(
      x,
      flat ? 688 : 683,
      Math.abs(c[0]).toFixed(1) +
        (c[0] < 0 ? "° W" : "° E") +
        "   ·   " +
        Math.abs(c[1]).toFixed(1) +
        (c[1] < 0 ? "° S" : "° N"),
      16,
      muted,
      "middle",
    );
  }
  const bar =
    projection(flat ? "equirectangular" : "orthographic", centers[0]).bar(
      5000,
    ) / unit;
  s +=
    scale(52, 716, bar, "5,000 km at centre") +
    text(550, 721, author ? "Depth" : "Unknown", 15, muted);
  const keys = author ? [1, 3, 5, 6, 7, 9, 11, 13, 14] : [15, 7, 9, 11, 13, 14];
  keys.forEach((c, i) => {
    s +=
      '<rect x="' +
      (636 + 36 * i) +
      '" y="707" width="36" height="15" fill="' +
      palette[c] +
      '"/>';
  });
  return (
    s +
    text(650 + 36 * keys.length, 721, "Highlands", 15, muted) +
    footer(
      (flat ? "Equirectangular" : "Orthographic") +
        "   ·   30° graticule   ·   " +
        (author
          ? "Gold marks the Academy."
          : "Grey conceals all uncharted cells, including water.") +
        "   Areas use spherical cells, not pixels.",
    )
  );
}
function survey(w: World, v: View, mask: ReturnType<typeof discovery>) {
  const continental = v.edition === "Continental",
    span = continental ? 24500 : 3600,
    km = continental ? 5000 : 500;
  const origin = w.places[1].position,
    P = projection("equidistant", origin),
    unit = span / 800;
  let s = header(
    v.edition + "   /   Vantara March",
    "Azimuthal equidistant   ·   Academy at origin   ·   North up   ·   " +
      (v.observer ?? "author") +
      " / " +
      (v.era ?? "recovery"),
    w,
  );
  s += relief(w, P, 448, 430, 800, 500, unit, mask, 1);
  for (const radius of [km, 2 * km].filter((r) => r / unit < 250))
    s += '<g opacity=".56">' + ring(448, 430, radius / unit) + "</g>";
  const [dx, dy] = P.forward(w.places[0].position)!;
  if (!continental && mask.visible(cellIndex(w.places[0].position)))
    s +=
      ring(448 + dx / unit, 430 - dy / unit, 5, ink, ink) +
      line(448 + dx / unit, 430 - dy / unit, 290, 328) +
      text(284, 323, "March", 18, ink, "end");
  s +=
    marker(448, 430) +
    scale(49, 715, P.bar(km) / unit, fmt(km) + " km from centre");
  s +=
    text(883, 219, "Survey origin", 21, teal) +
    text(
      883,
      256,
      Math.abs(origin[0]).toFixed(4) + (origin[0] < 0 ? "° W" : "° E"),
      21,
    ) +
    text(
      883,
      287,
      Math.abs(origin[1]).toFixed(4) + (origin[1] < 0 ? "° S" : "° N"),
      21,
    ) +
    text(883, 349, "Relief in metres", 19, muted);
  [14, 12, 10, 8, 7, 6, 4, 2].forEach((c, i) => {
    s +=
      '<rect x="883" y="' +
      (374 + i * 34) +
      '" width="30" height="18" fill="' +
      palette[c] +
      '"/>' +
      text(931, 390 + i * 34, "≥ " + fmt(levels[c - 1]), 17);
  });
  return (
    s +
    footer(
      "Range rings every " +
        fmt(km) +
        " km. Generalized spherical relief. Settlement positions and terrain are staging proposals.",
    )
  );
}
function localPlate(w: World, plan: boolean) {
  const { site, buildings } = genome.academy;
  const u = plan ? 2 : 0.19;
  let s = header(
    plan
      ? "Architectural   /   Drowned Academy"
      : "Metropolitan   /   Fishing settlement",
    plan
      ? "Measured proposal   ·   " + site.join(" × ") + " m site   ·   North up"
      : "Local engineering grid   ·   Origin at the Academy   ·   North up",
    w,
  );
  const rect = (
    x: number,
    y: number,
    b: number,
    h: number,
    fill: string,
    stroke: string,
  ) =>
    '<rect x="' +
    (465 + x * u) +
    '" y="' +
    (438 - (y + h) * u) +
    '" width="' +
    b * u +
    '" height="' +
    h * u +
    '" fill="' +
    fill +
    '" stroke="' +
    stroke +
    '"/>';
  s += rect(-400 / u, -255 / u, 800 / u, 510 / u, "#102e42", "#3e697d");
  if (!plan) {
    const frame = projection("equidistant", w.places[1].position);
    // Sample the same height field across the local tangent plane.
    let path = "M65 183";
    for (let y = 183; y <= 693; y += 5) {
      let lo = -2,
        hi = 2;
      for (let k = 0; k < 15; k++) {
        const mid = (lo + hi) / 2;
        if (elevation(w, frame.inverse(mid, (438 - y) / (1000 * u))!) > 0)
          lo = mid;
        else hi = mid;
      }
      path += "L" + (465 + lo * 1000 * u).toFixed(1) + " " + y;
    }
    s += '<path d="' + path + 'H65Z" fill="#305750" stroke="#77a099"/>';
    s +=
      '<path d="M182 314L212 353L358 353L438 420 M353 303V412 M371 303V405 M389 303V398" fill="none" stroke="#bfd3ac" stroke-width="3"/>';
    for (let j = 0; j < 4; j++)
      s += rect(-600 + j * 94, 120, 54, 164, "#89a59a", "#17445b");
    for (let j = 0; j < 5; j++)
      s += rect(-277 + j * 38, 505, 49, 12, "#bcaa77", gold);
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 5; j++)
        s += rect(-1580 + i * 125, 430 + j * 110, 74, 55, "#acb697", "#315450");
  }
  const spacing = plan ? 20 : 500;
  for (let k = -10; k <= 10; k++) {
    const a = k * spacing * u;
    if (Math.abs(a) <= 400)
      s += line(465 + a, 183, 465 + a, 693, "#49707b", 0.65);
    if (Math.abs(a) <= 255)
      s += line(65, 438 + a, 865, 438 + a, "#49707b", 0.65);
  }
  // Raised walks join the archive, hall, court and southern quay.
  for (const [x, y, b, h] of genome.academy.walks)
    s += rect(x, y, b, h, "#8ca9ac", "#c3d6c9");
  s += rect(-site[0] / 2, -site[1] / 2, site[0], site[1], "none", gold);
  buildings.forEach(([name, x, y, b, h], i) => {
    s += rect(x, y, b, h, "#31747b", teal);
    if (plan) {
      // Six-metre ambulatory. Inner voids are open courts.
      if (i < 3) {
        s += rect(x + 6, y + 6, b - 12, h - 12, "#143542", "#bfd9cf");
        for (let t = 12; t < b - 6; t += 8)
          for (const edge of [y + 3, y + h - 3])
            s += ring(465 + (x + t) * u, 438 - edge * u, 1.3, ink);
      }
      if (i === 0)
        for (let t = 0; t < 6; t++)
          for (const row of [y + 11, y + 46])
            s += rect(x + 12 + t * 14, row, 10, 15, "#28525c", "#78a8ac");
      if (i === 2)
        for (let t = 0; t < 8; t++)
          for (const row of [y + 15, y + 52])
            s += ring(465 + (x + 14 + t * 10) * u, 438 - row * u, 3, teal);
      if (i === 3)
        for (let t = 0; t < 8; t++)
          s += rect(x + 10 + t * 36, y - 14, 6, 14, "#5e8989", teal);
      s +=
        text(
          465 + (x + b / 2) * u,
          444 - (y + h / 2) * u,
          name,
          17,
          ink,
          "middle",
        ) +
        text(898, 255 + i * 86, name, 18, teal) +
        text(898, 285 + i * 86, b + " × " + h + " m", 19);
    }
  });
  if (plan) {
    s +=
      text(898, 602, "Walks   8 m wide", 16, muted) +
      text(898, 633, "Gallery   6 m deep", 16, muted) +
      text(898, 664, "Datum   " + w.places[1].levelM + " m", 16, muted);
    s +=
      line(65, 179, 865, 179, gold) +
      line(65, 174, 65, 184, gold) +
      line(865, 174, 865, 184, gold);
    s += text(465, 222, site[0] + " m", 17, gold, "middle");
  }
  if (!plan) {
    const local = projection("equidistant", w.places[1].position);
    w.places.slice(1).forEach((p, i) => {
      const [x, y] = local.forward(p.position)!;
      s +=
        ring(465 + x * u * 1000, 438 - y * u * 1000, 13, gold, "#09121d") +
        text(
          465 + x * u * 1000,
          443 - y * u * 1000,
          String(i + 1),
          14,
          ink,
          "middle",
        );
      s +=
        text(888, 224 + i * 94, i + 1 + "   " + p.label, 16, teal) +
        text(888, 251 + i * 94, p.layer + "   " + p.levelM + " m", 16);
    });
  }
  return (
    s +
    scale(65, 718, (plan ? 50 : 500) * u, plan ? "50 m" : "500 m") +
    text(865, 723, "Grid interval   " + spacing + " m", 16, muted, "end") +
    footer(
      "Metres east and north in a tangent plane. Heights relative to sea level. Site dimensions are hypothetical.",
    )
  );
}
export function renderPlate(w: World, view: View) {
  validatePlaces(w.places, w.revision);
  if (
    w.metres.length !== N ||
    w.rank.length !== N ||
    w.tag !== revisionTag(w.metres, w.rank, w.places) ||
    w.revision !== genome.revision + "-" + w.seed
  )
    throw Error("Stale world revision");
  const v = {
    ...view,
    observer:
      view.observer ??
      (view.edition === "Living Worlds" ? "verithal" : "author"),
  };
  const mask = discovery(w, v.observer, v.era ?? "recovery");
  if (v.edition === "Cosmic") return cosmic(w);
  if (v.edition === "Planetary" || v.edition === "Living Worlds")
    return globalPlate(w, v, mask);
  if (!mask.visible(w.coast))
    return (
      header(v.edition, "Outside the selected survey.", w) +
      footer("No local observations for this perspective.")
    );
  if (v.edition === "Regional" || v.edition === "Continental")
    return survey(w, v, mask);
  if (v.edition === "Architectural" || v.edition === "Metropolitan")
    return localPlate(w, v.edition === "Architectural");
  throw Error("Unknown edition");
}
