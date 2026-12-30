// Copies Arcanea Author Studio from its own repository into public/author-studio.
// The source is github.com/frankxai/author-os. Never edit the copy: change the source, then run
//   node apps/web/scripts/sync-author-studio.mjs <path to an author-os checkout> [commit]
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const [source, ref = "HEAD"] = process.argv.slice(2);
if (!source) throw new Error("Give the path to an author-os checkout.");
const git = (...args) =>
  execFileSync("git", ["-C", source, ...args], { maxBuffer: 64e6 });
const out = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "public",
  "author-studio",
);
const commit = git("rev-parse", `${ref}^{commit}`).toString().trim();
const names = git("ls-tree", "-r", "-z", "--name-only", commit, "--", "studio")
  .toString()
  .split("\0")
  .filter(Boolean);

// The landing page is served at /author-studio without a final slash, where "app.html" would mean
// "/app.html". Its own links therefore carry the full path. Every other file sits in its folder.
const absolute = (html) =>
  html.replace(
    /\b(href|src)="(?!https?:|#|\/|data:|mailto:)([^"]+)"/g,
    '$1="/author-studio/$2"',
  );

if (!names.includes("studio/index.html") || !names.includes("studio/app.html"))
  throw new Error(
    `Commit ${commit.slice(0, 7)} has no studio. Nothing was changed.`,
  );
// Read before deleting, so a commit without a licence also changes nothing.
const licence = git("show", `${commit}:LICENSE`);
rmSync(out, { recursive: true, force: true });
const files = {};
for (const name of names) {
  const path = name.slice("studio/".length);
  let bytes = git("show", `${commit}:${name}`);
  if (path === "index.html")
    bytes = Buffer.from(absolute(bytes.toString("utf8")));
  mkdirSync(dirname(join(out, path)), { recursive: true });
  writeFileSync(join(out, path), bytes);
  files[path] = createHash("sha256").update(bytes).digest("hex");
}
writeFileSync(join(out, "LICENSE.txt"), licence);
files["LICENSE.txt"] = createHash("sha256").update(licence).digest("hex");
writeFileSync(
  join(out, "SOURCE.json"),
  `${JSON.stringify({ repository: "https://github.com/frankxai/author-os", commit, files }, null, 2)}\n`,
);
console.log(`Copied ${names.length} files from ${commit.slice(0, 7)}.`);
