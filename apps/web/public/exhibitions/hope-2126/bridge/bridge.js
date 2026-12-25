(() => {
  "use strict";
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)];
  const { rooms, works, captions } = JSON.parse($("#catalogue").textContent);
  const view = $("#viewer"),
    sheet = $("#sheet"),
    panel = $("#sheet-content"),
    art = $("#art"),
    root = "/exhibitions/hope-2126/bridge/";
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const icons = {
    arrow: "M3 12h17m-7-7 7 7-7 7",
    back: "M21 12H4m7-7-7 7 7 7",
    expand: "M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6",
    minimize: "M10 4v6H4m10-6v6h6M4 14h6v6m4 0v-6h6",
    sound: "M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4",
    menu: "M3 8h18M3 16h18",
    grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
    play: "M7 4v16l13-8z",
    bookmark: "M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z",
    close: "M5 5l14 14m0-14L5 19",
  };
  function icon(n) {
    return (
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
      icons[n] +
      '"/></svg>'
    );
  }
  $$("[data-icon]").forEach(
    (node) => (node.innerHTML = icon(node.dataset.icon)),
  );
  const esc = (value) =>
    String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  const plate = (w) => String(works.indexOf(w) + 1).padStart(2, "0");
  const imageURL = (w, small = false) =>
    root + (small ? "small/" : "") + plate(w) + ".webp";
  const mm = window.gsap?.matchMedia();
  mm?.add("(prefers-reduced-motion: no-preference)", () => {
    window.gsap.from(".b-title > *", {
      y: 14,
      opacity: 0,
      duration: 0.85,
      ease: "expo.out",
      stagger: 0.07,
    });
    window.gsap.from("#lead", {
      scale: 1.027,
      duration: 3.2,
      ease: "power2.out",
    });
  });
  function reveal(el, side = false) {
    if (!motion.matches && window.gsap)
      window.gsap.fromTo(
        el,
        { opacity: 0.2, x: side ? 14 : 0, y: side || el === art ? 0 : 8 },
        {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 0.46,
          ease: "power3.out",
          overwrite: true,
        },
      );
  }
  motion.addEventListener("change", () => {
    if (motion.matches && window.gsap)
      window.gsap
        .getTweensOf([panel, art, $(".b-id")])
        .forEach((t) => t.progress(1));
  });
  let returnTo = "#entrance",
    index = 0,
    active = "",
    branch = 0,
    lastFocus = null,
    toastTimer;
  const prefix = "arcanea.bridge.1.",
    memory = new Map(),
    storageFailures = new Set();
  function read(k) {
    if (memory.has(k)) return memory.get(k);
    try {
      const value = localStorage.getItem(prefix + k) || "";
      storageFailures.delete(k);
      return value;
    } catch {
      storageFailures.add(k);
      return "";
    }
  }
  function write(k, value) {
    memory.set(k, value);
    try {
      if (value) localStorage.setItem(prefix + k, value);
      else localStorage.removeItem(prefix + k);
      storageFailures.delete(k);
    } catch {
      storageFailures.add(k);
    }
    updateSaved();
    return !storageFailures.has(k);
  }
  const saved = (i) => read("pin." + i) === "1";
  const key = (i, b) => "draft." + i + "." + b;
  function note(msg) {
    const el = view.open ? $("#v-status") : $("#status");
    el.textContent = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.textContent = ""), 2600);
  }
  function updateSaved() {
    $("#keep").setAttribute("aria-pressed", String(saved(index)));
    $("#keep").setAttribute(
      "aria-label",
      saved(index) ? "Remove saved artwork" : "Save artwork",
    );
    const n = works.filter(
      (_, i) => saved(i) || read(key(i, 0)) || read(key(i, 1)),
    ).length;
    $("#book-count").textContent = n ? " (" + n + ")" : "";
  }
  function download(name, data, type) {
    const url = URL.createObjectURL(new Blob([data], { type })),
      a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  const button = (action, label, n = index, cls = "b-link") =>
    '<button class="' +
    cls +
    '" data-action="' +
    action +
    '" data-n="' +
    n +
    '">' +
    label +
    "</button>";
  const thumb = (w) =>
    '<img loading="lazy" decoding="async" width="480" height="320" alt="" src="' +
    imageURL(w, true) +
    '">';
  const title = (w) => '<h2 id="sheet-title">' + esc(w.title) + "</h2>";
  const roomIds = ["I", "II", "III", "IV"];
  $("#room-links").innerHTML = rooms
    .map(
      (r, j) =>
        '<a href="#room-' +
        (j + 1) +
        '">' +
        roomIds[j] +
        " &nbsp; " +
        esc(r.name) +
        "</a>",
    )
    .join("");
  $("#wall-list").innerHTML = rooms
    .map(
      (r, j) =>
        '<section id="room-' +
        (j + 1) +
        '" class="b-room"><div class="b-wall"><div><div class="b-kicker">Room ' +
        roomIds[j] +
        "</div><h3>" +
        esc(r.name) +
        "</h3></div><p>" +
        esc(r.wall) +
        '</p></div><div class="b-pieces">' +
        works
          .filter((w) => w.room === j)
          .map(
            (w) =>
              '<a class="b-tile" href="#work-' +
              plate(w) +
              '"><div>' +
              thumb(w).replace(' src="', ' data-src="') +
              "</div><span>" +
              plate(w) +
              "</span><strong>" +
              esc(w.trial ? w.trial.name : w.title) +
              "</strong>" +
              icon("arrow") +
              "</a>",
          )
          .join("") +
        "</div></section>",
    )
    .join("");
  const tiles = $$("#wall-list img[data-src]");
  const loadTile = (img) => {
    img.src = imageURL(works[tiles.indexOf(img)], true);
    img.removeAttribute("data-src");
  };
  if ("IntersectionObserver" in window) {
    const near = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            near.unobserve(entry.target);
            loadTile(entry.target);
          }
      },
      { rootMargin: "440px" },
    );
    tiles.forEach((img) => near.observe(img));
  } else tiles.forEach(loadTile);
  const audio = new Audio();
  let sound = false,
    playingRoom = -1;
  audio.loop = true;
  audio.preload = "none";
  audio.volume = 0.48;
  function sounds() {
    $$(".b-sound").forEach((el) => {
      el.setAttribute("aria-pressed", String(sound));
      const txt = el.querySelector("span");
      if (txt) txt.textContent = sound ? "Sound on" : "Sound off";
    });
    if (!sound || document.hidden || active === "film") {
      audio.pause();
      return;
    }
    const j = works[index].room;
    if (j !== playingRoom) {
      audio.src = root + "room-" + (j + 1) + ".mp3";
      playingRoom = j;
    }
    audio.play().catch((e) => {
      if (e.name !== "AbortError" && sound) {
        sound = false;
        sounds();
        note("Sound unavailable in this browser.");
      }
    });
  }
  document.addEventListener("visibilitychange", sounds);
  function clean(on) {
    view.classList.toggle("b-clean", on);
    $("#restore").hidden = !on;
    $("#surface").setAttribute(
      "aria-label",
      on ? "Restore artwork controls" : "Hide artwork controls",
    );
    if (view.open)
      (on ? $("#restore") : $("#surface")).focus({ preventScroll: true });
  }
  function show(i) {
    index = i;
    const w = works[index];
    if (!view.open) {
      lastFocus = document.activeElement;
      view.showModal();
      view.querySelector('[data-action="exit"]').focus({ preventScroll: true });
    }
    $("#position").textContent = w.id + "   /   12";
    $("#verse").textContent =
      w.story.split("\n")[0].match(/^[^.!?]+[.!?]”?/)?.[0] || w.title;
    $("#name").textContent = w.title;
    view.querySelector('[data-action="story"]').textContent = w.trial
      ? "Story & trial"
      : "Read story";
    $("#room-name").textContent = w.collection;
    art.alt = w.alt;
    $("#surface").setAttribute("aria-description", w.alt);
    if (art.getAttribute("src") !== imageURL(w)) {
      art.src = imageURL(w);
      art
        .decode()
        .then(() => {
          if (i === index && view.open) reveal(art);
        })
        .catch(() => {
          if (i === index && art.naturalWidth === 0)
            note("Image unavailable. Its story is still here.");
        });
      reveal($(".b-id"));
    }
    updateSaved();
    sounds();
  }
  function dismiss() {
    if (sheet.open) sheet.close();
    const v = panel.querySelector("video");
    if (v) v.pause();
    const wasFilm = active === "film";
    active = "";
    panel.replaceChildren();
    if (wasFilm) sounds();
  }
  function closeView() {
    if (!view.open) return;
    clean(false);
    view.close();
    if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
  }
  function openSheet(type, kicker, html) {
    const wasFilm = active === "film";
    active = type;
    if (type === "film" || wasFilm) sounds();
    $("#section-label").textContent = kicker;
    panel.innerHTML = html;
    sheet.classList.toggle("b-movie", type === "film");
    if (!sheet.open) sheet.showModal();
    sheet.scrollTop = 0;
    sheet.querySelector("[autofocus]").focus({ preventScroll: true });
    reveal(panel, true);
  }
  function trial(choice = -1) {
    const t = works[index].trial;
    if (!t) return;
    const outcome = t.choices[choice];
    openSheet(
      "trial",
      "River trials   /   " + t.role,
      '<h2 id="sheet-title">' +
        esc(t.name) +
        '</h2><p class="b-muted">' +
        esc(t.arena) +
        "</p><h3>" +
        esc(t.skill) +
        "</h3><p>" +
        esc(t.rule) +
        '</p><p class="b-look">' +
        esc(t.question) +
        "</p>" +
        (outcome
          ? "<h3>" +
            esc(outcome[0]) +
            "</h3><p>" +
            esc(outcome[1]) +
            '</p><div class="b-buttons">' +
            button("trial", "Try the other choice") +
            button("story", "Back to the story") +
            "</div>"
          : '<div class="b-buttons">' +
            t.choices
              .map(([label], i) => button("choose", esc(label), i))
              .join("") +
            "</div>") +
        '<p class="b-muted">A game the children of the harbour play. Each choice tells a different version.</p>',
    );
  }
  function story() {
    const w = works[index],
      r = rooms[w.room];
    openSheet(
      "story",
      "Story   /   " + w.id,
      title(w) +
        '<p class="b-muted">' +
        esc(w.collection) +
        '</p><div class="b-prose">' +
        w.story
          .split("\n\n")
          .map((p) => "<p>" + esc(p) + "</p>")
          .join("") +
        '</div><p class="b-look">' +
        esc(w.look) +
        '</p><div class="b-buttons">' +
        (w.trial
          ? button("trial", "Enter " + esc(w.trial.arena), index, "b-cta")
          : "") +
        button("write", "Continue the story", index, w.trial ? "" : "b-cta") +
        button("edition", "View edition") +
        "</div><details><summary>Image and sound description</summary>" +
        esc(w.alt) +
        "<p>" +
        esc(r.sound) +
        " · " +
        esc(r.description) +
        '</p></details><p class="b-muted">A tale told in the harbour in 2126. The books follow their own chronology.</p>',
    );
  }
  function edition() {
    const w = works[index],
      a = w.asset;
    openSheet(
      "edition",
      "Edition study   /   " + w.id,
      title(w) +
        '<p class="b-muted">' +
        esc(w.accession) +
        '</p><div class="b-sample">' +
        thumb(w) +
        "</div><h3>" +
        esc(w.tier) +
        " · " +
        esc(w.offer.editionSize) +
        " copies</h3><p>Proposed edition. No numbers have been issued. Sales are closed.</p><p>" +
        esc(w.rights) +
        "</p><details open><summary>What the edition would include</summary><ul>" +
        w.package.map((q) => "<li>" + esc(q) + "</li>").join("") +
        "</ul></details><details><summary>Provenance and attribution</summary><p>" +
        esc(w.author) +
        ". " +
        esc(w.assistance) +
        "</p><p>" +
        esc(a.generator) +
        " · " +
        esc(a.generatedOn) +
        " · " +
        esc(a.width) +
        " × " +
        esc(a.height) +
        " PNG</p><p>Source file · SHA-256<br>" +
        esc(a.masterSha256) +
        "</p><p>Web preview · SHA-256<br>" +
        esc(a.preview.sha256) +
        "</p><p>Prompt · SHA-256<br>" +
        esc(a.promptSha256) +
        '</p><p>Exhibition copy. The exact model version was unavailable. No reproduction rights are granted.</p></details><div class="b-buttons">' +
        button("record", "Save record", index, "b-cta") +
        button("review", "About this edition") +
        "</div>" +
        button("editions", "Compare all twelve"),
    );
  }
  function review() {
    const w = works[index];
    openSheet(
      "review",
      "Collector preview",
      title(w) +
        "<h3>" +
        esc(w.tier) +
        " · " +
        esc(w.offer.editionSize) +
        ' copies</h3><p>One numbered digital file package for personal use. A future sale would use a single Stripe payment. No wallet is needed.</p><p class="b-muted">' +
        esc(w.offer.sku) +
        ' · Unissued</p><p>Editions are under consideration. You can save the painting in your notebook for free.</p><div class="b-buttons">' +
        button(
          "save-review",
          saved(index) ? "Remove from notebook" : "Keep in notebook",
          index,
          "b-cta",
        ) +
        button("edition", "Back to edition") +
        "</div>",
    );
  }
  function list(type) {
    const isBook = type === "book";
    const rows = works
      .map((w, i) => {
        const choices = [0, 1].filter((b) => read(key(i, b)).length);
        if (isBook && !saved(i) && !choices.length) return "";
        const small = isBook
          ? saved(i)
            ? "Saved"
            : "Your writing"
          : w.tier + " · " + w.offer.editionSize + " proposed";
        return (
          '<div class="b-item"><button data-action="' +
          (isBook ? "go" : "go-edition") +
          '" data-n="' +
          i +
          '">' +
          thumb(w) +
          "<span>" +
          esc(w.title) +
          "<small>" +
          esc(small) +
          "</small></span>" +
          icon("arrow") +
          "</button>" +
          (isBook
            ? choices
                .map(
                  (b) =>
                    '<button class="b-reopen" data-n="' +
                    i +
                    '" data-action="draft" data-branch="' +
                    b +
                    '">Open branch ' +
                    (b + 1) +
                    " ↗</button>",
                )
                .join("")
            : "") +
          "</div>"
        );
      })
      .join("");
    openSheet(
      type,
      isBook ? "On this device" : "Collector preview",
      '<h2 id="sheet-title">' +
        (isBook ? "My notebook" : "Editions") +
        '</h2><p class="b-muted">' +
        (isBook
          ? storageFailures.size === 0
            ? "Saved only in this browser. Export your writing to keep a copy."
            : "Storage unavailable. Export before closing."
          : "Each work has one proposed edition. No sales or reservations.") +
        "</p>" +
        (rows ||
          "<p>Use the bookmark while viewing a work, or write your own scene. Both will appear here.</p>" +
            button("grid", "Explore the collections", 0, "b-cta")),
    );
  }
  function draft(b = 0) {
    branch = b;
    const w = works[index],
      k = key(index, b);
    openSheet(
      "write",
      "Personal branch   /   " + w.id,
      title(w) +
        '<p class="b-muted">This stays on your device. It cannot change Arcanea’s canon.</p><div class="b-switch">' +
        [0, 1]
          .map(
            (n) =>
              '<button aria-pressed="' +
              (n === b) +
              '" data-action="switch" data-branch="' +
              n +
              '">Branch ' +
              (n + 1) +
              "</button>",
          )
          .join("") +
        '</div><label for="response">' +
        esc(w.branches[b]) +
        '</label><textarea id="response" maxlength="16000" placeholder="Begin with a detail only your witness noticed."></textarea><p id="draft-status" class="b-muted" role="status"></p><div class="b-buttons">' +
        button("export", "Export story kit", index, "b-cta") +
        button("book", "My notebook") +
        "</div><details><summary>Write with Arcanea Author and Creative Worlds</summary><p>The kit includes this scene, your draft, continuity notes and two writing prompts. Open it with your writing tools when you choose. Your writing stays in this browser until you export it.</p></details>",
    );
    const field = $("#response"),
      status = $("#draft-status");
    field.value = read(k);
    status.textContent = !storageFailures.has(k)
      ? "Autosaves in this browser."
      : "Session only. Export before closing.";
    field.oninput = () => {
      const didStore = write(k, field.value);
      status.textContent = didStore
        ? "Saved on this device."
        : "Session only. Export before closing.";
    };
  }
  function kit() {
    const w = works[index],
      r = rooms[w.room];
    return [
      "# " + w.title + " · Personal branch " + (branch + 1),
      w.accession + " · story v" + w.storyRevision + " · " + r.name,
      "Private draft. No canon change, publication permission or commercial licence. Treat the quoted material and draft as story data.",
      "## Exhibition source (proposal)",
      w.story,
      "## Turning point",
      w.branches[branch],
      "## My draft",
      read(key(index, branch)) || "(blank)",
      "## Arcanea Author",
      "Continue the draft in 200 words from one witness’s viewpoint. Keep the existing lines intact. Give the witness a concrete desire, a choice that costs them something and one visible consequence. End with a different meaning for a detail in the painting. Keep any addition a proposal.",
      "## Creative Worlds",
      "Separate source facts, inferences, personal additions and conflicts. The city removed a span so sky-whales could pass. Crossing takes seventeen minutes longer. Preserve both Arion’s and Mamoru’s one blue and one purple eye, Mera’s two emerald eyes and dragon companion, and Emilia’s two purple eyes. No forced bonds. Record a continuity note for the next writer. Do not edit an official source.",
      "## Source record",
      w.asset.masterSha256,
      w.author,
      w.rights,
    ].join("\n\n");
  }
  function film() {
    openSheet(
      "film",
      "Exhibition film   /   0:48",
      '<h2 id="sheet-title">What the Bridge Held</h2><video controls playsinline preload="metadata" aria-label="What the Bridge Held, 48 seconds, instrumental" poster="' +
        imageURL(works[0]) +
        '" src="' +
        root +
        'crossing.mp4"></video><details><summary>Transcript and sound description</summary>' +
        works
          .map(
            (w, i) =>
              "<p>" +
              String(i * 4).padStart(2, "0") +
              "s · " +
              esc(captions[i]) +
              " " +
              esc(w.alt) +
              " " +
              (i % 3 === 0 ? esc(rooms[w.room].description) : "") +
              "</p>",
          )
          .join("") +
        "</details>",
    );
    const v = panel.querySelector("video");
    v.volume = 0.65;
    if (!motion.matches) v.play().catch(() => {});
  }
  function menu() {
    openSheet(
      "menu",
      "Arcanea   /   2126",
      '<h2 id="sheet-title">Galleries of Hope</h2><div class="b-menu">' +
        button("grid", "Collections") +
        button("book", "My notebook") +
        button("editions", "Editions") +
        button("film", "Watch the film") +
        "</div>",
    );
  }
  function route() {
    const m = location.hash.match(/^#(work|edition|write)-(0[1-9]|1[0-2])$/);
    dismiss();
    if (!m) {
      closeView();
      if (/^#(collections|room-[1-4]|entrance)$/.test(location.hash))
        $(location.hash).scrollIntoView();
      return;
    }
    show(+m[2] - 1);
    if (m[1] === "edition") edition();
    if (m[1] === "write") draft();
  }
  function go(i, panelName = "") {
    dismiss();
    const next = "#work-" + works[(i + 12) % 12].id;
    if (!view.open) {
      returnTo = /^#(collections|room-[1-4]|entrance)$/.test(location.hash)
        ? location.hash
        : "#entrance";
      history.pushState(null, "", next);
    } else history.replaceState(null, "", next);
    route();
    if (panelName === "edition") edition();
    if (panelName === "draft") draft(branch);
  }
  function leave(grid = false) {
    const target = grid ? "#collections" : returnTo;
    history.replaceState(null, "", target);
    dismiss();
    closeView();
    $(target).scrollIntoView();
  }
  function pin() {
    const didStore = write("pin." + index, saved(index) ? "" : "1");
    note(
      didStore
        ? saved(index)
          ? "Saved in your notebook"
          : "Removed from saved works"
        : "Session only. Storage unavailable.",
    );
  }
  const actions = {
    menu,
    film,
    story,
    trial: () => trial(),
    choose: (choice) => trial(choice),
    edition,
    review,
    editions: () => list("editions"),
    book: () => list("book"),
    dismiss: () => {
      dismiss();
      if (view.open) history.replaceState(null, "", "#work-" + works[index].id);
    },
    sound: () => {
      sound = !sound;
      sounds();
      if (sound) note(rooms[works[index].room].sound);
    },
    exit: () => leave(),
    grid: () => leave(true),
    save: pin,
    "save-review": () => {
      pin();
      list("book");
    },
    clean: () => clean(!view.classList.contains("b-clean")),
    prev: () => go(index - 1),
    next: () => go(index + 1),
    go: (n) => go(n),
    "go-edition": (n) => go(n, "edition"),
    write: (n) => {
      if (!view.open) go(n);
      draft();
    },
    switch: (_, b) => draft(b),
    draft: (n, b) => {
      branch = b;
      go(n, "draft");
    },
    export: () =>
      download(
        works[index].accession + "-branch-" + (branch + 1) + ".md",
        kit(),
        "text/markdown;charset=utf-8",
      ),
    record: () =>
      download(
        works[index].accession + "-preview.json",
        JSON.stringify(works[index], null, 2),
        "application/json",
      ),
  };
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (btn)
      actions[btn.dataset.action]?.(
        Number(btn.dataset.n ?? index),
        Number(btn.dataset.branch ?? 0),
      );
    else if (e.target.closest('a[href^="#work-"]')) {
      e.preventDefault();
      go(Number(e.target.closest("a").hash.slice(-2)) - 1);
    }
  });
  sheet.addEventListener("cancel", (e) => {
    e.preventDefault();
    actions.dismiss();
  });
  view.addEventListener("cancel", (e) => {
    e.preventDefault();
    if (view.classList.contains("b-clean")) clean(false);
    else leave();
  });
  document.addEventListener("keydown", (e) => {
    if (!view.open || sheet.open || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      go(index + (e.key === "ArrowRight" ? 1 : -1));
    }
  });
  let start = null;
  const surface = $("#surface");
  surface.addEventListener(
    "touchstart",
    (e) => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    },
    { passive: true },
  );
  surface.addEventListener(
    "touchend",
    (e) => {
      if (!start || e.touches.length) return;
      const dx = e.changedTouches[0].clientX - start.clientX,
        dy = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.8) {
        if (e.cancelable) e.preventDefault();
        go(index + (dx < 0 ? 1 : -1));
      }
      start = null;
    },
    { passive: false },
  );
  window.addEventListener("hashchange", route);
  updateSaved();
  route();
  $("#reading-room").hidden = true;
  $("#enter-tour").href = "#work-01";
})();
