import { NextResponse } from "next/server";
import {
  GATES,
  GODBEASTS,
  HELD_WORLDS,
  HOUSES,
  OPEN_WORLDS,
  RANKS,
} from "@/lib/universe/canon";

export const dynamic = "force-static";

const SITE = "https://www.arcanea.ai";

/**
 * Machine-readable public canon for agents and crawlers.
 * It carries what the vault locks and what the lore profiles say, with the
 * same open/pending markers the pages show. It states no Guardian appearance
 * or Godbeast form, and no frequencies.
 */
export function GET() {
  const body = {
    name: "Arcanea public canon",
    url: `${SITE}/lore/canon.json`,
    license: "Read and cite with attribution. Do not present staging or experimental entries as locked canon.",
    status: {
      locked: "Gate order and names, Guardian and Godbeast names and bonds, ranks, Houses.",
      open: "Guardian faces, bodies, ages and garments; Godbeast forms.",
    },
    gates: GATES.map((gate) => ({
      number: gate.number,
      name: gate.name,
      url: `${SITE}/lore/gates/${gate.slug}`,
      domain: gate.domain,
      element: gate.elementLabel,
      guardian: { name: gate.guardian.name, physicalIdentity: "open" },
      godbeast: {
        name: gate.godbeast.name,
        url: `${SITE}/lore/godbeasts/${gate.godbeast.slug}`,
        form: "pending",
      },
      trial: {
        asks: gate.trial.asks,
        lesson: gate.trial.lesson,
        inversion: gate.trial.inversion,
      },
    })),
    ranks: RANKS.map((entry) => ({ rank: entry.rank, gatesOpen: entry.gates })),
    houses: HOUSES.map((house) => ({ name: `House ${house.name}`, domain: house.domain })),
    worlds: [
      ...OPEN_WORLDS.map((world) => ({
        name: world.name,
        status: world.status,
        description: world.thesis,
      })),
      ...HELD_WORLDS.map((world) => ({
        name: world.name,
        status: world.status,
        description: null,
      })),
    ],
    godbeasts: GODBEASTS.map((godbeast) => ({
      name: godbeast.name,
      gate: godbeast.gate.name,
      bondedGuardian: godbeast.bondedGuardian.name,
      groundedFunction: godbeast.groundedFunction,
    })),
  };
  return NextResponse.json(body, {
    headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}
