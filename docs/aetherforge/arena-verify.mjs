import assert from "node:assert/strict";
import { test } from "node:test";
import {
  RELAY,
  champions,
  forecast,
  resolve,
  start,
  targets,
} from "../../apps/web/public/showcase/league/rules.mjs";

const traces = {
  anchor: [
    ["move", 17],
    ["move", RELAY],
    ["pulse", 2],
    ["art", RELAY],
  ],
  runner: [
    ["art", RELAY],
    ["hold", RELAY],
    ["pulse", 2],
    ["pulse", 7],
  ],
  caller: [
    ["move", 17],
    ["move", RELAY],
    ["pulse", 2],
    ["art", 7],
    ["pulse", 7],
  ],
};
const apply = (state, [kind, at]) => {
  const next = resolve(state, { kind, at });
  assert.notEqual(next, state, `Invalid test action: ${kind} at ${at}`);
  return next;
};

for (const champion of champions) {
  test(`${champion.name} wins a deterministic match`, () => {
    const initial = start(champion.id);
    const won = traces[champion.id].reduce(apply, initial);
    assert.deepEqual(
      traces[champion.id].reduce(apply, start(champion.id)),
      won,
    );
    assert.equal(won.outcome, "victory");
    assert.equal(won.seals.hero, 4);
    assert.ok(won.hero.hp > 0);
    assert.equal(initial.round, 1);
    assert.equal(initial.hero.mana, 3);
    assert.equal(targets(won, "move").length, 0);
  });
}

test("Strikes stay on the forecast tile when the player evades", () => {
  const center = traces.anchor.slice(0, 2).reduce(apply, start("anchor"));
  assert.ok(
    forecast(center).some(
      (order) => order.kind === "strike" && order.at === RELAY,
    ),
  );
  const evade = apply(center, ["move", 17]);
  assert.ok(evade.events.some((event) => event.includes("vacated tile")));
  assert.equal(evade.hero.hp, center.hero.hp);
});

test("An idle player loses to rival control", () => {
  let state = start("runner");
  for (let turn = 0; turn < 16 && !state.outcome; turn += 1)
    state = apply(state, ["hold", 22]);
  assert.equal(state.outcome, "defeat");
  assert.equal(state.seals.bots, 4);
});

test("Illegal and obstructed actions leave the same state", () => {
  const state = start("runner");
  assert.equal(resolve(state, { kind: "move", at: -1 }), state);
  assert.equal(resolve(state, { kind: "art", at: 6 }), state);
  assert.equal(resolve(state, { kind: "pulse", at: 4 }), state);
  assert.equal(resolve(state, { kind: "unknown", at: 22 }), state);
});

test("Countertone interrupts a living rival order", () => {
  const ready = traces.caller.slice(0, 3).reduce(apply, start("caller"));
  const stopped = apply(ready, traces.caller[3]);
  assert.ok(stopped.events.some((event) => event.includes("interrupted")));
  assert.ok(stopped.bots.some((bot) => bot.at === 7 && bot.hp > 0));
});
