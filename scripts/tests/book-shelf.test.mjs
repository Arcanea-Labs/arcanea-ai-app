import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import { checkShelf, readManifestScalar } from "../lib/book-shelf.mjs";

function fixture(dirs) {
  const root = mkdtempSync(join(tmpdir(), "book-shelf-"));
  for (const [slug, manifest] of Object.entries(dirs)) {
    mkdirSync(join(root, slug));
    if (manifest !== null)
      writeFileSync(join(root, slug, "book.yaml"), manifest);
  }
  mkdirSync(join(root, ".obsidian"));
  return root;
}

const entry = (slug, over = {}) => ({
  slug,
  kind: "work",
  reader_layer: "story",
  tier: "unruled",
  ...over,
});

test("a directory missing from the shelf fails", () => {
  const root = fixture({ alpha: null, beta: null });
  const result = checkShelf(root, { works: [entry("alpha")] });
  assert.deepEqual(result.errors, [
    "beta: directory under book/ is not on the shelf",
  ]);
});

test("a shelf entry with no directory fails, dot directories are ignored", () => {
  const root = fixture({ alpha: null });
  const result = checkShelf(root, { works: [entry("alpha"), entry("ghost")] });
  assert.deepEqual(result.errors, [
    "ghost: on the shelf but book/ghost/ does not exist",
  ]);
});

test("shelf tier must repeat the book.yaml tier", () => {
  const root = fixture({
    alpha: "title: A\ntier: featured\nvisibility: private\n",
  });
  assert.match(
    checkShelf(root, { works: [entry("alpha", { tier: "canon" })] }).errors[0],
    /disagrees with book\.yaml tier "featured"/,
  );
  assert.deepEqual(
    checkShelf(root, { works: [entry("alpha", { tier: "featured" })] }).errors,
    [],
  );
});

test("a public work with no tier ruling warns but does not fail", () => {
  const root = fixture({ alpha: "title: A\nvisibility: public\n" });
  const result = checkShelf(root, { works: [entry("alpha")] });
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.warnings, ["alpha: public with no tier ruling"]);
});

test("invalid enum values and duplicates fail", () => {
  const root = fixture({ alpha: null });
  const result = checkShelf(root, {
    works: [entry("alpha", { kind: "novel" }), entry("alpha")],
  });
  assert.ok(result.errors.includes("alpha: listed more than once"));
  assert.ok(result.errors.includes('alpha: invalid kind "novel"'));
});

test("manifest scalars are read only at column zero", () => {
  const raw =
    'title: "A"\nnotes: |\n  tier: canon inside prose\ntier: community # ruled\n';
  assert.equal(readManifestScalar(raw, "tier"), "community");
  assert.equal(readManifestScalar(raw, "visibility"), null);
});
