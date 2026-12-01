import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const KINDS = [
  "work",
  "collection",
  "bible",
  "reference",
  "report",
  "unclassified",
];
export const READER_LAYERS = [
  "threshold",
  "story",
  "codex",
  "practice",
  "none",
  "unassigned",
];
export const TIERS = ["canon", "featured", "community", "unruled"];

/** Top-level scalar only. book.yaml nests `tier`-like words inside prose blocks, so this is anchored to column 0. */
export function readManifestScalar(raw, key) {
  const match = raw.match(new RegExp(`^${key}:[ \\t]*([^#\\n]*)`, "m"));
  if (!match) return null;
  const value = match[1].trim().replace(/^["']|["']$/g, "");
  return value === "" ? null : value;
}

export function listWorkDirs(bookRoot) {
  return readdirSync(bookRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
    .map((entry) => entry.name)
    .sort();
}

/**
 * The shelf is the one place every directory under book/ is named and classified.
 * book.yaml stays the per-work publication contract; where a manifest declares a tier,
 * the shelf must repeat it, so the two can never disagree silently.
 */
export function checkShelf(bookRoot, shelf) {
  const errors = [];
  const warnings = [];
  const dirs = listWorkDirs(bookRoot);
  const entries = Array.isArray(shelf?.works) ? shelf.works : [];
  const slugs = entries.map((entry) => entry.slug);

  for (const slug of slugs.filter(
    (slug, index) => slugs.indexOf(slug) !== index,
  )) {
    errors.push(`${slug}: listed more than once`);
  }
  for (const dir of dirs) {
    if (!slugs.includes(dir))
      errors.push(`${dir}: directory under book/ is not on the shelf`);
  }

  for (const entry of entries) {
    const { slug, kind, reader_layer: layer, tier } = entry;
    if (!dirs.includes(slug)) {
      errors.push(`${slug}: on the shelf but book/${slug}/ does not exist`);
      continue;
    }
    if (!KINDS.includes(kind)) errors.push(`${slug}: invalid kind "${kind}"`);
    if (!READER_LAYERS.includes(layer))
      errors.push(`${slug}: invalid reader_layer "${layer}"`);
    if (!TIERS.includes(tier)) errors.push(`${slug}: invalid tier "${tier}"`);

    const manifestPath = join(bookRoot, slug, "book.yaml");
    if (!existsSync(manifestPath)) continue;
    const raw = readFileSync(manifestPath, "utf8");
    const manifestTier = readManifestScalar(raw, "tier");
    if (manifestTier && manifestTier !== tier) {
      errors.push(
        `${slug}: shelf tier "${tier}" disagrees with book.yaml tier "${manifestTier}"`,
      );
    }
    if (
      readManifestScalar(raw, "visibility") === "public" &&
      tier === "unruled"
    ) {
      warnings.push(`${slug}: public with no tier ruling`);
    }
  }

  const unruled = entries.filter((entry) => entry.tier === "unruled").length;
  const unclassified = entries.filter(
    (entry) => entry.kind === "unclassified",
  ).length;
  return { errors, warnings, total: entries.length, unruled, unclassified };
}
