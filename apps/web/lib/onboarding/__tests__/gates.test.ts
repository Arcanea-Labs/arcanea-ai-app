import { strict as assert } from "node:assert";
import { existsSync } from "node:fs";
import { join } from "node:path";
import {
  GATES,
  QUESTIONS,
  composeFirstPage,
  matchGate,
  parseBeginState,
  EMPTY_BEGIN_STATE,
  type Answers,
} from "../gates";

let failed = 0;
function test(name: string, fn: () => void) {
  try {
    fn();
    console.log(`PASS  ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`FAIL  ${name}`);
    console.error(error);
  }
}

function allAnswerSets(): Answers[] {
  let sets: Answers[] = [{}];
  for (const q of QUESTIONS) {
    sets = sets.flatMap((s) => q.options.map((o) => ({ ...s, [q.id]: o.id })));
  }
  return sets;
}

test("ten gates, canon order and frequencies", () => {
  assert.deepEqual(
    GATES.map((g) => [g.guardian, g.hz]),
    [
      ["Lyssandria", 174],
      ["Leyla", 285],
      ["Draconia", 396],
      ["Maylinn", 417],
      ["Alera", 528],
      ["Lyria", 639],
      ["Aiyami", 741],
      ["Elara", 852],
      ["Ino", 963],
      ["Shinkami", 1111],
    ],
  );
});

test("every Gate is reachable from some answer set", () => {
  const reached = new Set(allAnswerSets().map((a) => matchGate(a).id));
  assert.equal(
    reached.size,
    GATES.length,
    `unreachable: ${GATES.filter((g) => !reached.has(g.id)).map((g) => g.id)}`,
  );
});

test("no single Gate swallows more than 25% of outcomes", () => {
  const sets = allAnswerSets();
  const counts = new Map<string, number>();
  for (const a of sets)
    counts.set(matchGate(a).id, (counts.get(matchGate(a).id) ?? 0) + 1);
  const max = Math.max(...counts.values());
  assert.ok(
    max / sets.length <= 0.25,
    `max share ${(max / sets.length).toFixed(2)}`,
  );
});

test("matching is deterministic", () => {
  const a = { resist: "push", effect: "tell", begin: "body" };
  assert.equal(matchGate(a).id, matchGate({ ...a }).id);
});

test("portraits point at files that exist, and no two Gates share a file", () => {
  const seen = new Set<string>();
  for (const g of GATES) {
    if (!g.portrait) continue;
    assert.ok(
      existsSync(join(__dirname, "../../../public", g.portrait)),
      g.portrait,
    );
    assert.ok(!seen.has(g.portrait), `duplicate ${g.portrait}`);
    seen.add(g.portrait);
  }
});

test("first page trims and caps the seed, and empty seed gives no chat prompt", () => {
  const gate = GATES[2];
  const p = composeFirstPage({
    gate,
    maker: "writer",
    seed: "  hello \n\n world  ",
  });
  assert.equal(p.epigraph, "hello world");
  assert.equal(p.moves.length, 3);
  assert.ok(p.chatPrompt.includes("Draconia"));
  assert.equal(
    composeFirstPage({ gate, maker: null, seed: "   " }).chatPrompt,
    "",
  );
  assert.equal(
    composeFirstPage({ gate, maker: null, seed: "x".repeat(500) }).epigraph
      .length,
    160,
  );
});

test("parseBeginState rejects garbage and unknown ids", () => {
  assert.deepEqual(parseBeginState(null), EMPTY_BEGIN_STATE);
  assert.deepEqual(parseBeginState("{not json"), EMPTY_BEGIN_STATE);
  assert.deepEqual(parseBeginState('{"v":2}'), EMPTY_BEGIN_STATE);
  const s = parseBeginState(
    JSON.stringify({
      v: 1,
      maker: "hacker",
      gate: "nope",
      seed: 5,
      answers: { resist: "push", effect: "zzz" },
    }),
  );
  assert.equal(s.maker, null);
  assert.equal(s.gate, null);
  assert.equal(s.seed, "");
  assert.deepEqual(s.answers, { resist: "push" });
});

if (failed) {
  console.error(`${failed} failed`);
  process.exit(1);
}
console.log("onboarding gates: all passed");
