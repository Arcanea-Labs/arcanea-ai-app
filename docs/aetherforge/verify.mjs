import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
const base =
  process.env.AETHERFORGE_DIR ||
  fileURLToPath(
    new URL("../../apps/web/public/showcase/aetherforge/", import.meta.url),
  );
const { validate, initial, step, choices, beat, fork } = await import(
  resolve(base, "engine.mjs")
);
const load = (name) => JSON.parse(readFileSync(resolve(base, name + ".json")));
function run(p, route, tool) {
  let s = initial();
  const acts = [];
  const move = (a) => {
    acts.push(a);
    s = step(p, s, a);
  };
  move("enter");
  move(route);
  for (let i = 0; i < 90 && !["complete", "lost"].includes(s.stage); i++) {
    if (["first", "last"].includes(s.stage))
      move(
        beat(p, s) === "closed"
          ? "brace"
          : choices(s).includes("ring")
            ? "ring"
            : "push",
      );
    else move(s.stage === "bench" ? tool : "cross");
  }
  assert.equal(s.stage, "complete");
  assert.ok(s.breath > 0);
  assert.equal(s.core + s.crystals, 0);
  assert.deepEqual(
    acts.reduce((x, a) => step(p, x, a), initial()),
    s,
  );
}
for (const ns of ["bellwater", "reedglass"]) {
  const p = validate(load(ns));
  for (const r of ["observe", "gather"])
    for (const t of ["pulseTool", "guardTool"])
      test(ns + " / " + r + " / " + t, () => run(p, r, t));
  test(ns + " defeat and fresh start", () => {
    let s = step(p, step(p, initial(), "enter"), "gather");
    while (s.stage === "first")
      s = step(p, s, beat(p, s) === "closed" ? "push" : "brace");
    assert.equal(s.stage, "lost");
    assert.deepEqual(choices(s), []);
    assert.equal(initial().breath, 6);
  });
  test(ns + " no early passage or ring", () => {
    assert.throws(() => step(p, initial(), "cross"));
    let s = step(p, step(p, initial(), "enter"), "observe");
    assert.throws(() => step(p, s, "ring"));
  });
}
test("independent realm rewrites all references", () => {
  const p = fork(load("reedglass"), "folded-garden", "Folded Garden");
  assert.ok(!JSON.stringify(p).includes("reedglass."));
  run(p, "gather", "guardTool");
});
for (const [n, edit] of Object.entries({
  duplicate: (p) => p.records.push(p.records[0]),
  dangling: (p) => p.records[0].links.push("lost.id"),
  namespace: (p) => (p.records[0].id = "arcanea.other"),
  role: (p) => (p.rules.last = p.rules.mana),
  obstructed: (p) => (p.rules.lastPattern = ["closed"]),
  version: (p) => (p.version = "2.0.0"),
  waterway: (p) => (p.passage.mode = "aquifer"),
  destination: (p) => (p.passage.to = p.rules.first),
  identical: (p) => (p.rules.last = p.rules.first),
})) {
  test("rejects " + n, () => {
    const p = load("bellwater");
    edit(p);
    assert.throws(() => validate(p));
  });
}
test("projection matches ten source tuples (supply CANON_LOCK or run in monorepo)", () => {
  const text = readFileSync(
    process.env.CANON_LOCK ||
      resolve(base, "../../../../../.arcanea/lore/CANON_LOCKED.md"),
    "utf8",
  );
  const table = text
    .split("### Extended Solfeggio")[1]
    .split("**LOCKED TRUTHS:**")[0];
  const tuples = table
    .split("\n")
    .filter((l) => l.includes(" Hz |"))
    .map((l) =>
      l
        .split("|")
        .slice(1, -1)
        .map((x) => x.trim()),
    );
  const c = load("canon");
  assert.equal(c.gates.length, 10);
  assert.deepEqual(
    c.gates.map((g) => [
      g.gate,
      g.hz + " Hz",
      g.guardian,
      g.godbeast,
      g.domain,
    ]),
    tuples,
  );
  assert.equal(new Set(c.gates.map((x) => x.hz)).size, 10);
  for (const p of ["bellwater", "reedglass"])
    for (const r of load(p).records)
      if (r.type === "creature")
        assert.ok(
          !c.gates.some((g) => [g.guardian, g.godbeast].includes(r.name)),
        );
});
