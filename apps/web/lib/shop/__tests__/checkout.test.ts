import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  SHOP_EDITIONS,
  editionReleased,
  editionDescription,
  editionPageCopy,
  isArtEdition,
  isCatalogSlug,
  productStructuredData,
  type ShopEdition,
} from "../catalog";
import {
  prepareCheckout,
  resolveTarget,
  handleCheckoutRequest,
  type CheckoutDeps,
} from "../checkout";
import { shopOfferForSku } from "../offers";

const LIVE = {
  ARCANEA_BILLING_ENABLED: "true",
  POLAR_ACCESS_TOKEN: "polar_oat_test",
  POLAR_WEBHOOK_SECRET: "whsec_test",
  POLAR_PRODUCT_ARC_WORLD_001: "prod_world",
  POLAR_PRODUCT_ARC_SOV_PRINT_001: "prod_print",
};

function released(edition: ShopEdition): ShopEdition {
  return {
    ...edition,
    priceState: "approved",
    release: {
      state: "released",
      merchantApproved: true,
      priceApproved: true,
      rightsApproved: true,
      termsApproved: true,
      fulfillmentVerified: true,
      approvedCheckoutPath: "/c/verified",
    },
  };
}

function deps(over: Partial<CheckoutDeps> = {}) {
  const calls: Array<Record<string, unknown>> = [];
  const d: CheckoutDeps = {
    getUser: async () => ({ id: "user-1", email: "a@example.com" }),
    reserve: async (i) => {
      calls.push({ reserve: i });
      return {
        ok: true,
        reservationId: "11111111-2222-3333-4444-555555555555",
        editionNo: 3,
        expiresAt: "2026-12-22T00:00:00Z",
        resumed: false,
      };
    },
    createCheckout: async (i) => {
      calls.push({ checkout: i });
      return { url: "https://polar.sh/checkout/abc", id: "co_1" };
    },
    ...over,
  };
  return { d, calls };
}

test("preview offers cannot be activated by environment configuration", async () => {
  for (const edition of SHOP_EDITIONS) {
    const env = { ...LIVE, [shopOfferForSku(edition.sku)!.polarProductEnv]: "prod_x" };
    assert.equal(editionReleased(edition), false);
    const result = await prepareCheckout({ slug: edition.slug }, env, deps().d, "https://www.arcanea.ai");
    assert.equal(result.status, 503);
    assert.equal(result.body.code, "edition_unavailable");
    assert.equal("offers" in productStructuredData(edition), false);
    assert.match(editionDescription(edition), /^Proposed edition: /);
  }
});

test("every catalog edition has a server-side offer, and Hope sales are closed", async () => {
  for (const edition of SHOP_EDITIONS) assert.ok(shopOfferForSku(edition.sku), edition.sku);
  const r = await prepareCheckout({ sku: "ARC-HOPE-FOLIO", workId: "goh-02" }, LIVE, deps().d, "https://www.arcanea.ai");
  assert.equal(r.status, 503);
  assert.equal(
    resolveTarget({ sku: "ARC-HOPE-FOLIO", workId: "goh-01" }, LIVE) &&
      (await prepareCheckout({ sku: "ARC-HOPE-FOLIO", workId: "goh-01" }, LIVE, deps().d, "https://x")).status,
    404,
  );
});

test("checkout rejects caller-controlled pricing, product IDs and redirects", async () => {
  for (const input of [
    null,
    [],
    "worldbuilder",
    {},
    { slug: 12 },
    { slug: "worldbuilder-production-edition", amount: 1 },
    { slug: "worldbuilder-production-edition", productId: "forged" },
    { slug: "worldbuilder-production-edition", successUrl: "https://evil.example" },
    { sku: "ARC-HOPE-FOLIO" },
    { sku: "ARC-HOPE-FOLIO", workId: "goh-02", priceMinor: 1 },
  ]) {
    const { d, calls } = deps();
    assert.equal((await prepareCheckout(input, LIVE, d, "https://www.arcanea.ai")).status, 400);
    assert.equal(calls.length, 0);
  }
  assert.equal((await prepareCheckout({ slug: "unknown" }, LIVE, deps().d, "https://x")).status, 404);
});

