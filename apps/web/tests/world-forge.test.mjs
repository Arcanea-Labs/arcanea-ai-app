import { test } from "node:test";
import assert from "node:assert/strict";
import {
  examples,
  snapshot,
  validate,
  keys,
} from "../app/studios/character/bible.ts";
import { readFileSync, existsSync } from "node:fs";
test("both teaching examples round trip with their sources and scene", () => {
  for (const example of examples) {
    const raw = JSON.stringify(snapshot(example));
    const copy = validate(JSON.parse(raw));
    assert.deepEqual(copy, example);
    assert.ok(snapshot(copy).document.includes(example.source));
    assert.ok(snapshot(copy).document.includes(example.voice));
  }
});
test("reject incomplete and incompatible files", () => {
  const original = snapshot(examples[0]);
  for (const key of keys)
    for (const value of ["   ", null, [], "x".repeat(801)])
      assert.throws(() =>
        validate({
          ...original,
          character: { ...original.character, [key]: value },
        }),
      );
  assert.throws(() => validate({ ...original, schema: "other" }));
});
test("derived text cannot replace the original character", () => {
  const first = snapshot(examples[0]);
  const imported = validate({ ...first, document: "override" });
  assert.equal(snapshot(imported).document, first.document);
  const edited = snapshot({ ...imported, name: "Riva" });
  assert.notEqual(edited.character.name, first.character.name);
  assert.match(edited.document, /Riva/);
});
test("all stage and studio art exists", () => {
  const root = new URL("../", import.meta.url);
  const src = readFileSync(new URL("app/studios/chapters.tsx", root), "utf8");
  for (const match of src.matchAll(/art\("([a-z-]+)"\)/g))
    assert.ok(
      existsSync(
        new URL("public/images/weight-of-wonders/" + match[1] + ".webp", root),
      ),
    );
  for (const path of [
    "glassroot-hunger",
    "storm-orchard",
    "brine-tribunal",
    "vesrane",
  ])
    assert.ok(
      existsSync(
        new URL("public/images/weight-of-wonders/" + path + ".webp", root),
      ),
    );
});
