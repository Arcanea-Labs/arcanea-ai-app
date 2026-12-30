import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const web = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const root = join(web, "public", "author-studio");
const read = (name) => readFileSync(join(root, name), "utf8");
const source = JSON.parse(read("SOURCE.json"));
// Git may check text out with Windows line endings. That is not an edit.
const bytes = (name) => {
  const data = readFileSync(join(root, name));
  return /\.(?:css|html|js|json|svg|txt)$/.test(name)
    ? Buffer.from(data.toString("utf8").replaceAll("\r\n", "\n"))
    : data;
};

test("the studio is the exact copy its record names", () => {
  assert.match(source.commit, /^[0-9a-f]{40}$/);
  const present = readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) =>
      relative(root, join(entry.parentPath, entry.name)).replaceAll("\\", "/"),
    )
    .filter((name) => name !== "SOURCE.json");
  assert.deepEqual(present.sort(), Object.keys(source.files).sort());
  for (const [name, hash] of Object.entries(source.files)) {
    const actual = createHash("sha256").update(bytes(name)).digest("hex");
    assert.equal(
      actual,
      hash,
      `${name} was edited here. Change it in author-os and run the sync script.`,
    );
  }
});

test("every local link on both pages points at a file that exists", () => {
  for (const [page, base] of [
    ["index.html", "/"],
    ["app.html", "/author-studio/"],
  ]) {
    for (const [, link] of read(page).matchAll(
      /\b(?:href|src)="([^"#]+)[^"]*"/g,
    )) {
      if (/^(?:https?:|data:|mailto:)/.test(link)) continue;
      const path = new URL(link, `https://www.arcanea.ai${base}`).pathname;
      assert.ok(path.startsWith("/author-studio/"), `${page}: ${link}`);
      const file = path.slice("/author-studio/".length) || "index.html";
      assert.ok(existsSync(join(root, file)), `${page}: ${link}`);
    }
  }
});

test("the writing page cannot send a manuscript anywhere", () => {
  const policy =
    /<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(
      read("app.html"),
    )[1];
  for (const rule of [
    "default-src 'none'",
    "connect-src 'none'",
    "form-action 'none'",
    "script-src 'self'",
  ]) {
    assert.ok(
      policy
        .split(";")
        .map((part) => part.trim())
        .includes(rule),
      rule,
    );
  }
});

test("the background checker that reads the manuscript cannot reach the network", () => {
  const config = readFileSync(join(web, "next.config.js"), "utf8");
  const rule = config.slice(
    config.indexOf("source: '/author-studio/worker.js'"),
  );
  assert.match(
    rule.slice(0, 300),
    /default-src 'none'; script-src 'self'; connect-src 'none'/,
  );
  assert.ok(
    config.indexOf("source: '/author-studio/worker.js'") >
      config.indexOf("source: '/(.*)'"),
    "The narrow rule must come last",
  );
});

test("the address, the sitemap and the page agree", () => {
  assert.match(
    readFileSync(join(web, "next.config.js"), "utf8"),
    /source: '\/author-studio', destination: '\/author-studio\/index\.html'/,
  );
  assert.match(
    readFileSync(join(web, "app", "sitemap.ts"), "utf8"),
    /\$\{baseUrl\}\/author-studio`/,
  );
  assert.match(
    read("index.html"),
    /rel="canonical" href="https:\/\/www\.arcanea\.ai\/author-studio"/,
  );
});
