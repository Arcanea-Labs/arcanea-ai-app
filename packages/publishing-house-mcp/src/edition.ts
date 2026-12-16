import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export const sources = {
  canon: [".arcanea/lore/CANON_LOCKED.md", "58c9c86fd3b540e274d478b91096523031132388b7b18b2fa1d67dee676bf54f"],
  opening: ["book/chronicles-of-arcanea/book-01-the-three-academies/chapter-01-the-first-spark.md", "9dd53dc700f0c0e10598a69cdef7ee6442dc2068667fabaf5e43fa163cfbe353"],
} as const;

const artifactNames = ["Ironhold-v5.md", "Ironhold-v5.epub", "Ironhold.mp4", "Stone.wav",
  "Dispatch-01.md", "Cast-Codex-2026-12-13-v1.md", "Distribution-Codex-2026-12-13-v1.md",
  "Editorial-review-Codex-2026-12-13-v5.md"] as const;

function inventory(packet?: string) {
  if (!packet) return artifactNames.map(id => ({ id, source: "ironhold", status: "unverified" }));
  const manifest = JSON.parse(readFileSync(resolve(packet, "manifest-v5.json"), "utf8"));
  return artifactNames.map(id => {
    const sha256 = createHash("sha256").update(readFileSync(resolve(packet, id))).digest("hex");
    if (sha256 !== manifest[id]) throw Error("Artifact drift");
    return { id, sha256, source: "ironhold", status: "matches private manifest, no grant" };
  });
}

export function edition(root: string, packet?: string) {
  if (!root.trim()) throw Error("Explicit source root required");
  for (const [path, digest] of Object.values(sources)) {
    const data = readFileSync(resolve(root, path), "utf8").replaceAll("\r\n", "\n");
    if (createHash("sha256").update(data).digest("hex") !== digest)
      throw Error("Source changed. Reconcile this edition before review.");
  }
  return {
    characters: [
      { id: "kael", age: 19, trade: "stoneworker", lines: [14, 38, 128] },
      { id: "sera", role: "Luminary recruiter", lines: [78, 88] },
      { id: "father", name: null, lines: [122, 130, 136] },
    ],
    locations: [
      { id: "stonethatch", region: "Veil Mountains", residents: 43, line: 32 },
      { id: "crystalpeak", feature: "crystal spires", line: 152 },
    ],
    timeline: [
      { order: 1, event: "Granite moves before contact", line: 12 },
      { order: 2, event: "Six walls crack", line: 62 },
      { order: 3, event: "Sera identifies Foundation", line: 80 },
      { order: 4, event: "Three days to prepare", line: 118 },
      { order: 5, event: "Departure", line: 140 },
    ],
    manuscripts: [{ id: "ironhold", title: "Ironhold", chapter: 1, book: "The Three Academies", source: sources.opening }],
    rights: ["ironhold", ...artifactNames].map(id =>
      ({ id, commercial: "unverified", grant: null })),
    assets: inventory(packet),
  };
}

// A separate tool catalogue on the existing stdio transport. No publisher credentials needed.
export function reviewServer(root: string, packet?: string) {
  const review = new McpServer({ name: "arcanea-publishing-house-review", version: "0.5.0" });
  review.registerTool("arcanea_canon_registry", {
    description: "Read a source-pinned Ironhold registry. Story facts are manuscript evidence only.",
    inputSchema: { registry: z.enum(["characters", "locations", "timeline", "manuscripts", "rights", "assets"]) },
  }, async ({ registry }) => {
    try {
      const records = edition(root, packet)[registry];
      const result = { sources, locked: { gate: "Foundation", element: "Earth", line: 55 },
        authority: "Only the gate mapping is locked. All story details remain under review.",
        registry, records, release: "blocked" };
      return { content: [{ type: "text" as const, text: JSON.stringify(result) }] };
    } catch {
      return { isError: true, content: [{ type: "text" as const, text: "Missing or changed source or artifact. Review suspended." }] };
    }
  });
  return review;
}
