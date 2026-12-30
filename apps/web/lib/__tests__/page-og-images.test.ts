/**
 * Static regression test: pages that set their own `openGraph` must also set
 * `openGraph.images`, because Next.js replaces (not merges) the root layout's
 * openGraph object. /pricing and /academy shipped without og:image for this
 * reason.
 *
 * Run with: pnpm --dir apps/web exec tsx --test lib/__tests__/page-og-images.test.ts
 */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const APP_DIR = join(__dirname, "..", "..", "app");

function readPage(route: string): string {
  return readFileSync(join(APP_DIR, route, "page.tsx"), "utf8");
}

/** Returns the source of the `openGraph: { ... }` block, brace-matched. */
function openGraphBlock(source: string): string {
  const start = source.indexOf("openGraph:");
  assert.notEqual(start, -1, "page must declare openGraph");
  const open = source.indexOf("{", start);
  let depth = 0;
  for (let i = open; i < source.length; i++) {
    if (source[i] === "{") depth++;
    if (source[i] === "}" && --depth === 0) return source.slice(open, i + 1);
  }
  throw new Error("unbalanced openGraph block");
}

for (const route of ["pricing", "academy"]) {
  test(`/${route} openGraph declares images`, () => {
    assert.match(openGraphBlock(readPage(route)), /\bimages\s*:/);
  });

  test(`/${route} declares twitter images`, () => {
    assert.match(readPage(route), /twitter:\s*\{[^}]*images\s*:/s);
  });
}

test("/pricing uses the site default image and /academy its own", () => {
  assert.match(readPage("pricing"), /images:\s*DEFAULT_OG_IMAGES/);
  assert.match(readPage("academy"), /images:\s*ACADEMY_OG_IMAGES/);
});
