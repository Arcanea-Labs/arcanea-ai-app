// Rebind a downloaded exhibit to the accepted commit and independently supplied issuer key.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
const [kern, evidence, publicKey, exhibit] = process.argv.slice(2);
if (!exhibit)
  throw Error(
    "Supply Kernel checkout, evidence directory, trusted issuer PEM and exhibit HTML",
  );
const dir = resolve(evidence),
  tmp = mkdtempSync(join(tmpdir(), "edition-check-"));
const receipt = JSON.parse(readFileSync(join(dir, "receipt.json")));
const git = (...args) => execFileSync("git", ["-C", tmp, ...args]);
try {
  git("init", "--bare", "--quiet");
  git(
    "fetch",
    "--quiet",
    join(dir, "edition.bundle"),
    "refs/starlight/starlight-edition-inventory/attempt-1",
  );
  const artifact = git("rev-parse", "FETCH_HEAD").toString().trim();
  const target = git("rev-parse", artifact + "^")
    .toString()
    .trim();
  assert.equal(receipt.targetSha, target);
  execFileSync(
    process.execPath,
    [
      resolve(kern, "bin/starlight.mjs"),
      "verify",
      "--receipt",
      join(dir, "receipt.json"),
      "--pubkey",
      resolve(publicKey),
      "--artifact",
      artifact,
    ],
    { stdio: "inherit" },
  );
  const bytes = git("show", artifact + ":edition.json");
  assert.deepEqual(bytes, readFileSync(join(dir, "edition.json")));
  const inventory = JSON.parse(bytes),
    expected = [
      "bellwater-gate.html",
      "bellwater.world.arcanea.json",
      "bellwater.json",
    ];
  assert.deepEqual(
    inventory.files.map((row) => row.path),
    expected,
  );
  for (const row of inventory.files) {
    const file = git("show", artifact + ":" + row.path);
    assert.equal(file.length, row.bytes);
    assert.equal(createHash("sha256").update(file).digest("hex"), row.sha256);
    if (row.path === expected[0]) assert.deepEqual(file, readFileSync(exhibit));
  }
  console.log(
    "Accepted commit, parent, three source files and delivered HTML verified.",
  );
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
