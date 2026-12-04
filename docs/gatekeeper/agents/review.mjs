// Separate reviewer. Only a new release inventory may appear in the maker diff.
import { readFileSync } from "node:fs";
const diff =
  readFileSync(0, "utf8").split("\n<diff>\n")[1]?.split("\n</diff>")[0] || "";
const paths = [...diff.matchAll(/^diff --git a\/(\S+) b\/(\S+)$/gm)];
const allowed =
  paths.length === 1 &&
  paths[0][1] === "edition.json" &&
  paths[0][2] === "edition.json" &&
  /^new file mode 100644$/m.test(diff);
console.log(
  JSON.stringify({
    verdict: allowed ? "accept" : "reject",
    findings: [
      allowed
        ? "Only the edition inventory was added."
        : "Unexpected diff scope.",
    ],
  }),
);
