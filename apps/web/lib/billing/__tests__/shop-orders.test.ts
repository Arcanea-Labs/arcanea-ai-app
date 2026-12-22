import assert from "node:assert/strict";
import { test } from "node:test";
import { mapPolarEvent } from "../polar";
import {
  resolveShopOffer,
  shopSkuForPolarProduct,
  SHOP_OFFERS,
} from "../../shop/offers";

const env = {
  POLAR_PRODUCT_CREATOR: "prod_creator",
  POLAR_PRODUCT_ARC_HOPE_FOLIO: "prod_folio",
  POLAR_PRODUCT_ARC_HOPE_ARCHIVE: "prod_archive",
  POLAR_PRODUCT_ARC_WORLD_001: "prod_world",
  POLAR_PRODUCT_ARC_SOV_PRINT_001: "prod_print",
};
const customer = { id: "cus_1", externalId: "user-123" };
const RES = "11111111-2222-3333-4444-555555555555";

function paid(productId: string, metadata: Record<string, unknown> = {}) {
  return {
    type: "order.paid",
    data: {
      id: "ord_9",
      paid: true,
      billingReason: "purchase",
      productId,
      customer,
      metadata,
    },
  };
}

test("an edition order no longer throws: it becomes one entitlement intent", () => {
  const [i] = mapPolarEvent(
    paid("prod_folio", { workId: "goh-02", reservationId: RES }),
    env,
  );
  assert.equal(i.kind, "entitlement");
  if (i.kind !== "entitlement") return;
  assert.equal(i.userId, "user-123");
  assert.equal(i.sku, "ARC-HOPE-FOLIO");
  assert.equal(i.workId, "goh-02");
  assert.equal(i.cap, 100);
  assert.equal(i.reservationId, RES);
  assert.equal(i.reference, "polar:order:ord_9");
});

test("cap and tier come from the server, not from order metadata", () => {
  const [i] = mapPolarEvent(
    paid("prod_folio", { workId: "goh-02", cap: 5000, tier: "keystone" }),
    env,
  );
  if (i.kind !== "entitlement") throw new Error("expected entitlement");
  assert.equal(i.cap, 100);
  assert.equal(i.tier, "folio");
});

test("a work from the wrong rarity tier is refused, so Polar retries instead of minting", () => {
  // goh-01 is an archive piece; the folio product cannot sell it.
  assert.throws(
    () => mapPolarEvent(paid("prod_folio", { workId: "goh-01" }), env),
    /cannot be resolved/,
  );
  assert.throws(
    () => mapPolarEvent(paid("prod_folio", {}), env),
    /cannot be resolved/,
  );
});

test("a kit order has no work id and no number", () => {
  const [i] = mapPolarEvent(paid("prod_world"), env);
  if (i.kind !== "entitlement") throw new Error("expected entitlement");
  assert.equal(i.workId, "");
  assert.equal(i.cap, null);
  assert.deepEqual(i.licenseRefs, ["arcanea.personal.v0"]);
});

test("a malformed reservation id is dropped, never forwarded to SQL", () => {
  const [i] = mapPolarEvent(
    paid("prod_world", { reservationId: "'; drop table x; --" }),
    env,
  );
  if (i.kind !== "entitlement") throw new Error("expected entitlement");
  assert.equal(i.reservationId, null);
});

test("an unknown product still fails closed, and plan products still map as before", () => {
  assert.throws(() => mapPolarEvent(paid("prod_nope"), env), /cannot be fulfilled/);
  const [g] = mapPolarEvent(
    {
      type: "order.paid",
      data: {
        id: "o",
        paid: true,
        billingReason: "subscription_create",
        productId: "prod_creator",
        subscriptionId: "s",
        customer,
      },
    },
    env,
  );
  assert.equal(g.kind, "grant");
});

test("offers are internally consistent", () => {
  const skus = new Set(SHOP_OFFERS.map((o) => o.sku));
  assert.equal(skus.size, SHOP_OFFERS.length);
  const envs = new Set(SHOP_OFFERS.map((o) => o.polarProductEnv));
  assert.equal(envs.size, SHOP_OFFERS.length);
  assert.equal(shopSkuForPolarProduct("prod_print", env), "ARC-SOV-PRINT-001");
  assert.equal(shopSkuForPolarProduct("", env), null);
  assert.equal(resolveShopOffer("ARC-HOPE-KEYSTONE", "key-tidemarket")?.offer.cap, 1);
  assert.equal(resolveShopOffer("ARC-HOPE-KEYSTONE", "goh-01"), null);
  assert.equal(resolveShopOffer("ARC-WORLD-001", "goh-01"), null);
});
