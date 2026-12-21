import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = join(__dirname, "../..");
const PAGE_PATH = join(WEB_ROOT, "app/page.tsx");
const LAYOUT_PATH = join(WEB_ROOT, "app/layout.tsx");
const LLMS_PATH = join(WEB_ROOT, "app/llms.txt/route.ts");
const LLMS_HUBS_PATH = join(WEB_ROOT, "app/llms.txt/hubs.ts");

const page = readFileSync(PAGE_PATH, "utf8");
const layout = readFileSync(LAYOUT_PATH, "utf8");
const llmsRoute = readFileSync(LLMS_PATH, "utf8");
const llms = `${llmsRoute}\n${readFileSync(LLMS_HUBS_PATH, "utf8")}`;

function literalField(source, field) {
  const m = source.match(new RegExp(`${field}:\\s*"((?:[^"\\\\]|\\\\.)*)"`));
  assert.ok(m, `expected ${field} string literal`);
  return m[1];
}

function resolveTarget(path) {
  if (path === "/" || path === "") {
    return existsSync(join(WEB_ROOT, "app/page.tsx"));
  }
  if (path === "/sitemap.xml") {
    return existsSync(join(WEB_ROOT, "app/sitemap.ts"));
  }
  if (existsSync(join(WEB_ROOT, "public", path))) return true;
  const segments = path.replace(/^\//, "").split("/").filter(Boolean);
  const walk = (dir, index) => {
    if (index === segments.length) {
      return (
        existsSync(join(dir, "page.tsx")) || existsSync(join(dir, "route.ts"))
      );
    }
    if (!existsSync(dir) || !statSync(dir).isDirectory()) return false;
    const exact = join(dir, segments[index]);
    if (
      existsSync(exact) &&
      statSync(exact).isDirectory() &&
      walk(exact, index + 1)
    ) {
      return true;
    }
    // Match a dynamic route folder such as [slug] or [audience].
    return readdirSync(dir).some((entry) => {
      if (!/^\[.+\]$/.test(entry)) return false;
      const dynamic = join(dir, entry);
      return statSync(dynamic).isDirectory() && walk(dynamic, index + 1);
    });
  };
  return walk(join(WEB_ROOT, "app"), 0);
}

describe("homepage server-rendered answer block", () => {
  it("renders a ~60-word answer section from the server component", () => {
    assert.doesNotMatch(page.slice(0, 200), /^\s*["']use client["']/);
    const body = literalField(page, "body");
    const words = body.trim().split(/\s+/).length;
    assert.ok(
      words >= 45 && words <= 75,
      `answer body is ${words} words; expected about 60`,
    );
    assert.match(page, /aria-labelledby="what-is-arcanea"/);
    assert.match(page, /id="what-is-arcanea"/);
    assert.match(page, /What is Arcanea/);
    assert.match(body, /creative multiverse/);
    for (const href of ["/worlds", "/library", "/academy"]) {
      assert.match(page, new RegExp(`href: "${href}"`));
    }
    // Copy stays on existing brand statements: no invented counts.
    assert.doesNotMatch(body, /\d/);
  });

  it("places the answer before the client homepage, outside Suspense", () => {
    const answerIndex = page.indexOf("<HomeAnswer />");
    const suspenseIndex = page.indexOf("<Suspense");
    assert.ok(answerIndex > 0, "HomeAnswer must be rendered");
    assert.ok(suspenseIndex > 0, "Suspense boundary must remain");
    assert.ok(
      answerIndex < suspenseIndex,
      "HomeAnswer must render before and outside the homepage Suspense boundary",
    );
    assert.match(page, /V3Content as HomeContent/);
  });
});

describe("homepage entity graph", () => {
  it("emits Organization, WebSite and Person with real name and url", () => {
    assert.match(page, /"@type": "WebSite"/);
    assert.match(page, /"@type": "Organization"/);
    assert.match(page, /"@type": "Person"/);
    assert.match(page, /const SITE_URL = "https:\/\/www\.arcanea\.ai"/);
    assert.match(
      page,
      /const FOUNDER_ID = "https:\/\/www\.frankx\.ai\/#frank-riemer"/,
    );
    assert.match(page, /"@id": `\$\{SITE_URL\}\/#website`/);
    assert.match(page, /"@id": `\$\{SITE_URL\}\/#organization`/);
    assert.match(page, /name: "Frank Riemer"/);
    assert.match(page, /url: "https:\/\/www\.frankx\.ai"/);
    assert.match(
      page,
      /worksFor: \{ "@id": `\$\{SITE_URL\}\/#organization` \}/,
    );
  });

  it("shares the organization @id with the root layout WebApplication graph", () => {
    assert.match(
      layout,
      /"@id": "https:\/\/www\.arcanea\.ai\/#organization"/,
    );
    assert.match(
      layout,
      /"@id": "https:\/\/www\.frankx\.ai\/#frank-riemer"/,
    );
  });
});

describe("/llms.txt hub map", () => {
  it("names the real hub families instead of a short template", () => {
    const entries = llms.match(/^\s+title: "/gm) ?? [];
    assert.ok(
      entries.length >= 60,
      `expected a hub map with 60+ entries, found ${entries.length}`,
    );
    const hubs = [
      "/worlds",
      "/library",
      "/lore",
      "/academy",
      "/constellation",
      "/living-lore",
      "/shop",
      "/docs/mcp",
      "/sitemap.xml",
      "/agents.md",
    ];
    for (const hub of hubs) {
      const escaped = hub.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      assert.match(
        llms,
        new RegExp(`path: "${escaped}"`),
        `missing hub ${hub}`,
      );
    }
  });

  it("states that llms.txt is a documentation convention, not a Google ranking signal", () => {
    assert.match(llmsRoute, /documentation convention/);
    assert.match(llmsRoute, /not a Google ranking signal/);
    assert.match(
      llmsRoute,
      /\/sitemap\.xml is the full published-URL inventory/,
    );
  });

  it("only links literal paths that exist in the app", () => {
    const paths = [...llms.matchAll(/^\s+path: "([^"]+)"/gm)].map((m) => m[1]);
    assert.ok(paths.length > 0);
    for (const path of paths) {
      if (/^https:\/\//.test(path)) continue;
      assert.ok(resolveTarget(path), `llms.txt links unknown path ${path}`);
    }
  });
});
