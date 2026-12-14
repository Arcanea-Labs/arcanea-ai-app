/**
 * Guard: every public page must resolve to an og:image.
 *
 * Next.js replaces (does not merge) the parent's `openGraph` object when a
 * page sets its own, so a page-level `openGraph` without `images` silently
 * drops the root layout's image. A layout's openGraph does NOT rescue such a
 * page. This test scans every apps/web/app/**\/page.tsx and fails, listing
 * the offenders, when a page resolves to no image. Layouts matter too: a
 * layout's `openGraph` replaces the root layout's for every page below it that
 * has no `openGraph` of its own, so an image-less layout drops the image.
 *
 * A page is COVERED when any of these hold:
 *   1. its own segment has opengraph-image.(tsx|ts|jpg|jpeg|png|gif) or
 *      twitter-image.(...);
 *   2. its source has an `openGraph` key and every block declares `images`
 *      (this includes generateMetadata, which may return several blocks);
 *   3. its source has no `openGraph` key, so it inherits the nearest ancestor
 *      layout's `openGraph` (or the root layout's), and that layout is itself
 *      covered by rule 1 or 2.
 *
 * Excluded: auth-gated routes (PROTECTED_PREFIXES below; apps/web/lib/auth/
 * protected-routes.ts does not exist) and api routes (which have no page.tsx).
 *
 * Run with: pnpm -C apps/web exec tsx --test lib/__tests__/og-image-coverage.test.ts
 */

import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { test } from "node:test";

const APP_DIR = join(__dirname, "..", "..", "app");

/** Auth-gated routes: crawlers never see these, so no og:image is needed. */
const PROTECTED_PREFIXES = [
  "/profile",
  "/onboarding",
  "/dashboard",
  "/settings",
  "/studio",
];

/**
 * Pages allowed to lack an og:image. Keep this empty or minimal; every entry
 * needs a reason. Keys are routes (route groups stripped).
 */
const ALLOW_LIST: Record<string, string> = {};

const SEGMENT_IMAGE_FILE =
  /^(opengraph|twitter)-image\.(tsx|ts|jpg|jpeg|png|gif)$/;

/** Route path for a page.tsx, e.g. app/(x)/blog/[slug]/page.tsx -> /blog/[slug]. */
function routeOf(pageFile: string): string {
  const segments = relative(APP_DIR, pageFile)
    .split(sep)
    .slice(0, -1)
    .filter((s) => !(s.startsWith("(") && s.endsWith(")")));
  return "/" + segments.join("/");
}

function isProtected(route: string): boolean {
  return PROTECTED_PREFIXES.some(
    (p) => route === p || route.startsWith(p + "/"),
  );
}

function findFiles(
  dir: string,
  names: readonly string[],
  out: string[] = [],
): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) findFiles(full, names, out);
    else if (names.includes(entry.name)) out.push(full);
  }
  return out;
}

function findPages(dir: string, out: string[] = []): string[] {
  return findFiles(dir, ["page.tsx"], out);
}

/** Brace-matched text of the value following each `openGraph:` key. */
export function openGraphBlocks(source: string): string[] {
  const blocks: string[] = [];
  const key = /\bopenGraph\s*:/g;
  let m: RegExpExecArray | null;
  while ((m = key.exec(source))) {
    let i = m.index + m[0].length;
    while (/\s/.test(source[i] ?? "")) i++;
    if (source[i] !== "{") {
      // Not an object literal (e.g. a shared variable): take the rest of the line.
      const eol = source.indexOf("\n", i);
      blocks.push(source.slice(i, eol === -1 ? undefined : eol));
      continue;
    }
    let depth = 0;
    let j = i;
    for (; j < source.length; j++) {
      if (source[j] === "{") depth++;
      else if (source[j] === "}" && --depth === 0) break;
    }
    blocks.push(source.slice(i, j + 1));
  }
  return blocks;
}

