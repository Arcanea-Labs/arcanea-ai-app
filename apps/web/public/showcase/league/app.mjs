import {
  champions,
  forecast,
  RELAY,
  resolve,
  SEALS,
  SIZE,
  start,
  targets,
  tile,
} from "./rules.mjs";

const byId = (id) => document.getElementById(id);
const choicePanel = byId("champions");
const board = byId("court");
const actions = byId("actions");
const moves = [
  { id: "move", name: "Step", desc: "Choose an adjacent tile." },
  { id: "pulse", name: "Pulse", desc: "Choose a rival within two tiles." },
  { id: "art", name: "", desc: "Choose a target for your art." },
  { id: "hold", name: "Hold", desc: "Choose your tile to guard and recover." },
];
const arrows = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};
let state = start(champions[0].id);
let selected = "move";
let boardFocus = state.hero.at;

function button(container, label, onClick) {
  const item = document.createElement("button");
  item.type = "button";
  item.textContent = label;
  item.addEventListener("click", onClick);
  container.append(item);
  return item;
}

function headingPair(item, name, description) {
  const title = document.createElement("strong");
  title.textContent = name;
  const subtitle = document.createElement("small");
  subtitle.textContent = description;
  item.replaceChildren(title, subtitle);
}

const championButtons = champions.map((champion) => {
  const item = button(choicePanel, "", () => reset(champion.id));
  item.dataset.champion = champion.id;
  headingPair(item, champion.name, champion.role);
  return item;
});

const moveButtons = moves.map((move) => {
  const item = button(actions, move.name, () => {
    selected = move.id;
    render();
  });
  item.dataset.action = move.id;
  return item;
});

const cells = Array.from({ length: SIZE ** 2 }, (_, cell) => {
  const item = button(board, "", () => {
    boardFocus = cell;
    const next = resolve(state, { kind: selected, at: cell });
    if (next === state) {
      byId("instruction").textContent =
        "Choose a highlighted tile for this action.";
      return;
    }
    state = next;
    if (!targets(state, selected).length) selected = "move";
    render();
  });
  item.dataset.cell = cell;
  item.dataset.terrain = tile(cell);
  return item;
});

function reset(id) {
  state = start(id);
  selected = "move";
  boardFocus = state.hero.at;
  render();
}

function tileName(cell) {
  return `${String.fromCharCode(65 + (cell % SIZE))}${Math.floor(cell / SIZE) + 1}`;
}

function statusLine(name, value, max, kind) {
  const line = document.createElement("div");
  line.className = "vital";
  line.dataset.kind = kind;
  const label = document.createElement("label");
  const val = document.createElement("span");
  val.textContent = `${value} / ${max}`;
  label.append(name, val);
  const bar = document.createElement("meter");
  bar.max = max;
  bar.value = value;
  label.append(bar);
  line.append(label);
  return line;
}

function render() {
  const champion = champions.find(
    (candidate) => candidate.id === state.hero.id,
  );
  const orders = forecast(state);
  const options = targets(state, selected);
  const isFinished = Boolean(state.outcome);
  for (const [index, item] of championButtons.entries()) {
    item.setAttribute(
      "aria-pressed",
      String(champions[index].id === champion.id),
    );
  }
  byId("art-description").textContent = champion.description;
  byId("player-score").textContent = `${state.seals.hero} / ${SEALS}`;
  byId("bot-score").textContent = `${state.seals.bots} / ${SEALS}`;
  byId("round").textContent =
    state.outcome === "victory"
      ? "Court secured"
      : state.outcome === "defeat"
        ? "Court lost"
        : `Round ${state.round}`;
  byId("round").dataset.outcome = state.outcome ?? "";

  for (const [index, item] of moveButtons.entries()) {
    const move = moves[index];
    const name = move.id === "art" ? champion.art : move.name;
    headingPair(
      item,
      name,
      [`1 · Move`, `2 · 1 mana`, `3 · 2 mana`, `4 · Guard`][index],
    );
    item.setAttribute("aria-pressed", String(selected === move.id));
    item.disabled = isFinished || !targets(state, move.id).length;
  }

  for (const [cell, item] of cells.entries()) {
    const bot = state.bots.find((enemy) => enemy.at === cell && enemy.hp > 0);
    const player = state.hero.at === cell;
    const order = orders.find(
      (intent) => intent.at === cell && intent.kind !== "hold",
    );
    const available = options.includes(cell);
    const features = [tileName(cell), tile(cell)];
    if (player) features.push(champion.name);
    if (bot) features.push(bot.name);
    if (order)
      features.push(
        order.kind === "strike" ? "incoming strike" : "incoming rival",
      );
    if (available) features.push("valid action");
    item.setAttribute("aria-label", features.join(", "));
    item.tabIndex = cell === boardFocus ? 0 : -1;
    item.dataset.unit = player ? champion.id : (bot?.id ?? "");
    item.dataset.target = String(available);
    item.dataset.intent = order?.kind ?? "";
    item.replaceChildren();
    if (player || bot) {
      const piece = document.createElement("span");
      piece.className = "piece";
      piece.textContent = (player ? champion.name : bot.name).slice(0, 1);
      item.append(piece);
    }
    if (cell === RELAY) {
      const label = document.createElement("span");
      label.className = "relay-label";
      label.textContent = "Relay";
      item.append(label);
    }
  }

  byId("vitals").replaceChildren(
    statusLine(champion.name, state.hero.hp, state.hero.maxHp, "hero"),
    statusLine("Mana", state.hero.mana, 4, "mana"),
    ...state.bots.map((bot) =>
      statusLine(bot.name, bot.hp, bot.maxHp, "rival"),
    ),
  );
  byId("forecast").replaceChildren(
    ...orders.map((order) => {
      const row = document.createElement("li");
      row.dataset.intent = order.kind;
      const name = state.bots.find((bot) => bot.id === order.id).name;
      if (order.kind === "strike")
        row.textContent = `${name} strikes ${tileName(order.at)} for ${order.power}.`;
      if (order.kind === "advance")
        row.textContent = `${name} advances to ${tileName(order.at)}.`;
      if (order.kind === "hold")
        row.textContent = `${name} holds ${tileName(order.at)}.`;
      return row;
    }),
  );
  byId("history").textContent = state.events.join(" ") || "The court is quiet.";
  const move = moves.find((candidate) => candidate.id === selected);
  byId("instruction").textContent = isFinished
    ? state.outcome === "victory"
      ? "You banked four seals. Restart to try a different champion."
      : "The rivals won. Restart to contest the relay again."
    : move.desc;
}

board.addEventListener("keydown", (event) => {
  const delta = arrows[event.key];
  if (!delta) return;
  event.preventDefault();
  const x = (boardFocus % SIZE) + delta[0];
  const y = Math.floor(boardFocus / SIZE) + delta[1];
  if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) return;
  cells[boardFocus].tabIndex = -1;
  boardFocus = y * SIZE + x;
  cells[boardFocus].tabIndex = 0;
  cells[boardFocus].focus();
});

board.addEventListener("focusin", (event) => {
  if (!("cell" in event.target.dataset)) return;
  cells[boardFocus].tabIndex = -1;
  boardFocus = Number(event.target.dataset.cell);
  cells[boardFocus].tabIndex = 0;
});

document.addEventListener("keydown", (event) => {
  const index = ["1", "2", "3", "4"].indexOf(event.key);
  if (
    index >= 0 &&
    !event.altKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.shiftKey &&
    !event.repeat
  ) {
    moveButtons[index].click();
  }
});

byId("reset").addEventListener("click", () => reset(state.hero.id));
render();
