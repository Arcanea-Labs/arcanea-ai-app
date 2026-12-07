import test from "node:test";
import assert from "node:assert/strict";
import { createTrial } from "./trial.mjs";
const rows = ["S.BbG", "##*##"];
const route = ["east", "east", "south", "north", "shift", "east", "east"];
test("requires objective and bridge shift; completion on final turn wins", () => {
  const trial = createTrial(rows, 7),
    end = trial.replay(route).at(-1);
  assert.deepEqual(end, {
    position: 4,
    phase: 1,
    captured: 1,
    turn: 7,
    status: "complete",
  });
  assert.equal(
    trial
      .replay(["wait", "wait", "wait", "wait", "wait", "wait", "wait"])
      .at(-1).status,
    "expired",
  );
  assert.equal(trial.step(end, "wait"), end);
});
test("invalid records, out-of-bounds, closed bridges, no-op and post-terminal actions fail", () => {
  const t = createTrial(rows, 9);
  for (const trace of [
    ["west"],
    ["north"],
    ["shift"],
    ["east", "east", "east"],
    [...route, "wait"],
    ["jump"],
  ])
    assert.throws(() => t.replay(trace));
  for (const bad of [
    ["Sx", "*G"],
    ["S.", "G"],
    [".G", "*."],
    ["SS", "*G"],
  ])
    assert.throws(() => createTrial(bad, 4));
  assert.throws(() => t.replay(Array(10).fill("wait")));
});
test("east cannot wrap and moving onto goal early does not finish", () => {
  const t = createTrial(["SG", "*."], 4);
  const s = t.replay(["east"]).at(-1);
  assert.equal(s.status, "active");
  assert.equal(t.step(s, "east"), s);
});
test("patrol can intercept; waiting changes the interception window", () => {
  const t = createTrial(["S*G", "..."], 4, [4, 1]);
  assert.equal(t.replay(["east"]).at(-1).status, "intercepted");
  assert.equal(t.replay(["wait", "east", "east"]).at(-1).status, "complete");
  assert.throws(() => createTrial(["S*G", "..."], 4, [6]));
});
