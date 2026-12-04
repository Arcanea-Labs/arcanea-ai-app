import { draw } from "./plate.mjs";
import { beat, validate } from "./engine.mjs";
import { wake, refresh, moves, advance, restoreGate, HOUR } from "./gate.mjs";
const el = (id) => document.getElementById(id);
const set = (id, v) => {
  el(id).textContent = v;
};
const key = "arcanea.bellwater.gate.v1";
const label = {
  start: "Take the bell key",
  pilots: "Sail with the Landing Pilots",
  ferry: "Skim the feeding bed · 2 h",
  enter: "Descend the stair",
  observe: "Read the silt · 8 h",
  gather: "Gather saltlight · 4 h",
  brace: "Brace",
  push: "Push",
  ring: "Ring the fork",
  pulseTool: "Forge the Tide fork",
  guardTool: "Fit the Sounding cuff",
  seal: "Seal the breach",
  wait: "Stand watch · 24 h",
  retreat: "Regroup · 12 h",
  reset: "Begin another expedition",
};
const titles = {
  landing: "The seventh tide",
  approach: "The blind intake",
  first: "Silt pleat",
  bench: "The tuning bench",
  last: "Bellmantle",
  seam: "The dry seam",
  lost: "Back on the line",
};
const story = {
  landing:
    "The Keepers of the Draw lend you the bell key. The bell-founder will fit a tool at the bench. The landing watch will witness the seal.",
  approach:
    "Two clean arcs cross the silt. Read them for a safer opening, or disturb the bed for two charges.",
  bench:
    "A shed Echo husk holds the grazer’s rhythm. Set it into one fitting with a Saltlight crystal.",
  seam: "The Bellmantle has moved alive. The keeper on the far bank raises her lamp. Turn the key while the dry stair holds.",
  lost: "The safety line caught you. A new sortie costs twelve hours. The tide keeps rising.",
};
const tips = {
  landing:
    "Field actions spend four hours unless marked. Time also passes while you are away.",
  bench:
    "The fork spends a charge to move three steps on an open beat. The cuff moves two steps when you brace against a folded beat.",
};
let pack,
  g,
  storage = true,
  notice = "";
