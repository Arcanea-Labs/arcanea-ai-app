export const version = "1.0.0";
export const types = [
  "mana",
  "core",
  "creature",
  "ecology",
  "equipment",
  "crafting",
  "combat",
  "faction",
  "civilization",
  "progression",
  "travel",
  "location",
];
const roles = {
  mana: "mana",
  core: "core",
  first: "creature",
  last: "creature",
  pulseTool: "equipment",
  guardTool: "equipment",
  destination: "travel",
};
const short = (value) =>
  typeof value === "string" && value.trim().length > 0 && value.length <= 1400;
const plain = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);
export function validate(p) {
  if (!plain(p) || p.version !== version)
    throw Error("Use realm format 1.0.0.");
  if (
    typeof p.namespace !== "string" ||
    !/^[a-z][a-z0-9-]{1,39}$/.test(p.namespace)
  )
    throw Error("Use a 2–40 character lowercase namespace.");
  for (const k of ["title", "subtitle", "approach", "crossing"])
    if (!short(p[k])) throw Error("Missing or oversized " + k + ".");
  if (
    !Array.isArray(p.records) ||
    p.records.length > 100 ||
    !plain(p.rules) ||
    !plain(p.cues)
  )
    throw Error("Supply up to 100 records, rules, and cues.");
  const ids = new Map();
  for (const r of p.records) {
    if (
      !plain(r) ||
      !short(r.id) ||
      !r.id.startsWith(p.namespace + ".") ||
      !/^[a-z][a-z0-9-]*\.[a-z][a-z0-9-]{0,49}$/.test(r.id) ||
      ids.has(r.id)
    )
      throw Error("Record IDs must be unique and belong to this realm.");
    if (
      !types.includes(r.type) ||
      !short(r.name) ||
      !short(r.text) ||
      !Array.isArray(r.links) ||
      r.links.length > 100
    )
      throw Error("Invalid record " + r.id + ".");
    ids.set(r.id, r.type);
  }
  for (const t of types)
    if (![...ids.values()].includes(t))
      throw Error("Missing record type " + t + ".");
  for (const r of p.records)
    for (const id of r.links)
      if (!ids.has(id)) throw Error("Unknown link in " + r.id + ".");
  for (const [k, v] of Object.entries(roles))
    if (ids.get(p.rules[k]) !== v)
      throw Error("Rule " + k + " requires a " + v + " record.");
  if (p.rules.first === p.rules.last || p.rules.guardTool === p.rules.pulseTool)
    throw Error("Use two distinct creatures and two distinct tools.");
  const passage = p.passage;
  if (
    !plain(passage) ||
    !["realm-corridor", "dimensional-fold"].includes(passage.mode) ||
    passage.carries !== "travelers" ||
    passage.from !== p.rules.destination ||
    ids.get(passage.to) !== "location"
  )
    throw Error(
      "A traveler passage needs a valid origin, destination, and mode.",
    );
  for (const k of ["closed", "open"])
    if (!short(p.cues[k])) throw Error("Give each movement a readable cue.");
  for (const k of ["firstPattern", "lastPattern"]) {
    const seq = p.rules[k];
    if (
      !Array.isArray(seq) ||
      seq.length > 16 ||
      !seq.includes("open") ||
      !seq.includes("closed") ||
      seq.some((t) => !["open", "closed"].includes(t))
    )
      throw Error("Both movements must occur in each pattern (max 16 beats).");
  }
  return p;
}
export function fork(p, namespace, title) {
  const copy = structuredClone(p);
  if (
    !/^[a-z][a-z0-9-]{1,39}$/.test(namespace) ||
    ["bellwater", "reedglass"].includes(namespace)
  )
    throw Error("Choose an unused creator namespace.");
  const rekey = (id) => namespace + id.slice(p.namespace.length);
  copy.namespace = namespace;
  copy.title = title;
  copy.passage.from = rekey(copy.passage.from);
  copy.passage.to = rekey(copy.passage.to);
  for (const r of copy.records) {
    r.id = rekey(r.id);
    r.links = r.links.map(rekey);
  }
  for (const k of Object.keys(roles)) copy.rules[k] = rekey(copy.rules[k]);
  return validate(copy);
}
export const initial = () => ({
  stage: "landing",
  breath: 6,
  charge: 0,
  core: 0,
  crystals: 0,
  tool: null,
  turn: 0,
  hold: 0,
  reads: 0,
  route: null,
  log: "",
});
export function beat(p, s) {
  const pattern =
    s.stage === "last" ? p.rules.lastPattern : p.rules.firstPattern;
  return pattern[s.turn % pattern.length];
}
export function choices(s) {
  switch (s.stage) {
    case "landing":
      return ["enter"];
    case "approach":
      return ["observe", "gather"];
    case "first":
    case "last":
      return s.tool === "pulseTool" && s.charge > 0
        ? ["brace", "push", "ring"]
        : ["brace", "push"];
    case "bench":
      return ["pulseTool", "guardTool"];
    case "seam":
      return ["cross"];
    default:
      return [];
  }
}
export function step(p, state, action) {
  if (!choices(state).includes(action))
    throw Error("That action is unavailable.");
  const s = { ...state };
  switch (action) {
    case "enter":
      return { ...s, stage: "approach", log: p.approach };
    case "observe":
    case "gather":
      return {
        ...s,
        stage: "first",
        hold: 3,
        route: action,
        breath: action === "observe" ? 6 : 5,
        charge: action === "gather" ? 2 : 0,
        turn: action === "observe" ? 1 : 0,
        log:
          action === "observe"
            ? "You wait for an opening. The first beat is yours."
            : "The bed shifts. You bank two charges at the cost of one breath.",
      };
    case "pulseTool":
    case "guardTool":
      if (!s.core || !s.crystals)
        throw Error("The bench requires one core and one crystal.");
      return {
        ...s,
        stage: "last",
        tool: action,
        core: s.core - 1,
        crystals: s.crystals - 1,
        hold: 6,
        turn: 0,
        charge: Math.max(s.charge, 1),
        log: "The fitting takes the pattern. One charge is ready.",
      };
    case "cross":
      return { ...s, stage: "complete", log: p.crossing };
  }
  const open = beat(p, s) === "open";
  if (action === "brace") {
    if (!open) {
      s.charge = Math.min(3, s.charge + 1);
      s.reads++;
      const returnWave = s.tool === "guardTool";
      if (returnWave) s.hold -= 2;
      s.log = returnWave
        ? "The cuff returns the wave. Grip −2. Charge banked."
        : "You catch the pressure. One charge banked.";
    } else s.log = "You hold steady. The opening passes.";
  } else if (!open) {
    s.breath = Math.max(0, s.breath - 2);
    if (action === "ring") s.charge--;
    s.log = "Pressure catches you exposed. Breath −2.";
  } else {
    const strength = action === "ring" ? 3 : 1;
    if (action === "ring") s.charge--;
    s.hold -= strength;
    s.reads++;
    s.log = "The grip gives. Grip −" + strength + ".";
  }
  s.turn++;
  if (s.breath === 0)
    return {
      ...s,
      stage: "lost",
      log: "Your safety line pulls you back. The movement you saw is now in your field notes.",
    };
  if (s.hold <= 0 && s.stage === "first")
    return {
      ...s,
      hold: 0,
      stage: "bench",
      core: 1,
      crystals: 1,
      log: "The grazer slips free. In its feeding bed you find a shed core and one crystal.",
    };
  if (s.hold <= 0)
    return {
      ...s,
      stage: "seam",
      hold: 0,
      log: "The last grip releases. A passage opens.",
    };
  return s;
}