test("a released kit needs live payments, a product id and a signed-in buyer", async () => {
  const edition = released(SHOP_EDITIONS.find((e) => e.sku === "ARC-WORLD-001")!);
  // The catalog is the authority: a copy marked released is not the catalog's edition.
  const slug = edition.slug;
  assert.equal((await prepareCheckout({ slug }, LIVE, deps().d, "https://x")).status, 503);
  // Exercise the post-release branches directly with a released target.
  const { SHOP_EDITIONS: list } = await import("../catalog");
  const original = list.find((e) => e.sku === "ARC-WORLD-001")!;
  Object.assign(original, edition);
  try {
    const anon = await prepareCheckout({ slug }, LIVE, deps({ getUser: async () => null }).d, "https://www.arcanea.ai");
    assert.equal(anon.status, 401);
    const off = await prepareCheckout({ slug }, { ...LIVE, ARCANEA_BILLING_ENABLED: "false" }, deps().d, "https://www.arcanea.ai");
    assert.equal(off.body.code, "payments_not_live");
    const noProduct = await prepareCheckout({ slug }, { ...LIVE, POLAR_PRODUCT_ARC_WORLD_001: "" }, deps().d, "https://www.arcanea.ai");
    assert.equal(noProduct.status, 503);
    const { d, calls } = deps();
    const ok = await prepareCheckout({ slug }, LIVE, d, "https://www.arcanea.ai");
    assert.equal(ok.status, 200);
    assert.equal(ok.body.url, "https://polar.sh/checkout/abc");
    // A kit is not numbered: no reservation, and the buyer id comes from the session.
    assert.deepEqual(calls.map((c) => Object.keys(c)[0]), ["checkout"]);
    const sent = calls[0].checkout as Record<string, unknown>;
    assert.equal(sent.userId, "user-1");
    assert.equal(sent.successUrl, "https://www.arcanea.ai/shop/collection?welcome=1");
    assert.deepEqual(sent.metadata, { workId: "" });
  } finally {
    Object.assign(original, SHOP_EDITIONS_SNAPSHOT.get(original.sku));
  }
});

const SHOP_EDITIONS_SNAPSHOT = new Map(
  SHOP_EDITIONS.map((e) => [e.sku, structuredClone(e)]),
);

test("a numbered edition reserves a number before opening checkout and reports sell-out", async () => {
  const original = SHOP_EDITIONS.find((e) => e.sku === "ARC-SOV-PRINT-001")!;
  const before = structuredClone(original);
  Object.assign(original, released(original));
  try {
    const { d, calls } = deps();
    const ok = await prepareCheckout({ slug: original.slug }, LIVE, d, "https://www.arcanea.ai");
    assert.equal(ok.status, 200);
    assert.deepEqual(calls.map((c) => Object.keys(c)[0]), ["reserve", "checkout"]);
    assert.equal((calls[0].reserve as { cap: number }).cap, 25);
    assert.deepEqual((calls[1].checkout as { metadata: unknown }).metadata, {
      workId: "",
      reservationId: "11111111-2222-3333-4444-555555555555",
    });
    const sold = await prepareCheckout(
      { slug: original.slug },
      LIVE,
      deps({ reserve: async () => ({ ok: false, reason: "sold_out" }) }).d,
      "https://www.arcanea.ai",
    );
    assert.equal(sold.status, 409);
    assert.equal(sold.body.code, "sold_out");
  } finally {
    Object.assign(original, before);
  }
});

test("a complete release needs every approval and verified fulfillment", () => {
  const approved = released(SHOP_EDITIONS[0]);
  assert.equal(editionReleased(approved), true);
  assert.equal(editionDescription(approved), approved.description);
  for (const path of [null, "", "/", "/c/../different", "https://evil.example/c"]) {
    assert.equal(
      editionReleased({ ...approved, release: { ...approved.release, approvedCheckoutPath: path } }),
      false,
    );
  }
  for (const key of [
    "merchantApproved",
    "priceApproved",
    "rightsApproved",
    "termsApproved",
    "fulfillmentVerified",
  ] as const) {
    assert.equal(
      editionReleased({ ...approved, release: { ...approved.release, [key]: false } }),
      false,
    );
  }
});

test("HTTP checkout enforces origin, byte limits and non-cacheable unavailability", async () => {
  const endpoint = "https://www.arcanea.ai/api/shop/checkout";
  const { d } = deps();
  const response = await handleCheckoutRequest(
    new Request(endpoint, { method: "POST", body: JSON.stringify({ slug: SHOP_EDITIONS[0].slug }) }),
    LIVE,
    d,
  );
  assert.equal(response.status, 503);
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  assert.equal((await response.json()).code, "edition_unavailable");
  assert.equal(
    (await handleCheckoutRequest(new Request(endpoint, { method: "POST", headers: { origin: "https://evil.example" }, body: "{}" }), LIVE, d)).status,
    403,
  );
  assert.equal(
    (await handleCheckoutRequest(new Request(endpoint, { method: "POST", body: "not JSON" }), LIVE, d)).status,
    400,
  );
  assert.equal(
    (await handleCheckoutRequest(new Request(endpoint, { method: "POST", body: "€".repeat(700) }), LIVE, d)).status,
    413,
  );
});

