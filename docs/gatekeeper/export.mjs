import { readFileSync, writeFileSync } from "node:fs";
import { resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";
const base = fileURLToPath(
  new URL("../../apps/web/public/showcase/aetherforge/", import.meta.url),
);
const read = (p) => readFileSync(resolve(base, p), "utf8");
const files = [
  "engine.mjs",
  "plate.mjs",
  "../shared/mission.mjs",
  "gate.mjs",
  "gate-page.mjs",
];
const imports = {};
for (const file of files) {
  const code = read(file).replace(
    /from "(\.\.?\/[^"]+\.mjs)"/g,
    (_, p) => 'from "field/' + basename(p) + '"',
  );
  imports["field/" + basename(file)] =
    "data:text/javascript;base64," + Buffer.from(code).toString("base64");
}
const html = read("gate.html")
  .replace(
    /<link rel="stylesheet" href="\.\/([^"]+)"\s*\/?\s*>/g,
    (_, p) => "<style>" + read(p) + "</style>",
  )
  .replace(
    '<script type="module" src="./gate-page.mjs"></script>',
    () =>
      '<script type="application/json" id="realm-data">' +
      read("bellwater.json").replace(/</g, "\\u003c") +
      '</script><script type="importmap">' +
      JSON.stringify({ imports }) +
      '</script><script type="module">import "field/gate-page.mjs";</script>',
  );
if (
  /<link[^>]+rel="stylesheet"|<script[^>]+src=/.test(html) ||
  !html.includes('id="realm-data"')
)
  throw Error("Standalone export contains unresolved resources");
writeFileSync(process.argv[2] || "bellwater-gate.html", html);
