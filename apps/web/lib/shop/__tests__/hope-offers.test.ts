import assert from "node:assert/strict";
import { test } from "node:test";
import {
  hopeOfferForWork,
  hopeSalesReadiness,
  HOPE_SALE_GATE,
} from "../hope-offers";
import { GALLERIES_OF_HOPE } from "@/lib/visual-encyclopedia/galleries-of-hope";
import { resolveShopOffer } from "../offers";

test("every Hope work maps to an offer the server can resolve, with matching edition size", () => {
  const r = hopeSalesReadiness();
  assert.equal(r.works, 18);
  for (const ch of GALLERIES_OF_HOPE.characters) {
    const o = hopeOfferForWork(ch.id)!;
    assert.ok(o, ch.id);
    assert.equal(o.offer.cap, o.editionSize);
    assert.ok(resolveShopOffer(o.sku, o.workId), ch.id);
  }
  for (const b of GALLERIES_OF_HOPE.biotopes) {
    const o = hopeOfferForWork(`key-${b.id}`)!;
    assert.equal(o.editionSize, 1);
    assert.equal(o.tier, "keystone");
  }
});

test("nothing is for sale while the source gate is closed", () => {
  assert.ok(Object.values(HOPE_SALE_GATE).some((v) => v === false));
  const r = hopeSalesReadiness();
  assert.equal(r.sellable, 0);
  for (const flag of ["priceApproved", "rightsApproved", "fulfillmentVerified"])
    assert.ok(r.blockers.includes(flag));
  assert.equal(hopeOfferForWork("goh-01")!.saleState, "not-for-sale");
  assert.equal(hopeOfferForWork("nope"), null);
});

test("sell-out ceiling matches the tier arithmetic", () => {
  // 6 folio x100 x 149 + 6 archive x10 x 1490 + 6 keystone x 7500, in euro
  assert.equal(hopeSalesReadiness().sellOutCeilingMinor, 22_380_000);
});
