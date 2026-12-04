import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import * as core from "../../apps/web/public/showcase/shared/mission.mjs";
import {
  wake,
  advance,
  restoreGate,
  refresh,
  HOUR,
  moves,
} from "../../apps/web/public/showcase/aetherforge/gate.mjs";
import { beat } from "../../apps/web/public/showcase/aetherforge/engine.mjs";
import {
  beginChallenge,
  assessPractice,
  reviewProduction,
} from "./domain-profiles.mjs";
import { runIndependentCriticalReview } from "../../apps/web/lib/renaissance/editorial-and-pipeline.ts";
const pack = JSON.parse(
  readFileSync(
    new URL(
      "../../apps/web/public/showcase/aetherforge/bellwater.json",
      import.meta.url,
    ),
  ),
);
const spec = {
  version: 1,
  id: "test.mission",
  deadline: 100,
  warningMs: 20,
  impact: "high",
  limits: { units: 5 },
  required: ["produce"],
  criteria: ["correct"],
};
const actor = (id, ...capabilities) => ({ id, capabilities, available: true });
const roster = [actor("one", "produce", "verify"), actor("two", "verify")];
const open = () => core.openMission(spec, 0);
const active = () => core.allocate(open(), roster, 1);
const submitted = () => core.submit(active(), "v1", 2);
test("validates clocks, budgets and capability requirements", () => {
  for (const patch of [
    { id: undefined },
    { version: 2 },
    { impact: "fictional" },
    { deadline: 0 },
    { limits: { cents: -1 } },
    { criteria: [] },
    { required: ["x", "x"] },
  ])
    assert.throws(() => core.openMission({ ...spec, ...patch }, 0));
});
test("coverage reserves a different available verifier even with overlapping roles", () => {
  assert.equal(active().verifier, "two");
  for (const actors of [
    [roster[0]],
    [actor("one", "produce"), { ...roster[1], available: false }],
    [roster[0], roster[0]],
  ])
    assert.throws(() => core.allocate(open(), actors, 0));
});
test("resource reservations are atomic and accept no credits, NaN or unknown units", () => {
  const s = core.reserve(active(), { units: 4 }, 2);
  for (const costs of [
    { units: 2 },
    { units: -1 },
    { tokens: 1 },
    { units: NaN },
    { units: 1, tokens: 0 },
  ])
    assert.throws(() => core.reserve(s, costs, 3));
  assert.deepEqual(s.spent, { units: 4 });
  assert.equal(s.events.at(-1).reason, "resource");
});
test("deadline, resource and forecast escalations remain distinct and deduplicated", () => {
  const s = core.reserve(active(), { units: 5 }, 80);
  assert.deepEqual(
    core
      .inspect(s, 85)
      .events.filter((e) => e.type === "escalated")
      .map((e) => e.reason),
    ["deadline", "resource"],
  );
  const f = core.forecast(s, 81, 50);
  assert.equal(f.slackMs, -31);
  assert.equal(f.canFinish, false);
  assert.equal(core.inspect(f.mission, 40).at, 81);
});
test("exclusive deadline applies while reviewing and while allocating", () => {
  let called = false;
  const s = core.evaluate(
    submitted(),
    "two",
    () => {
      called = true;
    },
    100,
  );
  assert.equal(called, false);
  assert.equal(s.status, "expired");
  assert.equal(core.allocate(open(), roster, 100).status, "expired");
  assert.equal(core.inspect(s, 1000), s);
});
test("wrong actor, changed artifact or missing check cannot pass", () => {
  const report = {
    subject: "v1",
    evidence: "check-record",
    checks: {},
    demonstrated: ["produce"],
  };
  assert.throws(() => core.evaluate(submitted(), "one", () => report, 8));
  assert.throws(() =>
    core.evaluate(submitted(), "two", () => ({ ...report, subject: "v2" }), 8),
  );
  const failed = core.evaluate(submitted(), "two", () => report, 8);
  assert.equal(failed.status, "failed");
  assert.deepEqual(failed.candidates, []);
});
test("extracts only demonstrated worker capabilities from an accepted artifact", () => {
  const passed = core.evaluate(
    submitted(),
    "two",
    () => ({
      subject: "v1",
      evidence: "digest",
      checks: { correct: true },
      demonstrated: ["produce", "invented"],
    }),
    4,
  );
  assert.deepEqual(
    passed.candidates.map((c) => [c.capability, c.status]),
    [["produce", "proposed"]],
  );
  assert.throws(() => core.reserve(passed, { units: 1 }, 5));
  assert.equal(core.inspect(passed, 150), passed);
});
for (const guild of ["keepers", "pilots"])
  for (const tool of ["pulseTool", "guardTool"]) {
    test(guild + " seals via " + tool, () => {
      let g = wake(10, guild);
      const move = (a) => {
        g = advance(pack, g, a, 10);
      };
      assert.throws(() => move("seal"));
      move("enter");
      move(guild === "keepers" ? "observe" : "ferry");
      for (let i = 0; i < 30 && g.mission.status === "active"; i++) {
        if (g.field.stage === "bench") {
          assert.equal(g.field.core, 1);
          move(tool);
        } else if (g.field.stage === "seam") move("seal");
        else
          move(
            beat(pack, g.field) === "closed"
              ? "brace"
              : moves(g).includes("ring")
                ? "ring"
                : "push",
          );
      }
      assert.equal(g.mission.status, "accepted");
      assert.equal(g.field.tool, tool);
      assert.equal(g.field.route, guild === "keepers" ? "observe" : "gather");
      assert.deepEqual(
        restoreGate(pack, { opened: 10, guild, actions: g.actions }, 200 * HOUR)
          .mission,
        g.mission,
      );
    });
  }
