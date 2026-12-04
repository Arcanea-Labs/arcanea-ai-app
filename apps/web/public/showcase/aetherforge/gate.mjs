import { initial, choices, step } from "./engine.mjs";
import {
  openMission,
  allocate,
  inspect,
  reserve,
  submit,
  evaluate,
} from "../shared/mission.mjs";
export const HOUR = 3600000;
const roles = [
  { id: "draw-keeper", capabilities: ["survey"], available: true },
  { id: "bell-founder", capabilities: ["tune"], available: true },
  { id: "landing-watch", capabilities: ["verify"], available: true },
];
export function wake(opened, guild = "keepers") {
  if (!["keepers", "pilots"].includes(guild))
    throw Error("Unknown guild charter");
  const spec = {
    version: 1,
    id: "bellwater.sluice",
    deadline: opened + 168 * HOUR,
    warningMs: 36 * HOUR,
    impact: "high",
    required:
      guild === "pilots" ? ["survey", "tune", "pilotage"] : ["survey", "tune"],
    criteria: ["tool", "passage", "boss"],
    limits: { watches: 42 },
  };
  const roster = [
    ...roles,
    {
      id: "landing-pilot",
      capabilities: ["pilotage"],
      available: guild === "pilots",
    },
  ];
  return {
    guild,
    mission: allocate(openMission(spec, opened), roster, opened),
    field: initial(),
    offset: 0,
    actions: [],
  };
}
export function refresh(g, wall) {
  return { ...g, mission: inspect(g.mission, wall + g.offset) };
}
export function moves(g) {
  if (g.mission.status !== "active") return [];
  if (g.field.stage === "lost") return ["retreat", "wait"];
  if (g.guild === "pilots" && g.field.stage === "approach")
    return ["ferry", "wait"];
  return [...choices(g.field).map((a) => (a === "cross" ? "seal" : a)), "wait"];
}
export function advance(pack, g, action, wall) {
  g = refresh(g, wall);
  if (g.mission.status === "expired") return g;
  if (!moves(g).includes(action)) throw Error("Unavailable field action");
  const hours =
    action === "ferry"
      ? 2
      : action === "wait"
        ? 24
        : action === "retreat"
          ? 12
          : action === "observe"
            ? 8
            : 4;
  const offset = g.offset + hours * HOUR;
  const now = wall + offset;
  let mission = reserve(g.mission, { watches: 1 }, now);
  if (mission.status === "expired")
    return { ...g, mission, offset, actions: [...g.actions, { action, wall }] };
  let field = g.field;
  if (action === "retreat") field = initial();
  else if (action !== "wait")
    field = step(
      pack,
      field,
      action === "seal" ? "cross" : action === "ferry" ? "gather" : action,
    );
  const actions = [...g.actions, { action, wall }];
  if (action === "seal") {
    const subject =
      pack.namespace + "." + mission.openedAt + "." + actions.length;
    mission = submit(mission, subject, now);
    mission = evaluate(
      mission,
      "landing-watch",
      () => {
        // Rebuild the expedition independently from admitted moves, including failed sorties.
        let replay = initial(),
          boss = false;
        for (const { action: a } of actions) {
          if (a === "retreat") {
            replay = initial();
            boss = false;
          } else if (a !== "wait") {
            const old = replay.stage;
            replay = step(
              pack,
              replay,
              a === "seal" ? "cross" : a === "ferry" ? "gather" : a,
            );
            if (old === "last" && replay.stage === "seam") boss = true;
          }
        }
        return {
          subject,
          evidence: "field-log/" + actions.length,
          checks: {
            tool: !!replay.tool,
            passage: replay.stage === "complete",
            boss,
          },
          demonstrated: ["survey", "tune"],
        };
      },
      now,
    );
  }
  return { guild: g.guild, mission, field, actions, offset };
}
export function restoreGate(pack, saved, wall) {
  if (
    !saved ||
    !Number.isSafeInteger(saved.opened) ||
    saved.opened < 0 ||
    saved.opened > wall ||
    !Array.isArray(saved.actions) ||
    saved.actions.length > 44
  )
    throw Error("Invalid field journal");
  let g = wake(saved.opened, saved.guild),
    prev = saved.opened;
  for (const item of saved.actions) {
    if (
      !Number.isSafeInteger(item.wall) ||
      item.wall < prev ||
      item.wall > wall
    )
      throw Error("Invalid journal time");
    g = advance(pack, g, item.action, item.wall);
    prev = item.wall;
  }
  return refresh(g, wall);
}
