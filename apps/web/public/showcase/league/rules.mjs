export const SIZE = 5;
export const RELAY = 12;
export const SEALS = 4;
const LAST_ROUND = 16;
const MAX_MANA = 4;
const PILLARS = [6, 18];

export const champions = [
  {
    id: "anchor",
    name: "Rivet",
    role: "Bastion",
    hp: 9,
    art: "Brace",
    description:
      "Absorb 3 damage this round. Gain one additional seal while braced on the relay.",
  },
  {
    id: "runner",
    name: "Kite",
    role: "Pathfinder",
    hp: 7,
    art: "Slipstream",
    description:
      "Dash up to 3 orthogonal tiles in a straight, unobstructed line.",
  },
  {
    id: "caller",
    name: "Chime",
    role: "Resonant",
    hp: 8,
    art: "Countertone",
    description:
      "Deal 2 damage within 3 tiles and interrupt that rival's forecast action.",
  },
];

const opponents = [
  { id: "press", name: "Press", at: 0, hp: 6, maxHp: 6, range: 1, power: 2 },
  { id: "echo", name: "Echo", at: 4, hp: 5, maxHp: 5, range: 2, power: 1 },
];

const row = (cell) => Math.floor(cell / SIZE);
const col = (cell) => cell % SIZE;
const distance = (a, b) =>
  Math.abs(row(a) - row(b)) + Math.abs(col(a) - col(b));
const isCell = (cell) =>
  Number.isInteger(cell) && cell >= 0 && cell < SIZE ** 2;
const isEmpty = (cell, state) =>
  isCell(cell) &&
  !PILLARS.includes(cell) &&
  state.hero.at !== cell &&
  !state.bots.some((bot) => bot.at === cell && bot.hp > 0);

export function tile(cell) {
  return cell === RELAY ? "relay" : PILLARS.includes(cell) ? "pillar" : "floor";
}

export function start(championId) {
  const role = champions.find((champion) => champion.id === championId);
  if (!role) throw new RangeError("Unknown champion");
  return {
    round: 1,
    hero: { at: 22, id: role.id, hp: role.hp, maxHp: role.hp, mana: 3 },
    bots: opponents.map((bot) => ({ ...bot })),
    seals: { hero: 0, bots: 0 },
    outcome: null,
    events: [],
  };
}

export function forecast(state) {
  if (state.outcome) return [];
  const reserved = new Set();
  return state.bots
    .filter((bot) => bot.hp > 0)
    .map((bot) => {
      if (distance(bot.at, state.hero.at) <= bot.range) {
        return {
          id: bot.id,
          kind: "strike",
          at: state.hero.at,
          power: bot.power,
        };
      }
      const aim = bot.at === RELAY ? state.hero.at : RELAY;
      const steps = Array.from({ length: SIZE ** 2 }, (_, cell) => cell)
        .filter(
          (cell) =>
            isEmpty(cell, state) &&
            !reserved.has(cell) &&
            distance(bot.at, cell) === 1,
        )
        .sort((a, b) => distance(a, aim) - distance(b, aim));
      const at = steps.find(
        (cell) => distance(cell, aim) < distance(bot.at, aim),
      );
      if (at === undefined) return { id: bot.id, kind: "hold", at: bot.at };
      reserved.add(at);
      return { id: bot.id, kind: "advance", at };
    });
}

function clearLane(from, to, state) {
  if (row(from) !== row(to) && col(from) !== col(to)) return false;
  const stride =
    row(from) === row(to) ? Math.sign(to - from) : Math.sign(to - from) * SIZE;
  for (let cell = from + stride; cell !== to; cell += stride) {
    if (!isEmpty(cell, state)) return false;
  }
  return true;
}