test("break persists after seven watches and an offline week", () => {
  let g = wake(0);
  for (let i = 0; i < 7; i++) g = advance(pack, g, "wait", 0);
  assert.equal(g.mission.status, "expired");
  assert.equal(
    restoreGate(pack, { opened: 0, actions: g.actions }, 1).mission.status,
    "expired",
  );
  assert.equal(refresh(wake(0), 168 * HOUR).mission.status, "expired");
  assert.deepEqual(moves(g), []);
});
test("a failed sortie keeps the same deadline after regrouping", () => {
  let g = wake(0);
  for (const a of [
    "enter",
    "gather",
    "push",
    "brace",
    "brace",
    "push",
    "brace",
    "brace",
    "push",
  ])
    g = advance(pack, g, a, 0);
  assert.equal(g.field.stage, "lost");
  g = advance(pack, g, "retreat", 0);
  assert.equal(g.field.stage, "landing");
  assert.equal(g.mission.spec.deadline, 168 * HOUR);
  assert.ok(g.offset > 0);
});
test("quest fields alone cannot pass the changed-case assessment", () => {
  const r = { transfer: { response: "fixture" } },
    digest = createHash("sha256").update(JSON.stringify(r)).digest("hex");
  const mission = beginChallenge(
    "mastery",
    [actor("learner", "changed-case-reasoning"), actor("tutor", "verify")],
    100,
    0,
  );
  const inspection = () => ({ valid: true, phase: "transfer-recorded" });
  const assessment = () => ({
    subject: digest,
    reviewer: "tutor",
    unassisted: true,
    passed: true,
    evidence: "assessor-record",
  });
  assert.equal(
    assessPractice(mission, r, "tutor", inspection, assessment, 1).status,
    "accepted",
  );
  assert.equal(
    assessPractice(
      mission,
      r,
      "tutor",
      inspection,
      () => ({ ...assessment(), unassisted: false }),
      1,
    ).status,
    "failed",
  );
  assert.throws(() =>
    assessPractice(
      mission,
      { ...r, changed: true },
      "tutor",
      inspection,
      assessment,
      1,
    ),
  );
});
test("creative proof uses the existing Renaissance critic and binds the master bytes", () => {
  const mission = beginChallenge(
    "production",
    [actor("editor", "prepare-edition"), actor("verity-sloane", "verify")],
    100,
    0,
  );
  const review = (text) =>
    reviewProduction(
      mission,
      Buffer.from(text),
      { surface: "pilot-package", title: "Bellwater" },
      mission.verifier,
      runIndependentCriticalReview,
      1,
    );
  assert.equal(
    review("The keeper marks the returning tide.").status,
    "accepted",
  );
  assert.equal(review("Naruto walks into the room.").status, "failed");
});
