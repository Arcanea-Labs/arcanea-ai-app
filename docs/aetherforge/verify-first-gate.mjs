import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  linkSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const fixture = {
  "studio.html": '<script src="studio.js"></script>',
  "studio.js": "/* studio */",
  "relic.js": "/* relic */",
  "experiences.json": "{}",
  "assets/arcanea-first-gate.en.vtt": "WEBVTT\n\n",
  "assets/fjord.m4a": "0000ftyp",
  "assets/arcanea-first-gate-vertical.mp4": "0000ftyp",
  "index.html": '<link href="theme.css"><script src="./main.js"></script>',
  "theme.css": "body {background: url('./assets/gate.webp')}",
  "main.js": "throw new Error('fixture must never run')",
  "game/gate.html":
    '<a href="../index.html#collection">Return</a>' +
    '<script>canvas.toDataURL("image/png");</script>',
  "assets/gsap.min.js": "/* inert */",
  "assets/gate.webp": "RIFF0000WEBP",
  "assets/arcanea-first-gate.mp4": "0000ftyp",
};

function setup(t) {
  const root = mkdtempSync(join(tmpdir(), "first-gate-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const docs = join(root, "docs/aetherforge");
  const src = join(root, "dist");
  const parent = join(root, "apps/web/public/showcase");
  const dest = join(parent, "first-gate");
  const script = join(docs, "stage-first-gate.mjs");
  for (const dir of [docs, parent, join(src, "game"), join(src, "assets")]) {
    mkdirSync(dir, { recursive: true });
  }
  copyFileSync(join(import.meta.dirname, "stage-first-gate.mjs"), script);
  for (const [name, text] of Object.entries(fixture)) {
    writeFileSync(join(src, name), text);
  }
  const run = (...args) =>
    spawnSync(process.execPath, [script, src, ...args], { encoding: "utf8" });
  const result = run();
  assert.equal(result.status, 0, result.stderr);
  const review = JSON.parse(result.stdout);
  const stage = () => run("--stage", review.sha256);
  return { src, parent, dest, run, stage, review };
}

test("dry run enumerates the bytes without creating a directory", (t) => {
  const { review, dest } = setup(t);
  assert.equal(review.staged, false);
  assert.equal(review.manifest.length, Object.keys(fixture).length);
  assert.equal(existsSync(dest), false);
});

test("explicit digest stages each file and cannot overwrite the result", (t) => {
  const { dest, stage } = setup(t);
  const result = stage();
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).staged, true);
  for (const [name, text] of Object.entries(fixture)) {
    assert.equal(readFileSync(join(dest, name), "utf8"), text);
  }
  const index = join(dest, "index.html");
  writeFileSync(index, "preserve");
  assert.match(stage().stderr, /EEXIST/);
  assert.equal(readFileSync(index, "utf8"), "preserve");
});

test("staging refuses incomplete or unknown flags", (t) => {
  const { dest, run } = setup(t);
  assert.match(run("--stage").stderr, /Usage/);
  assert.match(run("--force").stderr, /Usage/);
  assert.equal(existsSync(dest), false);
});

const cases = [
  ["changed source", "main.js", "changed", /reviewed digest/],
  ["malformed JSON", "experiences.json", "{bad", /JSON|property name/],
  [
    "missing second film",
    "assets/arcanea-first-gate-vertical.mp4",
    null,
    /Missing file/,
  ],
  ["missing game", "game/gate.html", null, /Missing file/],
  ["empty asset", "assets/gate.webp", "", /Empty file/],
  ["wrong media", "assets/gate.webp", "oops", /Invalid WebP/],
  ["wrong film", "assets/arcanea-first-gate.mp4", "oops", /Invalid MP4/],
  ["unlisted script", "assets/extra.js", "unused", /Unexpected file/],
  ["unlisted dotfile", ".draft", "unused", /Unexpected file/],
  ["active SVG", "assets/mark.svg", "<svg><script/></svg>", /Unexpected SVG/],
  ["dangling image", "index.html", '<img src="absent.png">', /reference/],
  ["root path", "theme.css", "a{background:url(/gate.webp)}", /reference/],
  ["outside path", "index.html", '<a href="../x">Exit</a>', /reference/],
];
for (const [label, name, value, reason] of cases) {
  test("rejects " + label + " before staging", (t) => {
    const { src, stage, dest } = setup(t);
    const path = join(src, name);
    if (value === null) unlinkSync(path);
    else writeFileSync(path, value);
    const result = stage();
    assert.equal(result.status, 1);
    assert.match(result.stderr, reason);
    assert.equal(existsSync(dest), false);
  });
}

test("rejects a hard link instead of copying another file", (t) => {
  const { src, dest, stage } = setup(t);
  linkSync(join(src, "theme.css"), join(src, "assets", "extra.png"));
  assert.match(stage().stderr, /regular file/);
  assert.equal(existsSync(dest), false);
});

for (const part of ["source", "destination"]) {
  test("rejects a linked " + part + " directory", (t) => {
    const { src, parent, dest, stage } = setup(t);
    const dir = part === "source" ? join(src, "game") : parent;
    renameSync(dir, dir + "-elsewhere");
    symlinkSync(dir + "-elsewhere", dir, "junction");
    assert.match(stage().stderr, /plain directory/);
    assert.equal(existsSync(dest), false);
  });
}
