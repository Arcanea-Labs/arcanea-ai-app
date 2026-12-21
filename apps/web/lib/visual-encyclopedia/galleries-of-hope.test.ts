import { test } from "node:test";
import assert from "node:assert/strict";
import {
  GALLERIES_OF_HOPE,
  HOPE_BIOTOPE_BY_ID,
  editionLabel,
  filterHopeCharacters,
  hopeOffer,
  isGalleriesOfHopeVisible,
  isHopeStructureValid,
  type HopeCollection,
} from "./galleries-of-hope";

const clone = (): HopeCollection => structuredClone(GALLERIES_OF_HOPE);
const GUARDIANS = [
  "lyssandria",
  "leyla",
  "draconia",
  "maylinn",
  "alera",
  "lyria",
  "aiyami",
  "elara",
  "ino",
  "shinkami",
  "laeylinn",
  "malachar",
  "lumina",
  "nero",
];

test("collection is structurally valid with 12 characters in 6 biotopes", () => {
  assert.equal(isHopeStructureValid(GALLERIES_OF_HOPE), true);
  const kinds = new Set(GALLERIES_OF_HOPE.characters.map((c) => c.kind));
  for (const k of [
    "Inhabitant",
    "Robot",
    "Morphmachine",
    "Superhero",
    "Animal",
    "Companion",
    "Cyborg",
  ])
    assert.ok(kinds.has(k as never), `missing kind ${k}`);
  const elements = new Set(GALLERIES_OF_HOPE.biotopes.map((b) => b.element));
  assert.equal(elements.size, 6);
});

test("no character reuses a locked canon name", () => {
  for (const c of GALLERIES_OF_HOPE.characters) {
    const hay = `${c.name} ${c.slug}`.toLowerCase();
    for (const g of GUARDIANS)
      assert.equal(hay.includes(g), false, `${c.name} reuses ${g}`);
  }
});

test("draft preview is visible off production and hidden on production", () => {
  assert.equal(isGalleriesOfHopeVisible(GALLERIES_OF_HOPE, undefined), true);
  assert.equal(isGalleriesOfHopeVisible(GALLERIES_OF_HOPE, "preview"), true);
  assert.equal(
    isGalleriesOfHopeVisible(GALLERIES_OF_HOPE, "production"),
    false,
  );
});

test("a generated image without verified approval is never visible", () => {
  const c = clone();
  c.characters[0].generationState = "generated";
  assert.equal(isGalleriesOfHopeVisible(c, "preview"), false);
  c.characters[0].asset = {
    url: "https://evil.example.com/a.webp",
    width: 100,
    height: 100,
    bytes: 1,
    sha256: "a".repeat(64),
    masterSha256: "b".repeat(64),
    promptSha256: "c".repeat(64),
    generator: "test",
    generatorVersion: "1",
    generatedOn: "2026-12-20",
    deliveryState: "verified",
    reviewState: "release-approved",
    approval: {
      reviewer: "r",
      authorizationRef: "x",
      masterSha256: "b".repeat(64),
      renditionSha256: "a".repeat(64),
    },
  };
  assert.equal(isGalleriesOfHopeVisible(c, "preview"), false);
  c.characters[0].asset.url = `https://x.public.blob.vercel-storage.com/arcanea/galleries-of-hope/${"a".repeat(64)}.webp`;
  assert.equal(isGalleriesOfHopeVisible(c, "preview"), true);
});

test("published production requires public visibility and no price is set", () => {
  const c = clone();
  c.releaseState = "published";
  assert.equal(isGalleriesOfHopeVisible(c, "production"), false);
  c.visibility = "public";
  assert.equal(isGalleriesOfHopeVisible(c, "production"), true);
  for (const ch of c.characters) {
    const offer = hopeOffer(c, ch);
    assert.equal(offer.status, "not-for-sale");
    assert.equal(offer.priceMinor, null);
  }
});

test("editions, biotope lookup and filtering", () => {
  assert.equal(editionLabel(GALLERIES_OF_HOPE, "keystone"), "1 of 1");
  assert.equal(editionLabel(GALLERIES_OF_HOPE, "folio"), "Edition of 100");
  assert.ok(HOPE_BIOTOPE_BY_ID.get("tidemarket"));
  assert.equal(
    filterHopeCharacters(GALLERIES_OF_HOPE.characters, "", "Animal").length,
    2,
  );
  assert.equal(
    filterHopeCharacters(GALLERIES_OF_HOPE.characters, "octopus", "all").length,
    1,
  );
});
