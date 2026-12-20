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
test("Exhibition is served in preview only", async () => {
  const original = process.env.VERCEL_ENV;
  try {
    for (const target of ["", "development", "production", "preview"]) {
      process.env.VERCEL_ENV = target;
      const response = GET();
      assert.equal(response.status, target === "preview" ? 200 : 404);
      if (target === "preview") {
        assert.match(response.headers.get("X-Robots-Tag") || "", /noindex/);
        assert.match(response.headers.get("Cache-Control") || "", /no-store/);
        assert.ok((await response.text()).includes("GOH-BR-2126-12"));
      }
    }
  } finally {
    if (original === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = original;
  }
});