function save() {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        guild: g.guild,
        opened: g.mission.openedAt,
        actions: g.actions,
      }),
    );
  } catch {
    storage = false;
  }
}
function button(id) {
  const b = document.createElement("button");
  b.type = "button";
  b.dataset.action = id;
  b.textContent = label[id];
  if (id === "wait" || id === "reset" || id === "pilots")
    b.className = "secondary";
  b.onclick = () => {
    try {
      if (id === "reset") {
        g = null;
        try {
          localStorage.removeItem(key);
        } catch {}
      } else if (id === "start" || id === "pilots") {
        g = wake(Date.now(), id === "pilots" ? "pilots" : "keepers");
        save();
      } else {
        g = advance(pack, g, id, Date.now());
        save();
      }
      notice = "";
      render(true);
    } catch (err) {
      set("feedback", err.message);
    }
  };
  return b;
}
function render(focus = false) {
  const f = g?.field,
    m = g?.mission;
  const closed = m?.status === "expired",
    done = m?.status === "accepted";
  const fight = f && ["first", "last"].includes(f.stage) && !closed;
  const open = fight && beat(pack, f) === "open";
  const title = closed
    ? "The gate broke."
    : done
      ? "The stair is dry."
      : titles[f?.stage || "landing"];
  set("title", title);
  set(
    "stage",
    closed
      ? "Dungeon break"
      : done
        ? "Gate sealed · Witnessed at Lantern Landing"
        : m
          ? "Keepers of the Draw · Active watch"
          : "Dimensional breach · Guild commission",
  );
  set(
    "story",
    closed
      ? "Brackish water pours through the unsealed passage. The lowest terrace loses its freshwater bed. The guild opens the spillway and moves the grazing colony upstream."
      : done
        ? "The watch hears one clear strike. Fresh water reaches the lowest terrace. The Bellmantle lives to filter another tide."
        : !g
          ? "Salt water is climbing the dry stair at Lantern Landing. You have seven days to move the Bellmantle and seal the passage before the upstream beds flood."
          : fight
            ? pack.records.find(
                (r) =>
                  r.id === pack.rules[f.stage === "first" ? "first" : "last"],
              ).text
            : story[f.stage],
  );
  const rem = m ? Math.max(0, Math.ceil((m.spec.deadline - m.at) / HOUR)) : 168;
  const metrics = el("metrics");
  metrics.replaceChildren();
  const clock = document.createElement("strong");
  clock.className = "clock";
  clock.textContent = done
    ? "Sealed with " + rem + " h remaining"
    : rem + " h until the break";
  metrics.append(clock);
  const ticks = document.createElement("div");
  ticks.className = "ticks";
  ticks.ariaHidden = "true";
  for (let i = 0; i < 7; i++) {
    const t = document.createElement("i");
    if (i < Math.ceil(rem / 24)) t.className = "live";
    ticks.append(t);
  }
  metrics.append(ticks);
  const hint = !g
    ? "The Keepers let you read the bed. The Landing Pilots take a faster route that disturbs it."
    : g.guild === "pilots" && f.stage === "approach"
      ? "The pilots can skim the bed in two hours. You gain two charges and spend one breath."
      : fight
        ? (open
            ? "Open plates · Push to loosen the grip."
            : "Folded plates · Brace to catch the wave.") +
          " Breath " +
          f.breath +
          "/6 · Grip " +
          f.hold +
          " · Charge " +
          f.charge +
          "."
        : done
          ? f.route === "observe"
            ? "The feeding bed is intact."
            : "The disturbed feeding bed needs one more tide to settle."
          : closed
            ? "The field journal preserves the tide when the break occurred."
            : tips[f?.stage || "landing"] || "";
  set("hint", hint);
  set(
    "feedback",
    [
      notice,
      storage ? "" : "Saving is unavailable in this browser.",
      m?.status === "active" && rem <= 36
        ? "Flood watch. The landing crew is evacuating the lowest stair."
        : "",
      f && !done && !closed ? f.log : "",
    ]
      .filter(Boolean)
      .join(" "),
  );
  const options = !g
    ? ["start", "pilots"]
    : done || closed
      ? ["reset"]
      : moves(g);
  el("actions").replaceChildren(...options.map(button));
  set(
    "legend",
    fight
      ? (open ? "Open plates" : "Folded plates") + " · " + title
      : closed
        ? "The flooded stair"
        : done
          ? "The sealed passage"
          : "Bellwater Sluice",
  );
  set(
    "notes",
    g
      ? (g.guild === "pilots" ? "Landing Pilots · skiff crew. " : "") +
          "Draw keeper · survey. Bell-founder · tuning. Landing watch · independent witness. Watches used " +
          m.spent.watches +
          "/" +
          m.spec.limits.watches +
          ". " +
          (f.tool
            ? "Equipped: " +
              (f.tool === "pulseTool" ? "Tide fork." : "Sounding cuff.")
            : "A tool requires one shed core and one crystal.")
      : "The Keepers of the Draw share the bell key. A temporary breach opens at their sluice. This expedition leaves spiritual Gate rank untouched.",
  );
  draw(
    document.querySelector("canvas"),
    open,
    f?.stage === "first",
    done,
    f?.stage === "last",
  );
  if (focus) el("title").focus({ preventScroll: true });
}
try {
  const embedded = el("realm-data");
  pack = validate(
    embedded
      ? JSON.parse(embedded.textContent)
      : await (await fetch("./bellwater.json")).json(),
  );
  try {
    const raw = localStorage.getItem(key);
    if (raw) g = restoreGate(pack, JSON.parse(raw), Date.now());
  } catch {
    notice =
      "A saved field journal could not be read. A fresh expedition is available.";
  }
  render();
  function update() {
    if (g && g.mission.status === "active") {
      const before = g.mission;
      g = refresh(g, Date.now());
      if (
        g.mission.status !== before.status ||
        Math.ceil((before.spec.deadline - before.at) / HOUR) !==
          Math.ceil((g.mission.spec.deadline - g.mission.at) / HOUR)
      )
        render();
    }
  }
  setInterval(update, 15000);
  document.addEventListener("visibilitychange", update);
} catch (e) {
  set("feedback", "The field book could not open. " + e.message);
}
