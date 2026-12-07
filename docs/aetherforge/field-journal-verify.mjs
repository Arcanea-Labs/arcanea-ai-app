import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import {
  beat,
  choices,
  initial,
  step,
  validate,
} from "../../apps/web/public/showcase/aetherforge/engine.mjs";
import {
  fieldReceipt,
  journalKeys,
  summarizeJournal,
} from "../../apps/web/public/showcase/aetherforge/field-journal.mjs";

const directory = "../../apps/web/public/showcase/aetherforge/";
const loadPack = async (name) =>
  validate(
    JSON.parse(
      await readFile(new URL(directory + name + ".json", import.meta.url)),
    ),
  );
const bellwater = await loadPack("bellwater");
const reedglass = await loadPack("reedglass");
const replay = (pack) => (actions) =>
  actions.reduce((state, action) => step(pack, state, action), initial());

function clear(path, fitting) {
  let state = initial();
  const actions = [];
  function doAction(action) {
    actions.push(action);
    state = step(bellwater, state, action);
  }

  doAction("enter");
  doAction(path);
  for (let turn = 0; turn < 80 && state.stage !== "complete"; turn++) {
    if (state.stage === "bench") doAction(fitting);
    else if (state.stage === "seam") doAction("cross");
    else if (beat(bellwater, state) === "closed") doAction("brace");
    else doAction(choices(state).includes("ring") ? "ring" : "push");
  }
  assert.equal(state.stage, "complete");
  return fieldReceipt(bellwater, state, actions);
}

test("a field receipt requires an actual clear", () => {
  assert.equal(fieldReceipt(bellwater, initial(), []), null);
  const proof = clear("observe", "pulseTool");
  assert.equal(proof.fieldXP, 30);
  assert.equal(proof.habitat, "intact");
  assert.deepEqual(
    fieldReceipt(bellwater, replay(bellwater)(proof.actions), proof.actions),
    proof,
  );
});

test("clears persist once per path and fitting and remain namespace-isolated", () => {
  const byKey = new Map();
  for (const proof of [
    clear("observe", "pulseTool"),
    clear("observe", "pulseTool"),
    clear("gather", "guardTool"),
  ]) {
    byKey.set(proof.id, proof);
  }
  const read = (key) => byKey.get(key);
  assert.equal(journalKeys("bellwater").length, 4);
  assert.deepEqual(summarizeJournal(bellwater, read, replay(bellwater)), {
    fieldXP: 50,
    mastery: 2,
    crossings: 2,
  });
  assert.deepEqual(summarizeJournal(reedglass, read, replay(reedglass)), {
    fieldXP: 0,
    mastery: 0,
    crossings: 0,
  });
});

test("stored numeric rewards are recalculated and a broken replay earns nothing", () => {
  const proof = clear("observe", "pulseTool");
  const invalid = clear("gather", "guardTool");
  const byKey = new Map([
    [proof.id, { ...proof, fieldXP: 9999 }],
    [invalid.id, { ...invalid, actions: ["cross"] }],
  ]);
  assert.deepEqual(
    summarizeJournal(bellwater, (key) => byKey.get(key), replay(bellwater)),
    {
      fieldXP: 30,
      mastery: 1,
      crossings: 1,
    },
  );
});
