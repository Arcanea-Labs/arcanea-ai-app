// Local, review-only staging for #812. No calls from CI or the web build.
import { createHash } from "node:crypto";
import {
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmdirSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { join, posix, resolve } from "node:path";

const required = [
  "index.html",
  "theme.css",
  "main.js",
  "studio.html",
  "studio.js",
  "experiences.json",
  "relic.js",
  "assets/fjord.m4a",
  "assets/arcanea-first-gate-vertical.mp4",
  "game/gate.html",
  "assets/gsap.min.js",
  "assets/gate.webp",
  "assets/arcanea-first-gate.mp4",
];
const allowed = new Set([
  ...required,
  "manifest.webmanifest",
  "sw.js",
  "assets/arcanea-first-gate.en.vtt",
  "assets/arcanea-first-gate-description.en.vtt",
  "assets/mark.svg",
  "assets/wordmark.svg",
]);
const media = /^assets\/[A-Za-z0-9][A-Za-z0-9_-]{0,80}\.(webp|png|jpg|mp4|glb|woff2?)$/;
const license = /^assets\/[A-Za-z0-9_-]+-LICENSE\.txt$/;
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");

function check(ok, message) {
  if (!ok) throw new Error(message);
}

// Check simple, quoted URL forms used by this export. The browser test
// remains essential for computed URLs, JS navigation and embedded content.
function checkReferences(files, name, bytes) {
  if (name.endsWith(".webmanifest") || name.endsWith(".json")) {
    JSON.parse(bytes.toString());
  }
  if (name.endsWith(".vtt")) {
    check(/^WEBVTT\b/.test(bytes.toString()), "Invalid captions: " + name);
  }
  if (name.endsWith(".webp")) {
    check(
      bytes.toString("ascii", 0, 4) === "RIFF" &&
        bytes.toString("ascii", 8, 12) === "WEBP",
      "Invalid WebP signature: " + name,
    );
  }
  if (/\.(mp4|m4a)$/.test(name)) {
    check(
      bytes.toString("ascii", 4, 8) === "ftyp",
      "Invalid MP4/M4A signature: " + name,
    );
  }
  if (name.endsWith(".svg")) {
    const svg = bytes.toString();
    check(
      /^<svg\b/i.test(svg) &&
        !/<(?:script|foreignObject|iframe|style)\b|<!|\bon\w+\s*=|href\s*=/i.test(svg),
      "Unexpected SVG content: " + name,
    );
  }
  if (!/\.(html|css)$/.test(name)) return;
  const text = bytes
    .toString()
    .replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, "$1");
  check(!/<base\b/i.test(text), "Unexpected base URL in " + name);
  const links = [
    ...text.matchAll(/\b(?:src|poster|href)\s*=\s*["']([^"']+)["']/gi),
    ...text.matchAll(/\burl\(\s*["']?([^)'"]+)["']?\s*\)/gi),
  ];
  for (const [, url] of links) {
    if (/^(?:#|https:\/\/|mailto:|data:)/i.test(url)) continue;
    const target = url.split(/[?#]/)[0];
    const relative = posix.join(posix.dirname(name), target);
    check(
      !target.startsWith("/") && files.has(relative),
      "Missing or non-relative reference in " + name + ": " + url,
    );
  }
}

function inspect(source) {
  const files = new Map();
  const names = new Set();
  let total = 0;
  function collect(dir) {
    const path = join(source, dir);
    check(lstatSync(path).isDirectory(), "Expected plain directory: " + path);
    for (const part of readdirSync(path).sort()) {
      const name = posix.join(dir, part);
      if (name === "assets" || name === "game") {
        collect(name);
        continue;
      }
      check(
        allowed.has(name) || media.test(name) || license.test(name),
        "Unexpected file: " + name,
      );
      const key = name.toLowerCase();
      check(!names.has(key), "Ambiguous name: " + name);
      names.add(key);
      const file = join(source, name);
      const stat = lstatSync(file);
      check(stat.isFile() && stat.nlink === 1, "Expected regular file: " + name);
      total += stat.size;
      check(
        stat.size > 0 && files.size < 100 && total <= 64 * 1024 * 1024,
        "Empty file or export limit exceeded: " + name,
      );
      const bytes = readFileSync(file);
      check(bytes.length === stat.size, "File changed during scan: " + name);
      files.set(name, bytes);
    }
  }
  collect("");
  for (const name of required) check(files.has(name), "Missing file: " + name);
  for (const [name, bytes] of files) checkReferences(files, name, bytes);
  return files;
}

function stage(files) {
  let parent = resolve(import.meta.dirname, "../..");
  for (const part of ["apps", "web", "public", "showcase"]) {
    parent = join(parent, part);
    check(lstatSync(parent).isDirectory(), "Expected plain directory: " + parent);
  }
  const target = join(parent, "first-gate");
  // Exclusive, including when a previous export is empty.
  mkdirSync(target);
  const undo = [() => rmdirSync(target)];
  try {
    for (const child of ["assets", "game"]) {
      const dir = join(target, child);
      mkdirSync(dir);
      undo.push(() => rmdirSync(dir));
    }
    const names = [...files.keys()].filter((name) => name !== "index.html");
    for (const name of [...names, "index.html"]) {
      const path = join(target, name);
      writeFileSync(path, files.get(name), { flag: "wx" });
      undo.push(() => unlinkSync(path));
      check(readFileSync(path).equals(files.get(name)), "Copy mismatch: " + name);
    }
  } catch (error) {
    for (const clean of undo.reverse()) {
      try {
        clean();
      } catch {
        console.error("Inspect incomplete staging directory:", target);
      }
    }
    throw error;
  }
}

try {
  const [source, flag, digest, ...extra] = process.argv.slice(2);
  check(
    source &&
      !source.startsWith("-") &&
      !extra.length &&
      (flag === undefined ||
        (flag === "--stage" && /^[a-f0-9]{64}$/.test(digest ?? ""))),
    "Usage: node docs/aetherforge/stage-first-gate.mjs DIST [--stage SHA256]",
  );
  check(
    lstatSync(resolve(source)).isDirectory(),
    "Expected plain source directory",
  );
  const files = inspect(realpathSync(source));
  const manifest = [...files.keys()]
    .sort()
    .map((name) => ({
      name,
      bytes: files.get(name).length,
      sha256: hash(files.get(name)),
    }));
  const sha256 = hash(JSON.stringify(manifest));
  if (flag) {
    check(digest === sha256, "Export differs from the reviewed digest");
    stage(files);
  }
  console.log(
    JSON.stringify({ staged: Boolean(flag), sha256, manifest }, null, 2),
  );
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
