import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { bridge, previewBridgeCheckout } from "./bridge";
import { prepareCheckout } from "./checkout";
import { GET } from "../../app/gallery/galleries-of-hope/what-the-bridge-held/route";
test("Four rooms and twelve distinct images, stories and records", () => {
  assert.equal(bridge.rooms.length, 4);
  assert.deepEqual(
    bridge.rooms.map((_, r) => bridge.works.filter((w) => w.room === r).length),
    [3, 3, 3, 3],
  );
  for (const keys of [
    bridge.works.map((w) => w.asset.masterSha256),
    bridge.works.map((w) => w.story),
    bridge.works.map((w) => w.offer.sku),
  ])
    assert.equal(new Set(keys).size, 12);
  assert.equal(bridge.captions.length, 12);
  for (const w of bridge.works) {
    assert.equal(w.asset.id, w.id);
    assert.equal(w.canonState, "proposal");
    assert.equal(w.branches.length, 2);
    assert.equal(w.asset.approval, null);
    assert.equal(w.offer.editionSize, w.tier === "Folio" ? 100 : 10);
    for (const a of [w.asset.thumbnail, w.asset.preview]) {
      const file = readFileSync("public" + a.src);
      assert.equal(createHash("sha256").update(file).digest("hex"), a.sha256);
      assert.equal(file.byteLength, a.bytes);
      assert.ok(a.bytes < (a.width === 480 ? 42000 : 385000));
    }
  }
});
test("A preview cannot create orders or become available through a billing flag", () => {
  for (const w of bridge.works) {
    assert.ok(w.offer.sku);
    assert.equal(w.offer.status, "not-for-sale");
    assert.equal(w.offer.priceMinor, null);
    assert.equal(w.release.state, "preview");
    assert.equal(w.serial, null);
    const review = previewBridgeCheckout(w.offer.sku);
    assert.equal(review.status, 503);
    assert.ok("session" in review);
    assert.equal(review.session, null);
    assert.equal(review.mode, "payment");
    assert.equal(
      prepareCheckout(
        { slug: w.offer.sku },
        { ARCANEA_BILLING_ENABLED: "true" },
      ).status,
      404,
    );
  }
  assert.equal(previewBridgeCheckout("not-an-edition").status, 404);
});
test("Public reading room includes all twelve stories without checkout or draft links", async () => {
  const response = GET();
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.equal(html.match(/<article id="read-/g)?.length, 12);
  assert.match(html, /rel="canonical"/);
  assert.doesNotMatch(html, /noindex|a-place-at-the-table|href="\/shop|<form/);
});
test("River trials preserve six distinct outcomes and artwork order", () => {
  const trials = bridge.works.filter((w) => w.trial);
  assert.deepEqual(
    trials.map((w) => w.id),
    ["07", "08", "09"],
  );
  assert.equal(new Set(trials.map((w) => w.trial?.arena)).size, 3);
  assert.equal(
    new Set(trials.flatMap((w) => w.trial?.choices.map((c) => c[1]) || []))
      .size,
    6,
  );
  bridge.works.forEach((w, i) => {
    const id = String(i + 1).padStart(2, "0");
    assert.equal(w.id, id);
    assert.equal(
      w.asset.preview.src,
      "/exhibitions/hope-2126/bridge/" + id + ".webp",
    );
    assert.equal(
      w.asset.thumbnail.src,
      "/exhibitions/hope-2126/bridge/small/" + id + ".webp",
    );
  });
});
