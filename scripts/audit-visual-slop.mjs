#!/usr/bin/env node
/**
 * Executable visual and editorial anti-slop gate derived from TASTE.md
 * for Arcanea media contracts and shared visual primitives.
 */
import fs from "node:fs";
import path from "node:path";

export const ARCANEA_AUDIT_TARGETS = ["apps/web/lib/media/contracts.ts"];

const RULES = [
  {
    layer: "Layer 1 · Placeholder Gate",
    pattern: /\b(DPIPlaceholder|TODO_PLACEHOLDER)\b/g,
    message: "Placeholder component must not ship in media contracts",
  },
  {
    layer: "Layer 2 · Initial Hidden Hydration Trap",
    pattern: /\bopacity-0\b/g,
    message: "Avoid initial opacity-0 mount classes",
  },
  {
    layer: "Layer 3 · TASTE.md Banned AI Prose",
    pattern:
      /\b(in this digital age|imagine if you could|powered by AI|unlock your potential)\b/gi,
    message: "Banned marketing phrase from TASTE.md detected",
  },
];

export function scanSourceForVisualSlop(filePath, content) {
  const findings = [];
  for (const rule of RULES) {
    rule.pattern.lastIndex = 0;
    let match;
    while ((match = rule.pattern.exec(content)) !== null) {
      const line = content.slice(0, match.index).split("\n").length;
      findings.push({
        file: filePath,
        line,
        layer: rule.layer,
        match: match[0],
        message: rule.message,
      });
    }
  }
  return findings;
}

export function runAudit(rootDir = process.cwd()) {
  const allFindings = [];
  for (const relPath of ARCANEA_AUDIT_TARGETS) {
    const absPath = path.join(rootDir, relPath);
    if (!fs.existsSync(absPath)) {
      allFindings.push({
        file: relPath,
        line: 1,
        layer: "Layer 1 · Missing Contract",
        match: relPath,
        message: "Expected media contract file is missing",
      });
      continue;
    }
    const content = fs.readFileSync(absPath, "utf8");
    allFindings.push(...scanSourceForVisualSlop(relPath, content));
  }
  return allFindings;
}

if (
  import.meta.url === `file://${process.argv[1].replace(/\\/g, "/")}` ||
  process.argv[1]?.endsWith("audit-visual-slop.mjs")
) {
  const findings = runAudit(process.cwd());
  if (findings.length > 0) {
    for (const f of findings) {
      console.error(
        `${f.file}:${f.line} [${f.layer}] "${f.match}" — ${f.message}`,
      );
    }
    process.exit(1);
  }
  console.log(
    `Arcanea visual anti-slop gate passed (${ARCANEA_AUDIT_TARGETS.length} file clean).`,
  );
}
