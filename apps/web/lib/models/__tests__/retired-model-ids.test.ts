import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { test } from "node:test";

/**
 * Fail-closed guard for issue #780: model IDs the vendors have retired (or
 * shut down and now silently reroute) must not appear in production paths.
 * Source of truth for the dates: each vendor's deprecation page, checked
 * 2026-12-14. Only RETIRED / shut-down rows belong here; merely deprecated IDs
 * (gpt-4o, gemini-2.5-flash-image, claude-opus-4-5-*) are tracked elsewhere.
 */
export const RETIRED_MODEL_IDS: readonly string[] = [
  // Anthropic: retired, requests return 404
  "claude-sonnet-4-5",
  "claude-sonnet-4-5-20250929",
  "claude-sonnet-4.5",
  "claude-sonnet-4-20250514",
  "claude-3-7-sonnet-20250219",
  "claude-3-5-haiku-20241022",
  "claude-3-haiku-20240307",
  // Google: shut down, endpoint auto-routes to a different model
  "gemini-2.5-flash",
  "gemini-2.5-pro",
  "gemini-2.0-flash",
  "gemini-2.0-flash-001",
  "gemini-2.5-flash-image-preview", // shut down 2026-01-15
  "gemini-3.1-flash-image-preview", // shut down 2026-06-25; stable code is gemini-3.1-flash-image
  // OpenAI: shut down 2026-12-11
  "gpt-5-mini",
  "gpt-5-nano",
  "gpt-5",
  "gpt-5-pro",
  "o3-pro",
];

const REPO_ROOT = resolve(__dirname, "../../../../..");

/** Roots scanned, relative to the repo root. */
const SCAN_ROOTS = [
  "apps/web/app",
  "apps/web/components",
  "apps/web/lib",
  ".arcanea/config",
  ".github/workflows",
];
const PACKAGES_DIR = "packages";

const SCANNED_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".json",
  ".yaml",
  ".yml",
]);
const SKIPPED_DIRS = new Set([
  "node_modules",
  ".next",
  "dist",
  "build",
  "__tests__",
  "tests",
]);
const SELF = "retired-model-ids.test.ts";

/**
 * Files allowed to keep a retired ID, each with the reason. models-data.ts is a
 * model-comparison catalog whose entries carry benchmark and price figures for
 * the old model; replacing the ID without the owner's new figures would invent
 * data, so it is flagged on #780 for the routing-matrix owner instead.
 */
const ALLOWED_FILES = new Set(["apps/web/lib/models-data.ts"]);

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Whole-token match: the ID may not sit inside a longer model ID. A slash,
 * colon, quote, space or line edge is a boundary, so `google/gemini-2.5-flash`
 * and `models/gemini-2.5-flash:generateContent` match while
 * `gemini-2.5-flash-lite` and `gpt-5.2-pro` do not.
 */
export function buildRetiredPattern(ids: readonly string[]): RegExp {
  const alternation = [...ids]
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join("|");
  return new RegExp(
    `(?<![A-Za-z0-9._-])(?:${alternation})(?![A-Za-z0-9._-])`,
    "g",
  );
}

function walk(dir: string, out: string[]): void {
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return;
  }
  for (const name of entries) {
    if (SKIPPED_DIRS.has(name) || name === SELF) continue;
    const full = join(dir, name);
    const stats = statSync(full);
    if (stats.isDirectory()) {
      walk(full, out);
    } else if (SCANNED_EXTENSIONS.has(name.slice(name.lastIndexOf(".")))) {
      out.push(full);
    }
  }
}

function collectFiles(): string[] {
  const files: string[] = [];
  for (const root of SCAN_ROOTS) walk(join(REPO_ROOT, root), files);
  const packagesDir = join(REPO_ROOT, PACKAGES_DIR);
  for (const pkg of readdirSync(packagesDir)) {
    walk(join(packagesDir, pkg, "src"), files);
  }
  return files;
}

test("pattern matches whole tokens and gateway slugs only", () => {
  const pattern = buildRetiredPattern(RETIRED_MODEL_IDS);
  const hits = (text: string) => text.match(pattern) ?? [];
  assert.deepEqual(hits('google("gemini-2.5-flash")'), ["gemini-2.5-flash"]);
  assert.deepEqual(hits("google/gemini-2.5-flash"), ["gemini-2.5-flash"]);
  assert.deepEqual(hits("anthropic/claude-sonnet-4.5"), ["claude-sonnet-4.5"]);
  assert.deepEqual(hits("models/gemini-2.5-pro:generateContent"), [
    "gemini-2.5-pro",
  ]);
  assert.deepEqual(hits("claude-sonnet-4-5-20250929"), [
    "claude-sonnet-4-5-20250929",
  ]);
  assert.deepEqual(hits("model: gpt-5"), ["gpt-5"]);
  assert.deepEqual(hits("gemini-2.5-flash-lite"), []);
  assert.deepEqual(hits("gemini-2.5-flash-image"), []);
  assert.deepEqual(hits("gemini-3.1-flash-image"), []);
  assert.deepEqual(hits("google/gemini-3.1-flash-image-preview"), [
    "gemini-3.1-flash-image-preview",
  ]);
  assert.deepEqual(hits("gpt-5.2-pro"), []);
  assert.deepEqual(hits("openai/gpt-5-image"), []);
  assert.deepEqual(hits("claude-sonnet-5-5"), []);
});

test("no retired model ID appears in production source or config", () => {
  const pattern = buildRetiredPattern(RETIRED_MODEL_IDS);
  const files = collectFiles();
  assert.ok(files.length > 100, `scan looks empty (${files.length} files)`);

  const offenders: string[] = [];
  for (const file of files) {
    const lines = readFileSync(file, "utf8").split(/\r?\n/);
    lines.forEach((line, index) => {
      pattern.lastIndex = 0;
      const found = line.match(pattern);
      if (found) {
        const rel = relative(REPO_ROOT, file).split(sep).join("/");
        if (ALLOWED_FILES.has(rel)) return;
        offenders.push(
          `${rel}:${index + 1}  ${[...new Set(found)].join(", ")}`,
        );
      }
    });
  }

  assert.equal(
    offenders.length,
    0,
    `Retired model IDs found. Import the defaults from lib/gateway/defaults.ts ` +
      `instead of pinning an ID:\n${offenders.join("\n")}`,
  );
});
