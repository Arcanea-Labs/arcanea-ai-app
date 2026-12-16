import { test } from "node:test";
import assert from "node:assert/strict";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { mkdtempSync, mkdirSync, copyFileSync, appendFileSync, writeFileSync, rmSync } from "node:fs";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { createHash } from "node:crypto";
import { sources, edition } from "../dist/edition.js";

test("review transport excludes outbound tools, rejects drift and recovers", async () => {
  const root = mkdtempSync(join(tmpdir(), "ironhold-"));
  const repo = process.env.TEST_REPO || resolve(import.meta.dirname, "../../..");
  const client = new Client({ name: "edition-test", version: "1" });
  try {
    await client.connect(new StdioClientTransport({
      command: process.execPath, args: [resolve(import.meta.dirname, "../dist/cli.js")],
      env: { ARCANEA_REVIEW_ROOT: root },
    }));
    const name = "arcanea_canon_registry";
    assert.deepEqual((await client.listTools()).tools.map(t => t.name), [name]);
    const read = registry => client.callTool({ name, arguments: { registry } });
    assert.ok((await read("characters")).isError);
    const restore = ([file]) => {
      mkdirSync(dirname(join(root, file)), { recursive: true });
      copyFileSync(join(repo, file), join(root, file));
    };
    Object.values(sources).forEach(restore);
    for (const registry of ["characters","locations","timeline","manuscripts","rights","assets"]) {
      const result = JSON.parse((await read(registry)).content[0].text);
      assert.equal(result.release, "blocked");
      assert.ok(result.records.length);
    }
    for (const source of Object.values(sources)) {
      appendFileSync(join(root, source[0]), "drift");
      assert.ok((await read("rights")).isError);
      restore(source);
      assert.ok(!(await read("rights")).isError);
    }
  } finally {
    await client.close();
    rmSync(root, { recursive: true, force: true });
  }
});

test("packet files are required and bound to the manifest", () => {
  const root = mkdtempSync(join(tmpdir(), "ironhold-packet-"));
  const repo = process.env.TEST_REPO || resolve(import.meta.dirname, "../../..");
  try {
    assert.throws(() => edition("", root));
    assert.throws(() => edition(repo, root));
    const manifest = {};
    for (const { id } of edition(repo).assets) {
      writeFileSync(join(root, id), id);
      manifest[id] = createHash("sha256").update(id).digest("hex");
    }
    writeFileSync(join(root, "manifest-v5.json"), JSON.stringify(manifest));
    assert.equal(edition(repo, root).assets.length, 8);
    appendFileSync(join(root, "Dispatch-01.md"), "different edition");
    assert.throws(() => edition(repo, root), /Artifact drift/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
