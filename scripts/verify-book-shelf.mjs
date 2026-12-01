import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { checkShelf } from "./lib/book-shelf.mjs";

const bookRoot = join(resolve(import.meta.dirname, ".."), "book");
const shelf = JSON.parse(readFileSync(join(bookRoot, "shelf.json"), "utf8"));
const result = checkShelf(bookRoot, shelf);

for (const warning of result.warnings)
  console.warn(`[book-shelf] warning: ${warning}`);
if (result.errors.length > 0) {
  for (const error of result.errors) console.error(`[book-shelf] ${error}`);
  process.exit(1);
}
console.log(
  `[book-shelf] OK: ${result.total} works, ${result.unruled} without a tier ruling, ${result.unclassified} unclassified`,
);
