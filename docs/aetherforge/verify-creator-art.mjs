import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import {
  createArtReceipt,
  inspectPng,
  simulateArtCue,
  verifyArtReceipt,
} from "../../apps/web/public/showcase/aetherforge/creator-assets.mjs";
import { fork } from "../../apps/web/public/showcase/aetherforge/engine.mjs";

const starter = JSON.parse(
  await readFile(
    new URL(
      "../../apps/web/public/showcase/aetherforge/reedglass.json",
      import.meta.url,
    ),
  ),
);
const realm = fork(starter, "amber-fen", "Amber Fen");
const image = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jX1cAAAAASUVORK5CYII=",
  "base64",
);
const data = {
  record: realm.rules.first,
  phase: "open",
  creator: "Example author",
  alt: "The animal raises its plates.",
  sourceRef: "studio-private:original-1",
};

test("a private receipt round-trips unmodified original bytes and source lineage", async () => {
  const receipt = await createArtReceipt(realm, data, image);
  assert.deepEqual(
    await verifyArtReceipt(realm, JSON.parse(JSON.stringify(receipt)), image),
    receipt,
  );
  assert.equal(receipt.rights, "creator-owner-declared");
  assert.equal(receipt.visibility, "private-review");
  assert.equal(receipt.sourceRef, data.sourceRef);
  assert.equal(receipt.filename, data.record + ".open.png");
  assert.deepEqual(inspectPng(image), { width: 1, height: 1 });
});

test("rejects a byte substitution, forged rights or extra receipt properties", async () => {
  const receipt = await createArtReceipt(realm, data, image);
  const tampered = Buffer.from(image);
  tampered[46] ^= 1;
  await assert.rejects(
    verifyArtReceipt(realm, receipt, tampered),
    /does not match/,
  );
  await assert.rejects(
    verifyArtReceipt(realm, { ...receipt, visibility: "public" }, image),
    /does not match/,
  );
  await assert.rejects(
    verifyArtReceipt(
      realm,
      { ...receipt, url: "https://example.invalid" },
      image,
    ),
    /receipt/,
  );
});

test("binds assets to exact edition, namespace and real creature cue", async () => {
  const receipt = await createArtReceipt(realm, data, image);
  const changed = { ...realm, title: "Another edition" };
  await assert.rejects(
    verifyArtReceipt(changed, receipt, image),
    /does not match/,
  );
  await assert.rejects(createArtReceipt(starter, data, image), /Fork/);
  await assert.rejects(
    createArtReceipt(realm, { ...data, record: realm.rules.mana }, image),
    /creature/,
  );
  await assert.rejects(
    createArtReceipt(realm, { ...data, phase: "ambush" }, image),
    /cue/,
  );
});

test("rejects an oversized, appended, incomplete or incompatible image", () => {
  assert.throws(() => inspectPng(Buffer.alloc(1_000_001)), /under 1 MB/);
  assert.throws(
    () => inspectPng(Buffer.concat([image, Buffer.from("extra")])),
    /trailing data/,
  );
  assert.throws(() => inspectPng(image.subarray(0, -4)), /incomplete/);
  const giant = Buffer.from(image);
  giant.writeUInt32BE(4096, 16);
  assert.throws(() => inspectPng(giant), /2048/);
  const animated = Buffer.from(image);
  animated.write("acTL", 37, "ascii");
  assert.throws(() => inspectPng(animated), /still PNG/);
});

test("the engine reaches each bound encounter and movement", async () => {
  for (const stage of ["first", "last"]) {
    for (const phase of ["open", "closed"]) {
      const receipt = await createArtReceipt(
        realm,
        { ...data, record: realm.rules[stage], phase },
        image,
      );
      const replay = simulateArtCue(realm, receipt);
      assert.equal(replay.stage, stage);
      assert.equal(replay.phase, phase);
      assert.equal(replay.cue, realm.cues[phase]);
      assert.ok(replay.actions.length > 1);
    }
  }
});
