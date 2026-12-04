// The local production worker runs in the Kernel's disposable maker clone.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const inputs = JSON.parse(readFileSync("inputs.json"));
const files = inputs.map((path) => {
  const bytes = readFileSync(path);
  return {
    path,
    bytes: bytes.length,
    sha256: createHash("sha256").update(bytes).digest("hex"),
  };
});
writeFileSync(
  "edition.json",
  JSON.stringify({ version: 1, files }, null, 2) + "\n",
);