export function targets(state, action) {
  if (state.outcome) return [];
  const { at, mana, id } = state.hero;
  const cells = Array.from({ length: SIZE ** 2 }, (_, cell) => cell);
  if (action === "move")
    return cells.filter(
      (cell) => isEmpty(cell, state) && distance(at, cell) === 1,
    );
  if (action === "hold") return [at];
  if (action === "pulse" && mana) {
    return state.bots
      .filter((bot) => bot.hp > 0 && distance(at, bot.at) <= 2)
      .map((bot) => bot.at);
  }
  if (action !== "art" || mana < 2) return [];
  if (id === "anchor") return [at];
  if (id === "runner") {
    return cells.filter(
      (cell) =>
        isEmpty(cell, state) &&
        distance(at, cell) <= 3 &&
        clearLane(at, cell, state),
    );
  }
  return state.bots
    .filter((bot) => bot.hp > 0 && distance(at, bot.at) <= 3)
    .map((bot) => bot.at);
}

export function resolve(state, action) {
  if (!action || !targets(state, action.kind).includes(action.at)) return state;
  const orders = forecast(state);
  const next = {
    ...state,
    hero: { ...state.hero },
    bots: state.bots.map((bot) => ({ ...bot })),
    seals: { ...state.seals },
    events: [],
  };
  const { hero, bots, events } = next;
  const champion = champions.find((candidate) => candidate.id === hero.id);
  let guard = 0;
  let interrupted;
  if (
    action.kind === "move" ||
    (action.kind === "art" && hero.id === "runner")
  ) {
    hero.at = action.at;
    events.push(
      action.kind === "art"
        ? "Kite slips through the court."
        : "You cross one tile.",
    );
  }
  if (action.kind === "hold") {
    guard = 1;
    hero.mana += 1;
    events.push("You hold. Guard 1 and recover an extra mana.");
  }
  if (action.kind === "art" && hero.id === "anchor") {
    guard = 3;
    events.push("Rivet braces. Guard 3 and intensify the relay.");
  }
  if (
    action.kind === "pulse" ||
    (action.kind === "art" && hero.id === "caller")
  ) {
    const target = bots.find((bot) => bot.at === action.at && bot.hp > 0);
    target.hp = Math.max(0, target.hp - 2);
    if (action.kind === "art") interrupted = target.id;
    events.push(`${champion.name} hits ${target.name} for 2.`);
    if (target.hp === 0) events.push(`${target.name} is disabled.`);
  }
  if (action.kind === "pulse") hero.mana -= 1;
  if (action.kind === "art") hero.mana -= 2;

  for (const order of orders) {
    const bot = bots.find((rival) => rival.id === order.id);
    if (bot.hp === 0) continue;
    if (bot.id === interrupted) {
      events.push(`${bot.name}'s action is interrupted.`);
      continue;
    }
    if (order.kind === "advance" && isEmpty(order.at, next)) bot.at = order.at;
    if (order.kind !== "strike") continue;
    if (order.at !== hero.at) {
      events.push(`${bot.name} strikes the vacated tile.`);
      continue;
    }
    const absorbed = Math.min(guard, order.power);
    const damage = order.power - absorbed;
    guard -= absorbed;
    hero.hp = Math.max(0, hero.hp - damage);
    events.push(
      damage
        ? `${bot.name} deals ${damage} damage.`
        : `Guard absorbs ${bot.name}'s strike.`,
    );
  }

  if (hero.hp > 0 && hero.at === RELAY) {
    const gained = hero.id === "anchor" && action.kind === "art" ? 2 : 1;
    next.seals.hero = Math.min(SEALS, next.seals.hero + gained);
    events.push(`You bank ${gained === 1 ? "one seal" : "two seals"}.`);
  } else if (bots.some((bot) => bot.hp > 0 && bot.at === RELAY)) {
    next.seals.bots += 1;
    events.push("The rivals bank a seal.");
  }

  if (hero.hp === 0) next.outcome = "defeat";
  else if (next.seals.hero === SEALS) next.outcome = "victory";
  else if (next.seals.bots === SEALS || state.round === LAST_ROUND)
    next.outcome = "defeat";
  else {
    next.round += 1;
    hero.mana = Math.min(MAX_MANA, hero.mana + 1);
  }
  return next;
}