/** True when the page source resolves to an og:image through its own metadata. */
export function sourceIsCovered(source: string): boolean {
  const blocks = openGraphBlocks(source);
  if (blocks.length === 0) return true;
  return blocks.every((b) => /\bimages\b\s*[:,}]/.test(b));
}

function segmentHasImageFile(pageFile: string): boolean {
  const dir = join(pageFile, "..");
  return readdirSync(dir).some((f) => SEGMENT_IMAGE_FILE.test(f));
}

/**
 * Why a page has no image, or null when it resolves to one. A page with no
 * `openGraph` of its own inherits the nearest ancestor layout's `openGraph`,
 * so that layout is what must carry the images.
 */
export function uncoveredReason(pageFile: string): string | null {
  if (segmentHasImageFile(pageFile)) return null;
  const source = readFileSync(pageFile, "utf8");
  if (openGraphBlocks(source).length > 0) {
    return sourceIsCovered(source) ? null : "its own openGraph has no images";
  }
  let dir = join(pageFile, "..");
  for (;;) {
    const layout = join(dir, "layout.tsx");
    if (existsSync(layout)) {
      const layoutSource = readFileSync(layout, "utf8");
      if (openGraphBlocks(layoutSource).length > 0) {
        if (sourceIsCovered(layoutSource)) return null;
        if (readdirSync(dir).some((f) => SEGMENT_IMAGE_FILE.test(f)))
          return null;
        return `inherits ${relative(APP_DIR, layout).split(sep).join("/")}, whose openGraph has no images`;
      }
    }
    if (dir === APP_DIR) return null;
    dir = join(dir, "..");
  }
}

function uncoveredRoutes(): string[] {
  const uncovered: string[] = [];
  for (const file of findPages(APP_DIR)) {
    const route = routeOf(file);
    if (isProtected(route)) continue;
    const reason = uncoveredReason(file);
    if (reason) uncovered.push(`${route} (${reason})`);
  }
  return uncovered.sort();
}

test("detector: no openGraph key is covered", () => {
  assert.equal(
    sourceIsCovered(`export const metadata = { title: 'x' };`),
    true,
  );
});

test("detector: openGraph without images is uncovered", () => {
  assert.equal(
    sourceIsCovered(
      `export const metadata = { openGraph: { title: 'x', url: '/y' } };`,
    ),
    false,
  );
});

test("detector: openGraph with images is covered", () => {
  assert.equal(
    sourceIsCovered(
      `export const metadata = { openGraph: { title: 'x', images: DEFAULT_OG_IMAGES } };`,
    ),
    true,
  );
});

test("detector: one image-less block among several fails closed", () => {
  const src = `
    return { openGraph: { images: [a] } };
    return { openGraph: { title: 'b' } };`;
  assert.equal(sourceIsCovered(src), false);
});

test("app dir is found and scanned", () => {
  assert.ok(existsSync(APP_DIR));
  assert.ok(findPages(APP_DIR).length > 50, "expected many pages under app/");
});

test("every public page resolves to an og:image", () => {
  const uncovered = uncoveredRoutes().filter((r) => !(r in ALLOW_LIST));
  assert.deepEqual(
    uncovered,
    [],
    `${uncovered.length} public page(s) resolve to no og:image: the page, or the layout it ` +
      `inherits openGraph from, sets openGraph without images and has no opengraph-image/` +
      `twitter-image file. Add \`images: DEFAULT_OG_IMAGES\` (lib/og-defaults.ts) to that ` +
      `openGraph or add a segment opengraph-image:\n  ${uncovered.join("\n  ")}`,
  );
});

test("allow-list has no stale entries", () => {
  const uncovered = new Set(uncoveredRoutes());
  const stale = Object.keys(ALLOW_LIST).filter((r) => !uncovered.has(r));
  assert.deepEqual(
    stale,
    [],
    `allow-listed but already covered or missing: ${stale.join(", ")}`,
  );
});
