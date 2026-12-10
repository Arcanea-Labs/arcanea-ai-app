#!/usr/bin/env node
// Builds apps/web/lib/universe/canon.generated.json from the canon vault and
// the Guardian lore profiles. The vault table is the authority for Gate names,
// order, domains, Guardians and Godbeasts. The profiles supply the trial,
// inversion and lesson text for the Gate Trials and the Gate pages.
//
//   node scripts/build-universe-canon.mjs          write the file
//   node scripts/build-universe-canon.mjs --check  exit 1 when the file is stale
//
// The output has no timestamp, so it only changes when the sources change.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const VAULT = ".arcanea/lore/CANON_LOCKED.md";
const PROFILES = ".arcanea/lore/guardians";
const OUT = "apps/web/lib/universe/canon.generated.json";

const tidy = (s) =>
  s
    .replace(/\*\*/g, "")
    .replace(/\s+-{2}\s+/g, " — ")
    .replace(/\s+/g, " ")
    .trim();

export function parseGates(vaultText) {
  const lines = vaultText.split("\n");
  const start = lines.findIndex((l) => /^\|\s*Gate\s*\|\s*Frequency/.test(l));
  if (start < 0) throw new Error("Gate table not found in the canon vault");
  const gates = [];
  for (let i = start + 2; i < lines.length && lines[i].startsWith("|"); i++) {
    const cells = lines[i]
      .split("|")
      .slice(1, -1)
      .map((c) => c.trim());
    const [name, freq, guardian, godbeast, domain] = cells;
    gates.push({
      number: gates.length + 1,
      slug: name.toLowerCase(),
      name,
      hz: Number(freq.replace(/[^0-9]/g, "")),
      guardian,
      godbeast,
      domain,
    });
  }
  if (gates.length !== 10) {
    throw new Error(`Expected ten Gates in the vault, found ${gates.length}`);
  }
  return gates;
}

function sectionBody(text, headingPattern) {
  const lines = text.split("\n");
  const start = lines.findIndex((l) => headingPattern.test(l));
  if (start < 0) return "";
  const out = [];
  for (let i = start + 1; i < lines.length; i++) {
    if (/^## /.test(lines[i])) break;
    out.push(lines[i]);
  }
  return out.join("\n");
}

const paragraphs = (block) =>
  block
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

export function parseProfile(text) {
  const guards = paragraphs(sectionBody(text, /^## What .* Guards/))[0] ?? "";
  const tests = paragraphs(sectionBody(text, /^## How .* Tests Seekers/));
  const asks = tests.find((p) => p.startsWith("**The trial asks**"));
  const inversion = tests.find((p) =>
    p.startsWith("**The corrupted inversion**"),
  );
  const lesson =
    paragraphs(sectionBody(text, /^## What Lesson .* Teaches/))[0] ?? "";
  const dungeon = text.match(/^- \*\*Dungeon\*\*:\s*(.+)$/m)?.[1] ?? null;
  const element = text.match(/^element:\s*(.+)$/m)?.[1]?.trim() ?? null;
  const after = (p, label) => (p ? tidy(p.replace(label, "")).replace(/^:\s*/, "") : null);
  return {
    element,
    guards: tidy(guards),
    asks: after(asks, "**The trial asks**"),
    inversion: after(inversion, "**The corrupted inversion**"),
    lesson: tidy(lesson),
    dungeon: dungeon ? tidy(dungeon) : null,
  };
}

export function build() {
  const vault = readFileSync(resolve(root, VAULT), "utf8");
  const gates = parseGates(vault);
  const trials = {};
  for (const gate of gates) {
    const file = resolve(root, PROFILES, `${gate.guardian.toLowerCase()}.md`);
    if (!existsSync(file)) {
      throw new Error(`Missing Guardian profile for ${gate.guardian}`);
    }
    trials[gate.slug] = parseProfile(readFileSync(file, "utf8"));
  }
  return {
    generator: "scripts/build-universe-canon.mjs",
    sources: { vault: VAULT, profiles: PROFILES },
    gates,
    trials,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const next = JSON.stringify(build(), null, 2) + "\n";
  const target = resolve(root, OUT);
  if (process.argv.includes("--check")) {
    const current = existsSync(target) ? readFileSync(target, "utf8") : "";
    if (current !== next) {
      console.error(
        `${OUT} is stale. Run: node scripts/build-universe-canon.mjs`,
      );
      process.exit(1);
    }
    console.log(`${OUT} is current.`);
  } else {
    writeFileSync(target, next);
    console.log(`Wrote ${OUT}`);
  }
}
