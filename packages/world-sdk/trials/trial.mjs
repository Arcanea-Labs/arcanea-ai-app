// SPDX-License-Identifier: MIT
// Deterministic, four-direction trial for creator-owned realm content.
const offsets = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] };
const commands = new Set([...Object.keys(offsets), "wait", "shift"]);
export function createTrial(rows, limit, patrol = []) {
  if (
    !Array.isArray(rows) ||
    rows.length < 2 ||
    rows.length > 32 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 512
  )
    throw Error("Invalid trial dimensions or time limit");
  const width = rows[0]?.length;
  if (
    !Number.isInteger(width) ||
    width < 2 ||
    width > 32 ||
    rows.some(
      (row) =>
        typeof row !== "string" ||
        row.length !== width ||
        /[^#.SGBab*]/.test(row),
    )
  )
    throw Error("Invalid grid");
  const flat = rows.join("");
  const count = (char) => flat.split(char).length - 1;
  if (count("S") !== 1 || count("G") !== 1 || count("*") < 1 || count("*") > 12)
    throw Error("Expected one start, one goal and 1–12 objectives");
  if (
    !Array.isArray(patrol) ||
    patrol.length > 64 ||
    patrol.some(
      (i) =>
        !Number.isInteger(i) || i < 0 || i >= flat.length || flat[i] === "#",
    )
  )
    throw Error("Invalid patrol positions");
  const hazards = [...patrol];
  const start = flat.indexOf("S");
  const objectives = Array.from(flat, (c, i) => (c === "*" ? i : -1)).filter(
    (i) => i >= 0,
  );
  const initial = () => ({
    position: start,
    turn: 0,
    phase: 0,
    captured: 0,
    status: "active",
  });
  function step(state, command) {
    if (!commands.has(command)) throw Error("Unknown action");
    if (state.status !== "active") return state;
    let position = state.position,
      phase = state.phase;
    if (command === "shift") {
      if (flat[position] !== "B") return state;
      phase = 1 - phase;
    } else if (command !== "wait") {
      const [dx, dy] = offsets[command];
      const x = (position % width) + dx,
        y = Math.floor(position / width) + dy;
      if (x < 0 || y < 0 || x >= width || y >= rows.length) return state;
      const tile = rows[y][x];
      if (
        tile === "#" ||
        (tile === "a" && phase !== 0) ||
        (tile === "b" && phase !== 1)
      )
        return state;
      position = y * width + x;
    }
    const index = objectives.indexOf(position);
    const captured = index < 0 ? state.captured : state.captured | (1 << index);
    const turn = state.turn + 1;
    const intercepted =
      hazards.length > 0 && hazards[turn % hazards.length] === position;
    const won =
      flat[position] === "G" && captured === (1 << objectives.length) - 1;
    return {
      position,
      phase,
      captured,
      turn,
      status: intercepted
        ? "intercepted"
        : won
          ? "complete"
          : turn >= limit
            ? "expired"
            : "active",
    };
  }
  function replay(actions) {
    if (!Array.isArray(actions) || actions.length > limit)
      throw Error("Replay exceeds trial limit");
    const path = [initial()];
    for (const command of actions) {
      const current = path[path.length - 1],
        next = step(current, command);
      if (next === current)
        throw Error(
          "Replay includes a blocked action or continues after completion",
        );
      path.push(next);
    }
    return path;
  }
  return {
    initial,
    step,
    replay,
    objectives: Object.freeze(objectives),
    width,
    limit,
  };
}
