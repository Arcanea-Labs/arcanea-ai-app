import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import {
  GATES,
  GODBEASTS,
  GUARDIANS,
  HELD_WORLDS,
  HOUSES,
  RANKS,
  OPEN_WORLDS,
  WORLDS,
  getGate,
  withoutFrequencies,
} from "../canon";
import { DOORS, JOURNEYS, UNIVERSE_ROUTES } from "../journeys";
// @ts-expect-error the generator is plain ESM without type declarations
import { build, parseGates } from "../../../../../scripts/build-universe-canon.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "../../../../..");
const webRoot = resolve(repoRoot, "apps/web");

const routeExists = (href: string) =>
  existsSync(resolve(webRoot, "app", href.replace(/^\//, ""), "page.tsx"));

describe("canon: Gates", () => {
  const vault = readFileSync(
    resolve(repoRoot, ".arcanea/lore/CANON_LOCKED.md"),
    "utf8",
  );
  const locked = parseGates(vault) as Array<{
    name: string;
    guardian: string;
    godbeast: string;
    domain: string;
  }>;

  it("matches the locked vault table in order, name, bond and domain", () => {
    assert.equal(GATES.length, 10);
    GATES.forEach((gate, index) => {
      assert.equal(gate.number, index + 1);
      assert.equal(gate.name, locked[index].name);
      assert.equal(gate.guardian.name, locked[index].guardian);
      assert.equal(gate.godbeast.name, locked[index].godbeast);
      assert.equal(gate.domain, locked[index].domain);
    });
  });

  it("is generated from the current vault and profiles", () => {
    const committed = JSON.parse(
      readFileSync(resolve(here, "../canon.generated.json"), "utf8"),
    );
    assert.deepEqual(committed, build());
  });

  it("gives nine Gates a trial question and the Source Gate none", () => {
    for (const gate of GATES) {
      if (gate.slug === "source") assert.equal(gate.trial.asks, null);
      else assert.ok(gate.trial.asks && gate.trial.asks.length > 40, gate.slug);
      assert.ok(gate.trial.lesson.length > 10, gate.slug);
    }
    assert.equal(getGate("foundation")?.guardian.name, "Lyssandria");
  });
});

describe("canon: ranks and Houses", () => {
  const vault = readFileSync(
    resolve(repoRoot, ".arcanea/lore/CANON_LOCKED.md"),
    "utf8",
  );
  it("match the locked vault", () => {
    for (const { rank } of RANKS) assert.ok(vault.includes(`| ${rank}`) || vault.includes(`${rank} |`), rank);
    assert.equal(HOUSES.length, 7);
    for (const house of HOUSES) assert.ok(vault.includes(`House ${house.name}`), house.name);
    assert.ok(vault.includes("Luminor is a RANK"));
  });
});

describe("canon: public strings", () => {
  it("never print a frequency", () => {
    const strings = JSON.stringify({ GATES, GUARDIANS, GODBEASTS, WORLDS });
    assert.doesNotMatch(strings, /\bHz\b/);
    assert.equal(withoutFrequencies("Plain. It hums at 174 Hz. Then silence."), "Plain. Then silence.");
  });

  it("states no physical identity for Guardians or form for Godbeasts", () => {
    assert.equal(GUARDIANS.length, 10);
    for (const guardian of GUARDIANS) assert.equal(guardian.physicalIdentity, "open");
    assert.equal(GODBEASTS.length, 10);
    for (const godbeast of GODBEASTS) assert.equal(godbeast.form, "pending");
    // The identity atlas holds creator proposals for morphology; none may leak.
    assert.doesNotMatch(JSON.stringify(GODBEASTS), /Ringback|morphology|clade/i);
  });

  it("keeps blocked and review-gated worlds to a name", () => {
    const held = HELD_WORLDS.map((world) => world.id).sort();
    assert.deepEqual(held, ["aurevalde", "avilara", "van-linh"]);
    for (const world of HELD_WORLDS) assert.equal(world.thesis, null);
    for (const world of OPEN_WORLDS) assert.ok(world.thesis && world.thesis.length > 100);
    assert.equal(WORLDS.length, OPEN_WORLDS.length + HELD_WORLDS.length);
  });
});

describe("journeys", () => {
  it("offers exactly Explore, Create, Become and Play", () => {
    assert.deepEqual(
      JOURNEYS.map((journey) => journey.id),
      ["explore", "create", "become", "play"],
    );
  });

  it("links only to routes that exist", () => {
    const hrefs = [
      ...JOURNEYS.flatMap((j) => [j.primary.href, ...j.links.map((l) => l.href)]),
      ...DOORS.map((door) => door.href),
      ...UNIVERSE_ROUTES,
    ];
    const missing = [...new Set(hrefs)].filter((href) => !routeExists(href));
    assert.deepEqual(missing, []);
  });

  it("gives every link a note and every journey a primary action", () => {
    for (const journey of JOURNEYS) {
      assert.ok(journey.primary.label.length > 0);
      for (const link of journey.links) assert.ok(link.note.length > 0, link.href);
    }
  });
});
