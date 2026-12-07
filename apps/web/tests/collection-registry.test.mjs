import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { describe, test } from "node:test";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (
      specifier.startsWith(".") &&
      !/\.[cm]?[jt]sx?$|\.json$/.test(specifier) &&
      context.parentURL?.startsWith("file:")
    ) {
      const base = path.resolve(
        path.dirname(fileURLToPath(context.parentURL)),
        specifier,
      );
      for (const ext of [".ts", ".tsx"]) {
        if (statSync(base + ext, { throwIfNoEntry: false })?.isFile()) {
          return nextResolve(pathToFileURL(base + ext).href, context);
        }
      }
    }
    return nextResolve(specifier, context);
  },
});

const {
  ARCANEA_COLLECTION_REGISTRY,
  buildCollectionJsonLd,
  getAdjacentWorks,
  getArcaneaCollection,
  getCollectionNavSummary,
} = await import("../lib/gallery/collection-registry.ts");

describe("Arcanea unified collection registry (arcanea.collection_registry.v1)", () => {
  test("registers all Genesis Season collections with unique canonical paths and descriptive alt text", () => {
    assert.ok(ARCANEA_COLLECTION_REGISTRY.length >= 4);
    const canonicals = new Set();

    for (const collection of ARCANEA_COLLECTION_REGISTRY) {
      assert.equal(collection.schemaVersion, "arcanea.collection_registry.v1");
      assert.ok(collection.canonicalPath.startsWith("/gallery/"));
      assert.ok(
        !canonicals.has(collection.canonicalPath),
        `duplicate canonicalPath: ${collection.canonicalPath}`,
      );
      canonicals.add(collection.canonicalPath);
      assert.ok(collection.works.length >= 1);

      for (const work of collection.works) {
        assert.ok(
          work.image.alt.trim().length >= 20,
          `${collection.slug}/${work.slug}: descriptive alt text missing`,
        );
        assert.ok(work.image.width > 0 && work.image.height > 0);
        assert.ok(work.href.startsWith("/gallery/"));
      }
    }
  });

  test("the-ascent exposes all 10 Guardian portraits ordered 1..10 with valid JSON-LD", () => {
    const ascent = getArcaneaCollection("the-ascent");
    assert.ok(ascent);
    assert.equal(ascent.works.length, 10);
    assert.deepEqual(
      ascent.works.map((w) => w.order),
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    );

    const jsonLd = buildCollectionJsonLd(ascent);
    assert.equal(jsonLd["@type"], "CollectionPage");
    assert.equal(jsonLd.mainEntity.numberOfItems, 10);
    assert.equal(jsonLd.mainEntity.hasPart.length, 10);
    assert.equal(
      jsonLd.mainEntity.hasPart[0].url,
      "https://www.arcanea.ai/gallery/the-ascent/lyssandria",
    );
    assert.equal(
      jsonLd.mainEntity.hasPart[9].url,
      "https://www.arcanea.ai/gallery/the-ascent/shinkami",
    );
  });

  test("nav summary and circular lightbox traversal expose visualRevision and adjacent works", () => {
    const summary = getCollectionNavSummary();
    assert.equal(summary.length, ARCANEA_COLLECTION_REGISTRY.length);
    for (const item of summary) {
      assert.ok(item.workCount >= 1);
      assert.match(
        item.visualRevision,
        /^v\d+@arcanea|^v\d+@\d{4}-\d{2}-\d{2}-arcanea-/,
      );
    }

    const ascent = getArcaneaCollection("the-ascent");
    assert.ok(ascent);
    const first = getAdjacentWorks(ascent, "lyssandria");
    assert.ok(first);
    assert.equal(first.index, 0);
    assert.equal(first.previous.slug, "shinkami");
    assert.equal(first.next.slug, "leyla");

    const last = getAdjacentWorks(ascent, "shinkami");
    assert.ok(last);
    assert.equal(last.index, 9);
    assert.equal(last.next.slug, "lyssandria");
  });
});
