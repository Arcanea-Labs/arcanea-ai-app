import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import test from "node:test";

// WCAG 1.3.1 / 2.4.1: the root layout (apps/web/app/layout.tsx) owns the one
// <main id="main-content"> landmark and the "Skip to main content" target.
// Every route renders inside it, so a page-level <main> nests a second main
// landmark, and a page-level id="main-content" duplicates the skip target.

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const webRoot = path.join(repoRoot, "apps/web");
const LAYOUT = "app/layout.tsx";

// Files that still nest a <main>. Each is left for a follow-up because
// converting it here would drag in an unrelated diff:
//  - reformatted by open PRs #839 (og:image sweep) and #823 (visual elevation)
//    -> convert after they land;
//  - not Prettier-clean on main, and CI (scripts/check-changed-format.sh)
//    formats every touched file -> convert together with a format-only commit.
// Convert a file, then delete it here. This list may only shrink.
const NOT_YET_CONVERTED = new Set([
  "app/academy/courses/[slug]/page.tsx",
  "app/academy/gate-quiz/page.tsx",
  "app/academy/gates/[id]/page.tsx",
  "app/academy/gates/page.tsx",
  "app/academy/houses/page.tsx",
  "app/academy/ranks/page.tsx",
  "app/agents/grimoire/[orderId]/page.tsx",
  "app/agents/grimoire/page.tsx",
  "app/blog/42-tools-for-worldbuilders/page.tsx",
  "app/blog/[slug]/page.tsx",
  "app/blog/agent-engine-optimization/page.tsx",
  "app/blog/ai-model-arena-free-models-guide/page.tsx",
  "app/blog/loading.tsx",
  "app/blog/mcp-mythology-engine/page.tsx",
  "app/blog/page.tsx",
  "app/blog/world-engine-connected-stories/page.tsx",
  "app/books/[bookId]/about/page.tsx",
  "app/changelog/page.tsx",
  "app/chat/traces/[id]/trace-content.tsx",
  "app/chat/traces/traces-index-content.tsx",
  "app/claw/dashboard/page.tsx",
  "app/community/create/loading.tsx",
  "app/community/loading.tsx",
  "app/community/strategy/loading.tsx",
  "app/dashboard/creator/page.tsx",
  "app/developers/api/page.tsx",
  "app/discover/pages/page.tsx",
  "app/docs/api/page.tsx",
  "app/ecosystem/loading.tsx",
  "app/factions/page.tsx",
  "app/feedback/page.tsx",
  "app/gallery/[slug]/page.tsx",
  "app/gallery/forge/page.tsx",
  "app/gallery/loading.tsx",
  "app/kura/page.tsx",
  "app/library/[collection]/page.tsx",
  "app/library/codex/page.tsx",
  "app/library/graph/page.tsx",
  "app/living-lore/book/[chapter]/chapter-content.tsx",
  "app/living-lore/book/page.tsx",
  "app/living-lore/chronicle/chronicle-content.tsx",
  "app/living-lore/crew/page.tsx",
  "app/living-lore/encounter/page.tsx",
  "app/living-lore/encounters/[encounterId]/page.tsx",
  "app/living-lore/gallery/page.tsx",
  "app/living-lore/journal/page.tsx",
  "app/living-lore/page.tsx",
  "app/lore/elements/page.tsx",
  "app/lore/godbeasts/page.tsx",
  "app/lore/grimoire/[discipline]/page.tsx",
  "app/lore/grimoire/page.tsx",
  "app/lore/grimoire/spell/[id]/page.tsx",
  "app/lore/guardians/[name]/guardian-detail.tsx",
  "app/lore/guardians/page.tsx",
  "app/lore/malachar/page.tsx",
  "app/lore/page.tsx",
  "app/lore/wisdoms/page.tsx",
  "app/luminors/[id]/luminor-detail.tsx",
  "app/p/[slug]/page-reader.tsx",
  "app/pricing/loading.tsx",
  "app/projects/[id]/page.tsx",
  "app/projects/page.tsx",
  "app/records/loading.tsx",
  "app/registry/[id]/page.tsx",
  "app/registry/page.tsx",
  "app/studio/loading.tsx",
  "app/voice/dashboard/dashboard-client.tsx",
  "components/arcanea/onboarding-orchestrator.tsx",
  "components/lore/malachar/malachar-page.tsx",
  "components/studio/platform-studio-shell.tsx",
]);

async function* tsxFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* tsxFiles(full);
    else if (entry.name.endsWith(".tsx")) yield full;
  }
}

async function scan() {
  const files = [];
  for (const sub of ["app", "components"]) {
    for await (const file of tsxFiles(path.join(webRoot, sub))) {
      files.push({
        rel: path.relative(webRoot, file).split(path.sep).join("/"),
        source: await readFile(file, "utf8"),
      });
    }
  }
  return files;
}

test("the root layout owns the only <main> landmark", async () => {
  const offenders = (await scan())
    .filter(({ rel }) => rel !== LAYOUT && !NOT_YET_CONVERTED.has(rel))
    .filter(({ source }) => /<(?:motion\.)?main(?=[\s>])/.test(source))
    .map(({ rel }) => rel);
  assert.deepEqual(
    offenders,
    [],
    "page/component renders a nested <main>; use <div> (layout.tsx owns <main>)",
  );
});

test("pending list only names files that still need converting", async () => {
  const files = new Map((await scan()).map(({ rel, source }) => [rel, source]));
  for (const rel of NOT_YET_CONVERTED) {
    assert.ok(
      files.has(rel),
      `${rel} no longer exists; remove it from the list`,
    );
    assert.match(
      files.get(rel),
      /<(?:motion\.)?main(?=[\s>])/,
      `${rel} is converted; remove it from NOT_YET_CONVERTED`,
    );
  }
});

test("#main-content is defined once, on the focusable layout <main>", async () => {
  const files = await scan();
  const owners = files
    .filter(({ source }) => /id=["'{]\s*["']?main-content["']?/.test(source))
    .map(({ rel }) => rel);
  assert.deepEqual(owners, [LAYOUT]);

  const layout = files.find(({ rel }) => rel === LAYOUT).source;
  const main = layout.match(/<main\b[^>]*>/s)?.[0] ?? "";
  assert.match(main, /id="main-content"/);
  assert.match(main, /tabIndex=\{-1\}/, "skip target must accept focus");
  assert.match(layout, /href="#main-content"/);
  assert.ok(
    layout.indexOf('href="#main-content"') < layout.indexOf("<Navbar"),
    "skip link must precede the navbar in tab order",
  );
});

test("Book of Arcanea skip link and reading progress target its own content", async () => {
  const page = await readFile(
    path.join(webRoot, "app/library/book-of-arcanea/page.tsx"),
    "utf8",
  );
  const progress = await readFile(
    path.join(webRoot, "app/library/book-of-arcanea/reading-progress.tsx"),
    "utf8",
  );
  assert.match(page, /id="book-content"/);
  assert.doesNotMatch(page, /href="#main-content"/);
  assert.match(progress, /getElementById\(["']book-content["']\)/);
});