const webRoot = join(dirname(fileURLToPath(import.meta.url)), "../../..");

// Claims the Estate Editor failed on the live shop (#542): the art masters are
// not accepted yet, and the linked gallery is not a sample of the paid files.
const forbiddenClaims = [
  /\baccepted\b/i,
  /finished art/i,
  /selected and reviewed/i,
  /explore the sample/i,
  /linked sample is free/i,
];
const kitCopy = [
  /existing writing and production/i,
  /governs the kit/i,
  /sample does not establish/i,
];

function renderedText(edition: (typeof SHOP_EDITIONS)[number]): string {
  const copy = editionPageCopy(edition);
  return [
    edition.outcome,
    edition.description,
    editionDescription(edition),
    JSON.stringify(productStructuredData(edition)),
    ...edition.includes,
    `Explore the ${copy.previewNoun}`,
    copy.previewDelivery,
    copy.previewScope,
    copy.tools ?? "",
    copy.rights ?? "",
  ].join("\n");
}

test("art editions carry no acceptance, review or sample claims", () => {
  const artEditions = SHOP_EDITIONS.filter(isArtEdition);
  assert.ok(artEditions.length > 0);
  for (const edition of artEditions) {
    const text = renderedText(edition);
    for (const claim of [...forbiddenClaims, ...kitCopy]) {
      assert.doesNotMatch(text, claim, `${edition.slug}: ${claim}`);
    }
    const copy = editionPageCopy(edition);
    assert.equal(copy.previewNoun, "gallery");
    assert.equal(copy.tools, null);
    assert.equal(copy.rights, null);
  }
});

test("no edition description, metadata or JSON-LD claims accepted or finished art", () => {
  for (const edition of SHOP_EDITIONS) {
    for (const value of [
      edition.outcome,
      edition.description,
      editionDescription(edition),
      JSON.stringify(productStructuredData(edition)),
      ...edition.includes,
    ]) {
      assert.doesNotMatch(value, /accepted artworks/i);
      assert.doesNotMatch(value, /selected and reviewed/i);
      assert.doesNotMatch(value, /finished art/i);
    }
  }
});

test("creator kits keep their kit copy and sample link", () => {
  for (const edition of SHOP_EDITIONS.filter((e) => !isArtEdition(e))) {
    const copy = editionPageCopy(edition);
    assert.equal(copy.previewNoun, "sample");
    assert.match(copy.tools ?? "", /existing writing and production tools/);
    assert.match(copy.rights ?? "", /governs the kit and its examples/);
  }
});

test("edition page and action render type-dependent copy only via the catalog", () => {
  for (const file of [
    "app/shop/[slug]/page.tsx",
    "components/shop/checkout-action.tsx",
  ]) {
    const source = readFileSync(join(webRoot, file), "utf8");
    for (const claim of [...forbiddenClaims, ...kitCopy]) {
      assert.doesNotMatch(source, claim, `${file}: ${claim}`);
    }
  }
});

test("waitlist control serves only catalog slugs and fails closed otherwise", () => {
  for (const edition of SHOP_EDITIONS) {
    assert.equal(isCatalogSlug(edition.slug), true, edition.slug);
  }
  for (const slug of [
    "",
    " ",
    "unknown",
    "unknown-edition",
    "worldbuilder",
    "WORLDBUILDER-PRODUCTION-EDITION",
    "worldbuilder-production-edition ",
    " worldbuilder-production-edition",
    "../worldbuilder-production-edition",
    "worldbuilder-production-edition/../studio-license",
  ]) {
    assert.equal(isCatalogSlug(slug), false, JSON.stringify(slug));
  }

  const source = readFileSync(
    join(webRoot, "components/shop/checkout-action.tsx"),
    "utf8",
  );
  assert.match(
    source,
    /import \{ isCatalogSlug \} from "@\/lib\/shop\/catalog"/,
  );
  assert.match(source, /const inCatalog = isCatalogSlug\(slug\)/);
  // The form renders only for a catalog slug...
  assert.match(source, /\{!available && !released && inCatalog && \(/);
  // ...and the handler refuses an unknown slug before it reaches the network.
  const handler = source.slice(source.indexOf("handleJoinFoundingWaitlist"));
  const guard = handler.indexOf("if (!inCatalog) {");
  const submit = handler.indexOf("submitWaitlist(");
  assert.ok(guard > 0, "handler must refuse non-catalog slugs");
  assert.ok(
    submit > guard,
    "the catalog check must run before submitWaitlist is called",
  );
});
