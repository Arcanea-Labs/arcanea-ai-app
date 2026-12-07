import { initial, step, choices, beat, validate, fork } from "./engine.mjs";
import { draw } from "./plate.mjs";
import { renderGuardian } from "./guardian.mjs";
import { mountCreatorArt, paintCreatorArt } from "./creator-art-browser.mjs";
import { fieldReceipt, summarizeJournal } from "./field-journal.mjs";
const main = document.querySelector("main");
const esc = (v) =>
  String(v).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const read = (k) => {
  try {
    return JSON.parse(localStorage.getItem("aetherforge.1." + k));
  } catch {
    return null;
  }
};
let storageOK = true;
const write = (k, v) => {
  try {
    localStorage.setItem("aetherforge.1." + k, JSON.stringify(v));
  } catch {
    storageOK = false;
  }
};
const fetchJSON = async (name) => {
  const res = await fetch("./" + name + ".json");
  if (!res.ok) throw Error("Could not load " + name);
  return res.json();
};
try {
  const [bell, reed, canon] = await Promise.all(
    ["bellwater", "reedglass", "canon"].map(fetchJSON),
  );
  const worlds = new Map([bell, reed].map((p) => [p.namespace, validate(p)]));
  const installed = read("cartridges");
  for (const p of Array.isArray(installed) ? installed : []) {
    try {
      validate(p);
      if (!worlds.has(p.namespace)) worlds.set(p.namespace, p);
    } catch {}
  }
  let pack = worlds.get(read("active")) || bell,
    state,
    history,
    previous,
    tab;
  function restore() {
    history = [];
    state = initial();
    const saved = read("run." + pack.namespace);
    if (
      saved?.edition === JSON.stringify(pack) &&
      Array.isArray(saved.actions) &&
      saved.actions.length <= 2000
    ) {
      try {
        for (const a of saved.actions) {
          state = step(pack, state, a);
          history.push(a);
        }
      } catch {
        history = [];
        state = initial();
      }
    }
    previous = read("notes." + pack.namespace) || {};
    recordCrossing();
  }
  function switchPack(p) {
    pack = p;
    write("active", p.namespace);
    restore();
  }
  restore();
  const by = (id) => pack.records.find((r) => r.id === id);
  const role = (k) => by(pack.rules[k]).name;
  const buttons = (a, label, secondary = false) =>
    '<button data-act="' +
    a +
    '" class="' +
    (secondary ? "secondary" : "") +
    '">' +
    esc(label) +
    "</button>";
  const label = {
    enter: "Enter the dungeon",
    observe: "Wait and observe",
    gather: "Gather two charges",
    brace: "Brace",
    push: "Push",
    ring: "Ring the tool",
    cross: "Cross the passage",
  };
  function save() {
    write("run." + pack.namespace, {
      edition: JSON.stringify(pack),
      actions: history,
    });
    recordCrossing();
  }
  function recordCrossing() {
    const receipt = fieldReceipt(pack, state, history);
    if (receipt && !read(receipt.id)) write(receipt.id, receipt);
  }
  function renderPlay(focus = false) {
    const s = state,
      first = s.stage === "first",
      fight = first || s.stage === "last",
      active = fight ? beat(pack, s) : "closed",
      arrival = s.stage === "landing";
    const titles = {
      landing: pack.title,
      approach: "At the threshold",
      first: role("first"),
      bench: by(pack.records.find((r) => r.type === "crafting").id).name,
      last: role("last"),
      seam: role("destination"),
      complete: "The crossing is yours.",
      lost: "Back on the line.",
    };
    const stages = ["approach", "first", "bench", "last", "seam"],
      stageLabels = [
        "Approach",
        "First contact",
        "Tuning bench",
        "Deep encounter",
        "Passage",
      ];
    const descriptions = {
      landing: pack.subtitle,
      approach: pack.approach,
      bench:
        "You have one " +
        role("core") +
        " and one " +
        role("mana") +
        ". Which setting will you carry?",
      seam: by(pack.rules.destination).text,
      complete: pack.crossing,
      lost: s.log,
    };
    const available = choices(s)
      .map((a, i) => buttons(a, label[a] || role(a), i > 0))
      .join("");
    const cue = fight
      ? '<p class="feedback"><b>' +
        (active === "closed" ? "Folded" : "Open") +
        "</b> · " +
        esc(pack.cues[active]) +
        "</p>"
      : "";
    const region =
      '<div class="art"><canvas aria-label="Engraved field diagram showing ' +
      (active === "open" ? "open" : "folded") +
      ' movement"></canvas><span class="plate">AETHERFORGE FIELD ATLAS</span><span class="legend">' +
      esc(fight ? role(first ? "first" : "last") : pack.title) +
      " · " +
      (active === "open" ? "open study" : "folded study") +
      "</span></div>";
    let extra = "";
    if (s.stage === "approach")
      extra =
        '<p class="sub">Observe to start on an opening with full breath. Gather to bank two charges and spend one breath.</p>';
    if (fight)
      extra =
        '<p class="sub">Brace on a folded beat to catch a charge. Push on an open beat to loosen grip. ' +
        (s.tool === "pulseTool"
          ? "Ring on an opening for three grip per charge."
          : s.tool === "guardTool"
            ? "Your cuff turns each guarded wave into two grip."
            : "") +
        "</p>";
    if (s.stage === "bench")
      extra =
        '<p class="sub"><b>' +
        esc(role("pulseTool")) +
        "</b> · Ring during an opening for three grip. <b>" +
        esc(role("guardTool")) +
        "</b> · Brace during a wave for two grip.</p>";
    if (s.stage === "complete")
      extra =
        '<p class="feedback">' +
        (s.route === "observe"
          ? "Field observation · The feeding bed is intact."
          : "Field observation · The disturbed bed will need another cycle to settle.") +
        '</p><p class="sub">Field plate earned · ' +
        esc(role(s.tool)) +
        " · " +
        s.reads +
        " successful reads.</p>";
    if (arrival || s.stage === "complete") {
      const journal = summarizeJournal(pack, read, (actions) =>
        actions.reduce(
          (result, action) => step(pack, result, action),
          initial(),
        ),
      );
      if (journal.crossings)
        extra +=
          '<div class="stats" aria-label="Local expedition progress"><span>Field XP ' +
          journal.fieldXP +
          "</span><span>Tool mastery " +
          journal.mastery +
          "/2</span><span>Routes and fittings " +
          journal.crossings +
          "/4</span></div>";
    }
    main.innerHTML =
      '<article class="spread">' +
      region +
      '<div class="copy"><p class="kicker">' +
      (pack.namespace === "bellwater"
        ? "Arcanea · Proposed field expedition"
        : "Independent realm · Field expedition") +
      '</p><h1 tabindex="-1">' +
      esc(titles[s.stage]) +
      '</h1><p class="lead">' +
      esc(
        fight
          ? by(pack.rules[first ? "first" : "last"]).text
          : descriptions[s.stage],
      ) +
      "</p>" +
      cue +
      (fight
        ? '<div class="stats"><span>Breath ' +
          s.breath +
          "/6</span><span>Grip " +
          s.hold +
          "</span><span>Charge " +
          s.charge +
          "/3</span></div>"
        : "") +
      (!arrival && !["approach", "lost", "complete"].includes(s.stage)
        ? '<p class="sub" role="status">' + esc(s.log) + "</p>"
        : "") +
      extra +
      '<div class="actions">' +
      available +
      (s.stage === "complete" ? buttons("print", "Print field plate") : "") +
      (s.stage === "complete"
        ? buttons("receipt", "Export crossing receipt", true)
        : "") +
      (["complete", "lost"].includes(s.stage)
        ? buttons("reset", "New expedition", true)
        : "") +
      (arrival
        ? '<a class="button secondary" href="#codex">Field codex</a>'
        : "") +
      "</div>" +
      (arrival
        ? '<p class="sub">A turn-based field expedition · Two encounters · Play at your own pace</p>'
        : "") +
      (arrival && previous.lastTell
        ? '<p class="feedback">Previous field note · ' +
          esc(previous.lastTell) +
          "</p>"
        : "") +
      "</div></article>" +
      '<section class="section"><h2>Expedition route</h2><ol class="route">' +
      stageLabels
        .map(
          (v, i) =>
            '<li class="' +
            (s.stage === stages[i] ? "active" : "") +
            '">' +
            v +
            "</li>",
        )
        .join("") +
      "</ol></section>" +
      (fight
        ? "<details><summary>Expedition journal</summary><p>" +
          esc(role("first")) +
          " → " +
          esc(role("last")) +
          ". Actions recorded: " +
          history.length +
          ".</p></details>"
        : "") +
      (!storageOK
        ? '<p class="feedback">This browser could not save progress. Keep this tab open to finish.</p>'
        : "");
    const canvas = main.querySelector("canvas");
    draw(
      canvas,
      active === "open",
      pack.namespace !== "bellwater",
      s.stage === "complete",
      s.stage === "last",
    );
    if (fight) void paintCreatorArt(canvas, pack, pack.rules[s.stage], active);
    if (focus) main.querySelector("h1").focus({ preventScroll: true });
  }
  function download(name, obj) {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(obj, null, 2) + "\n"], {
        type: "application/json",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  function printPlate() {
    document.querySelector(".printplate")?.remove();
    const plate = document.createElement("article");
    plate.className = "printplate";
    plate.innerHTML =
      "<p>Arcanea · Aetherforge field atlas</p><h1>" +
      esc(pack.title) +
      '</h1><img alt="Completed field plate"><h2>' +
      esc(role(state.tool)) +
      "</h2><p>" +
      esc(pack.crossing) +
      "</p><p>" +
      state.reads +
      " successful reads · " +
      esc(pack.namespace) +
      " · Edition " +
      esc(pack.version) +
      "</p>";
    plate.querySelector("img").src = main.querySelector("canvas").toDataURL();
    document.body.append(plate);
    plate
      .querySelector("img")
      .decode()
      .then(() => window.print());
  }
  main.addEventListener("click", (e) => {
    const a = e.target.closest("[data-act]")?.dataset.act;
    if (!a) return;
    if (a === "print") {
      printPlate();
      return;
    }
    if (a === "receipt") {
      const receipt = fieldReceipt(pack, state, history);
      if (receipt) download(pack.namespace + ".field-receipt.json", receipt);
      return;
    }
    if (a === "reset") {
      state = initial();
      history = [];
    } else {
      const lastBeat = ["first", "last"].includes(state.stage)
        ? beat(pack, state)
        : null;
      state = step(pack, state, a);
      history.push(a);
      if (state.stage === "lost") {
        previous.lastTell = pack.cues[lastBeat];
        write("notes." + pack.namespace, previous);
      }
    }
    save();
    renderPlay(true);
  });
  function renderCodex(gate) {
    main.innerHTML =
      '<p class="kicker">Arcanea · Reference and field notes</p><h1 class="smalltitle">Field codex</h1><p class="lead">Trace a creature to its habitat, a tool to its material, or a Gate to its bonded pair.</p><div class="controls"><label>Find an entry<input id="query" type="search" placeholder="Name, material or frequency"></label><label>Collection<select id="filter"><option value="all">All entries</option><option value="gate">Ten Gates</option><option value="realm">Current realm</option></select></label></div><p id="count" class="sub" role="status"></p><div class="cards" id="entries"></div><p class="sub">' +
      esc(canon.note) +
      ' <a href="' +
      canon.sources.lock +
      '">Locked source</a> · <a href="' +
      canon.sources.atlas +
      '">Dungeon Atlas</a> · <a href="' +
      canon.sources.legend +
      '">Legend VIII</a></p><aside class="field-invitation"><div><h2>Field expedition</h2><p>' +
      esc(pack.subtitle) +
      '</p></div><a class="button" href="#play">Play ' +
      esc(pack.title) +
      "</a></aside>";
    const q = main.querySelector("#query"),
      f = main.querySelector("#filter"),
      entries = main.querySelector("#entries");
    if (gate) {
      q.value = gate.guardian;
      f.value = "gate";
    }
    function show() {
      const cards = [
        ...canon.gates.map((g) => ({
          id: g.id,
          guardian: g.guardian.toLowerCase(),
          type: "gate",
          label: "Locked · Gate relationship",
          name: g.gate,
          text:
            g.hz +
            " Hz · " +
            g.guardian +
            " / " +
            g.godbeast +
            ". " +
            g.domain +
            ".",
          notes:
            "Atlas temple: " + g.temple + ". Legend VIII root: " + g.root + ".",
          links: [],
        })),
        ...pack.records.map((r) => ({
          ...r,
          label:
            (pack.namespace === "bellwater" ? "Proposal" : "Creator realm") +
            " · " +
            r.type,
          notes: "",
        })),
      ].filter(
        (v) =>
          (f.value === "all" ||
            (v.type === "gate" ? "gate" : "realm") === f.value) &&
          [v.name, v.text, v.label, v.notes]
            .join(" ")
            .toLowerCase()
            .includes(q.value.trim().toLowerCase()),
      );
      main.querySelector("#count").textContent =
        cards.length + (cards.length === 1 ? " entry" : " entries");
      entries.innerHTML =
        cards
          .map(
            (v) =>
              '<article class="card"><p class="kicker">' +
              esc(v.label) +
              "</p><h3>" +
              esc(v.name) +
              "</h3><p>" +
              esc(v.text) +
              '</p><p class="sub">' +
              esc(v.notes) +
              "</p>" +
              (v.guardian
                ? '<a class="profile-link" href="#guardians/' +
                  esc(v.guardian) +
                  '">View Guardian</a>'
                : "") +
              v.links
                .map(
                  (id) =>
                    '<button class="secondary" data-ref="' +
                    esc(id) +
                    '">' +
                    esc(by(id).name) +
                    "</button>",
                )
                .join(" ") +
              "</article>",
          )
          .join("") ||
        '<p class="empty">No matching entries. Try a Gate name or a material.</p>';
    }
    entries.onclick = (e) => {
      const id = e.target.closest("[data-ref]")?.dataset.ref;
      if (id) {
        q.value = by(id).name;
        f.value = "realm";
        show();
        q.focus();
      }
    };
    q.oninput = f.onchange = show;
    show();
  }
  function renderFoundry() {
    main.innerHTML =
      '<p class="kicker">Creator tools · Realm format 1.0</p><h1 class="smalltitle">Realm foundry</h1><p class="lead">Give a place its own ecology, two creatures and a reason to cross. Play the result in the same expedition engine.</p><div class="cols"><section><h2>Play a realm</h2><label>Installed realms<select id="world"></select></label><div class="actions"><button id="use">Open expedition</button><button id="export" class="secondary">Export JSON</button></div><p class="sub">Exports contain the rules and the complete local registry. A text editor or an agent can author the same format.</p><div class="links"><a href="./ontology.json">Universal ontology</a><a href="./realm.schema.json">Realm schema</a><a href="./reedglass.json">Example cartridge</a><a href="./reedglass.world.arcanea.json">World SDK manifest</a></div></section><section><h2>Create a realm</h2><label>Realm name<input id="title" placeholder="Your realm title" maxlength="100"></label><label>Namespace<input id="ns" placeholder="your-realm" maxlength="40"></label><details><summary>Write the field encounter</summary><label>Opening premise<input id="premise" placeholder="What does this place stand to lose?"></label><label>First creature<input id="animal" placeholder="Name the first resident"></label><label>Pressure cue<input id="pressure" placeholder="What changes before the creature strikes?"></label><label>Opening cue<input id="opening" placeholder="What tells the player it is safe to act?"></label></details><button class="secondary" id="make">Prepare independent template</button><label class="section">Realm JSON<textarea id="draft" spellcheck="false" placeholder="Prepare a template above, paste a realm, or import a file below."></textarea></label><label>Import a JSON file<input id="file" type="file" accept=".json,application/json"></label><button id="install">Validate and play</button><p class="msg" role="status" id="msg"></p></section></div>';
    const el = (id) => main.querySelector("#" + id),
      select = el("world"),
      draft = el("draft"),
      msg = el("msg");
    for (const p of worlds.values())
      select.add(new Option(p.title, p.namespace));
    select.value = pack.namespace;
    el("use").onclick = () => {
      switchPack(worlds.get(select.value));
      location.hash = "play";
    };
    el("export").onclick = () =>
      download(select.value + ".json", worlds.get(select.value));
    el("make").onclick = () => {
      try {
        const p = fork(reed, el("ns").value.trim(), el("title").value.trim());
        for (const [id, key] of [
          ["pressure", "closed"],
          ["opening", "open"],
        ])
          if (el(id).value.trim()) p.cues[key] = el(id).value.trim();
        if (el("premise").value.trim()) p.subtitle = el("premise").value.trim();
        if (el("animal").value.trim()) {
          const first = p.records.find((r) => r.id === p.rules.first);
          first.name = el("animal").value.trim();
          first.text = p.cues.closed + " " + p.cues.open;
        }
        validate(p);
        draft.value = JSON.stringify(p, null, 2);
        msg.textContent =
          "Template ready. Edit its creatures, cues and destination below.";
      } catch (e) {
        msg.textContent = e.message;
      }
    };
    el("file").onchange = async (e) => {
      try {
        const f = e.target.files[0];
        if (!f) return;
        if (f.size > 256000) throw Error("Use a cartridge under 256 KB.");
        draft.value = await f.text();
        msg.textContent = "File loaded. Validate to play.";
      } catch (e) {
        msg.textContent = e.message;
      }
    };
    el("install").onclick = () => {
      try {
        if (draft.value.length > 256000)
          throw Error("Use a cartridge under 256 KB.");
        const p = validate(JSON.parse(draft.value));
        if (
          worlds.has(p.namespace) &&
          JSON.stringify(worlds.get(p.namespace)) !== JSON.stringify(p)
        )
          throw Error(
            "This namespace is installed. Fork with a fresh namespace to keep both versions.",
          );
        worlds.set(p.namespace, p);
        write(
          "cartridges",
          [...worlds.values()].filter(
            (x) => !["bellwater", "reedglass"].includes(x.namespace),
          ),
        );
        switchPack(p);
        location.hash = "play";
      } catch (e) {
        msg.textContent = e.message;
      }
    };
    mountCreatorArt(main, select, (namespace) => worlds.get(namespace));
  }
  function route() {
    // The skip link targets the current screen and never changes the active route.
    if (location.hash === "#main") return;
    const [screen, name] = location.hash.slice(1).split("/");
    tab = ["guardians", "codex", "foundry"].includes(screen) ? screen : "play";
    const gate = canon.gates.find(
      (entry) => entry.guardian.toLowerCase() === name,
    );
    for (const a of document.querySelectorAll("nav a")) {
      a.removeAttribute("aria-current");
      if (a.hash === "#" + tab) a.setAttribute("aria-current", "page");
    }
    if (tab === "guardians") renderGuardian(main, canon.gates, gate, esc);
    else if (tab === "codex") renderCodex(gate);
    else if (tab === "foundry") renderFoundry();
    else renderPlay();
    if (routeHasRendered) main.focus({ preventScroll: true });
    routeHasRendered = true;
    window.scrollTo(0, 0);
  }
  let routeHasRendered = false;
  document.querySelector(".skip").addEventListener("click", (event) => {
    event.preventDefault();
    main.focus();
  });
  window.addEventListener("hashchange", route);
  route();
} catch (err) {
  main.textContent =
    "The field book could not open. Reload to try again. " + err.message;
}
