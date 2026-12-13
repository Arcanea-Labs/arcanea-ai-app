import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createServer } from "../dist/index.js";
import { compileCard } from "../dist/tools/creator-session.js";
import {
  estimate,
  checkReservation,
  reconcile,
} from "../dist/tools/compute-quote.js";
import {
  inspectWorldBundle,
  importWorldBundle,
} from "../dist/tools/world-transfer.js";
import {
  saveWorldToDisk,
  loadWorldFromDisk,
} from "../dist/tools/world-persistence.js";
import { exportExistingGraph } from "../dist/tools/creation-graph.js";
import { play } from "../../../docs/products/creator-intelligence/first-game.mjs";
const cards = JSON.parse(
  readFileSync(
    new URL(
      "../../../oss/skills/creative/creator-examples.json",
      import.meta.url,
    ),
  ),
);
const project = "reed-quay";
process.env.ARCANEA_DATA_DIR = mkdtempSync(join(tmpdir(), "arcanea-cards-"));
for (const draft of cards)
  test(draft.skill, () => {
    const result = compileCard({ project, draft });
    assert.deepEqual(
      inspectWorldBundle(result.bundleJson).payload.graph.nodes[0].metadata
        .draft,
      draft,
    );
    for (const key of Object.keys(draft.card))
      assert.throws(() =>
        compileCard({
          project,
          draft: { ...draft, card: { ...draft.card, [key]: " " } },
        }),
      );
    assert.throws(() =>
      compileCard({ project, draft: { ...draft, source: "" } }),
    );
    assert.throws(() =>
      compileCard({
        project,
        draft: { ...draft, card: { ...draft.card, approved: true } },
      }),
    );
  });
test("MCP through revision, persistence and both endings", async () => {
  const server = createServer({ toolsets: "production" });
  const client = new Client({ name: "creator", version: "1" });
  const [a, b] = InMemoryTransport.createLinkedPair();
  await server.connect(b);
  await client.connect(a);
  try {
    let previous;
    assert.equal(new Set(cards.map((c) => c.skill)).size, 12);
    for (const draft of cards) {
      const res = await client.callTool({
        name: "compile_creator_card",
        arguments: { project, draft, previous },
      });
      assert.ok(!res.isError, res.content[0].text.slice(0, 200));
      const { bundleJson, hash } = res.structuredContent;
      previous = { bundleJson, expectedHash: hash };
    }
    const draft = structuredClone(cards[0]);
    draft.card.voice = "Leave the last knot alone.";
    assert.throws(() => compileCard({ project: "other", draft, previous }));
    assert.throws(() =>
      compileCard({
        project,
        draft,
        previous: { ...previous, expectedHash: "sha256:" + "0".repeat(64) },
      }),
    );
    assert.throws(() =>
      compileCard({
        project,
        draft,
        previous: {
          ...previous,
          bundleJson: previous.bundleJson.replace("Ila", "Ina"),
        },
      }),
    );
    const revision = compileCard({ project, draft, previous });
    importWorldBundle(revision.bundleJson, "edited");
    const { nodes, edges } = exportExistingGraph("edited");
    saveWorldToDisk("edited", nodes, edges);
    const reopened = loadWorldFromDisk("edited");
    assert.equal(reopened.nodes.length, 13);
    assert.equal(reopened.edges.length, 12);
    const hero = reopened.nodes.at(-1).metadata.draft.card;
    assert.equal(hero.voice, draft.card.voice);
    assert.throws(() => importWorldBundle(previous.bundleJson, "edited"));
    assert.equal(play(["ring"], hero).end, "crossed");
    assert.equal(play(["drift", "ring"], hero).log.at(-1), hero.consequence);
    assert.equal(play(["drift", "drift"], hero).end, "stranded");
    assert.throws(() => play(["skip"], hero));
  } finally {
    await client.close();
    await server.close();
  }
});
test("quote and receipt boundaries", () => {
  const req = {
    job: "10000000-0000-4000-8000-000000000001",
    model: "gpt-4.1-mini",
    maximum: { input: 4000, output: 1000 },
    budgetMicroUsd: 3200,
  };
  const { reserve, quote } = estimate(req);
  assert.equal(reserve, 3200);
  assert.equal(
    estimate({ ...req, model: "gemini-2.5-flash-lite" }).reserve,
    800,
  );
  assert.throws(() => estimate({ ...req, budgetMicroUsd: 3199 }));
  assert.throws(() => checkReservation(req, 3199, 4000));
  assert.throws(() => checkReservation(req, 3200, 3200));
  assert.throws(() => checkReservation(req, 3200, 3200, "other"));
  assert.equal(checkReservation(req, 3200, 3200, quote).dispatch, false);
  const receipt = {
    providerRequest: "fixture",
    quote,
    billed: 2000,
    tokens: { input: 3000, output: 500 },
  };
  assert.equal(reconcile(req, receipt).release, 1200);
  assert.throws(() => reconcile(req, { ...receipt, billed: 1900 }));
  assert.throws(() =>
    reconcile(req, { ...receipt, tokens: { input: 4001, output: 1 } }),
  );
});

test("guided character editor writes a new bundle, reopens and refuses overwrite", async () => {
  const { spawn } = await import("node:child_process");
  const file = join(process.env.ARCANEA_DATA_DIR, "hero.json");
  const script = new URL(
    "../../../docs/products/creator-intelligence/first-game.mjs",
    import.meta.url,
  );
  const { fileURLToPath } = await import("node:url");
  async function run(args, answers) {
    const child = spawn(process.execPath, [fileURLToPath(script), ...args], {
      timeout: 5000,
    });
    let log = "",
      error = "",
      buffer = "";
    child.stdout.on("data", (chunk) => {
      log += chunk;
      buffer += chunk;
      if (/(?:\] | > )$/.test(buffer)) {
        buffer = "";
        child.stdin.write(answers.shift() + "\n");
      }
    });
    child.stderr.on("data", (chunk) => (error += chunk));
    const [code] = await new Promise((resolve) =>
      child.on("exit", (...args) => resolve(args)),
    );
    return { code, log, error };
  }
  const answers = ["Neri", "", "", "", "", "", "Notebook 4", "drift", "ring"];
  const first = await run(["--forge", file], [...answers]);
  assert.equal(first.code, 0, first.error);
  assert.match(first.log, /Neri wants/);
  assert.match(first.log, /half sewn/);
  const again = await run([file], ["drift", "drift"]);
  assert.match(again.log, /Neri wants/);
  assert.match(again.log, /Nobody crosses/);
  const collision = await run(["--forge", file], [...answers]);
  assert.match(collision.error, /EEXIST/);
});
