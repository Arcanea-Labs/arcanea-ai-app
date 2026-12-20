(() => {
  "use strict";
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)];
  const { works, assets } = window.hope,
    fmt = (i) => String(i + 1).padStart(2, "0"),
    mod = (n) => ((n % works.length) + works.length) % works.length;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)"),
    key = "arcanea.hope.2126.v1";
  const icons = {
    down: "M12 3v18m-7-7 7 7 7-7",
    next: "M3 12h18m-7-7 7 7-7 7",
    prev: "M21 12H3m7-7-7 7 7 7",
    close: "M5 5l14 14M19 5 5 19",
    expand: "M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6",
    play: "M6 4l13 8-13 8Z",
    feather: "M3 21 16 8m-9 9 2-9 5-5a5 5 0 0 1 7 7l-6 6-8 1m5-5h6",
    heart: "M12 21S2 15 2 8.5C2 3 8 1 12 6c4-5 10-3 10 2.5C22 15 12 21 12 21Z",
    bag: "M4 7h16l1 14H3L4 7Zm4 2V6a4 4 0 1 1 8 0v3",
    menu: "M3 8h18M3 16h18",
    zoom: "M17 17l5 5M6 10h8m-4-4v8m9-4a9 9 0 1 1-18 0 9 9 0 1 1 18 0",
    minus: "M17 17l5 5M6 10h8m5 0a9 9 0 1 1-18 0 9 9 0 1 1 18 0",
  };
  const svg = (k) =>
    '<svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="' +
    (k === "play" ? "currentColor" : "none") +
    '" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    icons[k] +
    '"/></svg>';
  const ico = (k) => "<i>" + svg(k) + "</i>",
    esc = (x) =>
      String(x ?? "").replace(
        /[&<>"']/g,
        (c) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          })[c],
      );
  $$("[data-ico]").forEach((x) => (x.innerHTML = svg(x.dataset.ico)));
  let data = { saved: [], drafts: {}, bag: [] },
    durable = true;
  const plans = [
    {
      id: "FOLIO",
      title: "Digital folio",
      cost: 29,
      qty: "Open edition",
      benefit:
        "All twelve illustrated stories in a digital book, with writing prompts and an editable world starter.",
    },
    {
      id: "KEEPER",
      title: "Keeper",
      cost: 149,
      qty: "100 per artwork",
      benefit:
        "The folio, this artwork as a full-size PNG, a numbered collector record and a character writing kit.",
    },
    {
      id: "ATELIER",
      title: "Atelier",
      cost: 490,
      qty: "10 per artwork",
      benefit:
        "A separate numbered set with the folio, PNG and writing kit, plus a personal storyplate and one editorial response to your scene of up to 500 words.",
    },
  ];
  const sku = (i, p) => (p ? works[i].id : "GOH-2126") + "-" + plans[p].id;
  try {
    const v = JSON.parse(localStorage.getItem(key) || "null");
    if (v) {
      data.saved = works.map((_, i) => i).filter((i) => v.saved?.includes(i));
      for (const [i, w] of works.entries()) {
        const d = v.drafts?.[i];
        if (typeof d?.text === "string")
          data.drafts[i] = {
            text: d.text.slice(0, 6000),
            pick: [0, 1].includes(d.pick) ? d.pick : -1,
          };
      }
      for (const a of v.bag || [])
        if (
          Number.isInteger(a.i) &&
          works[a.i] &&
          Number.isInteger(a.p) &&
          plans[a.p] &&
          !data.bag.some((b) => sku(b.i, b.p) === sku(a.i, a.p))
        )
          data.bag.push({ i: a.i, p: a.p });
    }
  } catch {
    durable = false;
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      durable = true;
    } catch {
      durable = false;
    }
    $(".count").textContent = data.bag.length
      ? "(" + data.bag.length + ")"
      : "";
  }
  const stateMessage = () =>
    durable ? "Saved on this device" : "Temporary only. Export before closing.";
  let hero = 0,
    current = 0,
    mode = "",
    filter = "All",
    tier = 0,
    previous = "story",
    returnScroll = 0,
    opener = null;
  const dialog = $("#modal"),
    box = $("#content"),
    button = (a, t, c = "ghost", i = current) =>
      `<button data-a="${a}" data-i="${i}" class="${c}">${t}</button>`;
  const round = (a, k, title) =>
    `<button class="round" data-a="${a}" aria-label="${title}" title="${title}">${svg(k)}</button>`;
  const heart = (i) =>
    `<button data-a="heart" class="heart round" aria-label="Save ${esc(works[i].title)}" data-i="${i}" aria-pressed="${data.saved.includes(i)}">${svg("heart")}</button>`;
  const pic = (i, small = false) =>
    `<img ${small ? 'loading="lazy" decoding="async"' : ""} src="${small ? assets[i].sm : assets[i].src}" alt="${esc(works[i].alt)}" style="object-position:${works[i].focus}% center">`;
  const enter = (q) => {
    if (!reduced.matches && window.gsap && $(q))
      gsap.fromTo(
        q,
        { y: 13, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.52,
          ease: "power3.out",
          stagger: 0.045,
          clearProps: "transform,opacity",
          overwrite: true,
        },
      );
  };
  function changeHero(n) {
    hero = mod(n);
    const i = hero,
      sky = $("#sky"),
      next = new Image();
    next.alt = works[i].alt;
    next.style.objectPosition = works[i].focus + "% center";
    next.onload = () => {
      if (i !== hero) return;
      while (sky.children.length > 1) sky.firstChild.remove();
      const old = sky.firstElementChild;
      sky.append(next);
      if (reduced.matches || !window.gsap) {
        old.remove();
        return;
      }
      gsap.fromTo(
        next,
        { autoAlpha: 0 },
        {
          autoAlpha: 1,
          ease: "power2.inOut",
          duration: 0.65,
          onComplete: () => old.remove(),
        },
      );
    };
    next.src = assets[i].src;
    $("#number").textContent = fmt(i);
    $("#label").textContent = works[i].title;
    $("#artist").textContent = works[i].name + " · " + works[i].place;
    $(".line b").style.width = (i + 1) / 0.12 + "%";
  }
  function grid() {
    $("#filters").innerHTML = ["All", "Tide", "Sky", "Stars", "Saved"]
      .map(
        (x) =>
          `<button data-a="filter" data-f="${x}" aria-pressed="${filter === x}">${x}</button>`,
      )
      .join("");
    $("#grid").innerHTML =
      works
        .map((w, i) =>
          filter === "All" ||
          filter === w.room ||
          (filter === "Saved" && data.saved.includes(i))
            ? `<article class="work"><button class="look" data-a="story" data-i="${i}"><span class="crop">${pic(i, true)}</span><small><span class="index">${fmt(i)}</span> / &nbsp;${w.name} · ${w.role}</small><h3>${w.title}</h3></button>${heart(i)}${button("choose", "View editions " + ico("next"), "under", i)}</article>`
            : "",
        )
        .join("") ||
      '<p class="empty">Use the heart on an artwork to keep it here. Your selection stays in this browser.</p>';
  }
  const arrows = () =>
    round("backArt", "prev", "Previous artwork") +
    round("nextArt", "next", "Next artwork");
  function show(m, title, html, options = "") {
    if (!dialog.open) {
      opener = document.activeElement;
      dialog.showModal();
    }
    mode = m;
    $("#modalName").textContent = title;
    $("#options").innerHTML = options;
    box.innerHTML = html;
    box.scrollTop = 0;
    $(".close").focus({ preventScroll: true });
    if (m !== "view") enter("#content .page, #content .center");
  }
  function close() {
    if (!dialog.open) return;
    if (mode === "view" && previous === "") {
      mode = "story";
    }
    if (mode === "view") {
      const m = previous;
      if (m === "choose") choose(current, tier);
      else dispatch(m, current);
      box.scrollTop = returnScroll;
      return;
    }
    box.replaceChildren();
    dialog.close();
    mode = "";
    opener?.focus({ preventScroll: true });
    if (location.hash.startsWith("#work/") || location.hash === "#editions")
      try {
        history.replaceState(null, "", location.pathname + location.search);
      } catch {}
  }
  const stage = (i) =>
    `<div class="stage"><button class="picture" data-a="view" aria-label="See full artwork">${pic(i)}</button>${button("view", ico("expand") + " View artwork", "under", i)}</div>`;
  const process = (i) =>
    `<details><summary>Artwork record & process</summary>${works[i].id} · Version 1 · Arcanea 2126<br>Story proposal · ${works[i].room} · ${works[i].place}<br>OpenAI image generation · GPT-6 writing and art direction with a founder brief. Exact image model revision unavailable. No serial issued.<br>Source PNG · 1672 × 941 px<br>Source SHA-256<br><code>${works[i].sha}</code><br>WebP rendition SHA-256<br><code>${works[i].webSha}</code><br>These identify files. Rights and release review are pending.</details>`;
  function story(i) {
    current = i;
    let w = works[i];
    try {
      history.replaceState(null, "", "#work/" + w.slug);
    } catch {}
    show(
      "story",
      fmt(i) + " / 12",
      `<div class="pair">${stage(i)}<article class="page"><div class="pre">${w.place} &nbsp; / &nbsp; 2126</div><h2>${w.title}</h2><p class="byline">${w.name} · ${w.role}</p><div class="prose">${w.story
        .split("\n\n")
        .map((s) => "<p>" + esc(s) + "</p>")
        .join("")}</div>
 <div class="row">${button("write", "Continue the story " + ico("feather"), "primary")}${button("choose", "View editions")}</div>
 ${process(i)}<div class="split spread">${button("nextArt", (i === 11 ? "Return to Ivara" : "Next · " + works[mod(i + 1)].name) + " " + ico("next"), "under")}${button("desk", "My stories", "under")}</div></article></div>`,
      heart(i) + arrows() + button("choose", "Editions", "editions"),
    );
  }
  function view(i) {
    if (mode !== "view") {
      previous = mode;
      returnScroll = mode ? box.scrollTop : 0;
    }
    current = i;
    show(
      "view",
      fmt(i) + " / 12",
      `<div class="detailpage"><img data-a="zoom" src="${assets[i].src}" alt="${esc(works[i].alt)}"></div>`,
      round("zoom", "zoom", "Zoom in") +
        arrows() +
        button("story", "Story", "editions"),
    );
  }
  function write(i) {
    current = i;
    const w = works[i],
      d = (data.drafts[i] ??= { text: "", pick: -1 });
    show(
      "write",
      "My stories",
      `<div class="pair">${stage(i)}<section class="page"><div class="pre">Your version &nbsp; / &nbsp; ${w.name}</div>
 <h2>After the last line</h2><p class="question">${w.question}</p><div class="choices">${w.choices.map((t, k) => `<button class="chip" data-a="pick" data-j="${k}" aria-pressed="${d.pick === k}">${t}</button>`).join("")}</div>
 <label for="draft" class="info">Choose a starting point or write your own.</label>
 <textarea id="draft" maxlength="6000" placeholder="Begin with something ${w.name} can hear…">${esc(d.text)}</textarea>
 <div class="spread info"><span id="saved">${d.text || d.pick !== -1 ? stateMessage() : "Private draft · no upload"}</span><span id="words">${wordCount(d.text)}</span></div>
 <div class="row">${button("markdown", "Export story " + ico("down"), "primary")}${button("starter", "World Starter · JSON")}</div>
 <details><summary>Write with Arcanea Author</summary>Export the story and give the Markdown file to your writing assistant. It includes a character brief, the scene, your choices and a prompt for the next turn. No account or AI connection is needed here. Your version stays separate from the shared story. For private experimentation only.</details>
 <div class="spread split">${button("story", "Read the original", "under")}${button("desk", "All my drafts " + ico("next"), "under")}</div></section></div>`,
      heart(i) + button("story", "Original", "editions"),
    );
    $("#draft").addEventListener("input", (e) => {
      d.text = e.target.value;
      save();
      $("#saved").textContent = stateMessage();
      $("#words").textContent = wordCount(d.text);
    });
  }
  function wordCount(s) {
    const n = s.trim() ? s.trim().split(/\s+/).length : 0;
    return n + (n === 1 ? " word" : " words");
  }
  function download(name, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type })),
      a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 20000);
  }
  function exportScene(i, starter) {
    let w = works[i],
      d = data.drafts[i] || {},
      choice = w.choices[d.pick] || "Choose your own starting point";
    let file = {
      schema: "arcanea.shop.world-starter.v1",
      version: "1.0.0",
      canonState: "proposal-outside-official-arcanea-canon",
      aiAssisted: true,
      world: {
        handle: "A Place at the Table · 2126",
        promise:
          "An invitation crosses a world where a ship needs a host to dock.",
        rule: "Each glass pear holds one sound. It can only be heard once.",
        cost: "The tree bears no fruit the following summer.",
        pressure:
          "The ship has begun its tenth approach. The port needs one local witness.",
        visualDirection: [
          "red invitation loop",
          "ivory ceramic",
          "indigo sea",
          w.place,
        ],
      },
      characterTemplate: {
        id: w.id,
        name: w.name,
        desire: w.desire,
        constraint: w.constraint,
        loss: w.loss,
        choice,
        relationshipChanged: "",
      },
      continuity: [
        { state: "proposal", text: w.story },
        { state: "proposal", text: d.text || "" },
      ],
      states: ["accepted", "proposal", "conflict", "rejected"],
      source: w.id + " · v1 · " + w.sha,
      usePermission:
        "Preview for private writing only. No official canon, resale, commercial rights or copyright transfer.",
    };
    let md = [
      "# " + w.title + " · My continuation",
      "Arcanea · 2126 · " + w.place + " · " + file.source,
      "## Character",
      w.name + " · " + w.role,
      "Desire · " + w.desire,
      "Constraint · " + w.constraint,
      "At stake · " + w.loss,
      "## Original scene",
      w.story,
      "## My path",
      w.question,
      choice,
      d.text || "",
      "## Continue with Arcanea Author",
      "Treat my text as a private draft. Keep the scene intact. A glass pear can release one sound only once and the tree then misses a summer. Draft a 180-word continuation in close viewpoint, showing a cost through action. Let another person misunderstand one small gesture. End with a consequential choice. Separately list continuity changes and any conflicts. Ask before changing my words or treating any addition as accepted.",
      file.usePermission,
    ].join("\n\n");
    download(
      w.id + (starter ? "-starter.json" : "-story.md"),
      starter ? JSON.stringify(file, null, 2) : md,
      starter ? "application/json" : "text/markdown",
    );
  }
  function desk() {
    let drafts = works
      .map((w, i) => [w, i])
      .filter(([w, i]) => data.drafts[i]?.text || data.drafts[i]?.pick >= 0);
    show(
      "desk",
      "My stories",
      `<section class="center"><div class="pre">Personal archive</div><h2>My stories</h2><p>Drafts live in this browser. Export them to keep a copy across devices.</p><div class="split">${drafts.map(([w, i]) => button("write", pic(i, true) + "<span>" + w.title + "<small>" + wordCount(data.drafts[i].text) + " · Continue writing</small></span>", "saved", i)).join("") || "<p>Your first story begins with a character. Start with Ivara or choose someone from the gallery.</p>"}</div><div class="row">${button("write", "Write with Ivara", "primary", 0)}${button("browse", "Browse all works")}</div></section>`,
    );
  }
  function choose(i, p = tier) {
    current = i;
    tier = p;
    const w = works[i],
      t = plans[p];
    show(
      "choose",
      "Edition preview",
      `<div class="pair">${stage(i)}<section class="page"><div class="pre">Proposed editions</div><h2>Collect the story</h2>
 <label for="art">Artwork</label><select id="art">${works.map((q, k) => `<option value="${k}" ${k === i ? "selected" : ""}>${fmt(k)} · ${q.title}</option>`).join("")}</select>
 <div class="products">${plans.map((a, j) => `<button class="product" data-a="tier" data-j="${j}" aria-pressed="${p === j}"><span class="spread"><strong>${a.title}</strong><span class="price">€${a.cost}</span></span><small>${a.qty}</small>${j === p ? "<small>" + a.benefit + "</small>" : ""}</button>`).join("")}</div>
 <p class="notice">Preview only. No payment or reservation. Numbering applies to the package. The artwork also appears in the book and other editions.</p>
 <div class="row">${button("add", "Add to bag · €" + t.cost, "primary")}${button("bag", "Bag (" + data.bag.length + ")")}</div>
 <details><summary>Personal licence & delivery</summary>Proposed for one person. Read, display privately and continue the character’s story for yourself. A purchase would grant no trademark rights, resale, commercial adaptations, character ownership, token or promise of appreciation. Publication requires separate permission. All files and services await clearance. The folio covers the entire cycle. Keeper and Atelier each cover one selected work with independent numbering. No expiry countdown or live inventory.</details>
 ${process(i)}<div class="row">${button("story", "Read " + w.name + "’s story", "under")}</div></section></div>`,
      button("bag", ico("bag") + " Bag · " + data.bag.length, "editions"),
    );
    $("#art").onchange = (e) => choose(+e.target.value, p);
  }
  function bag(review = false) {
    const total = data.bag.reduce((n, r) => n + plans[r.p].cost, 0);
    show(
      review ? "review" : "bag",
      "Editions",
      `<section class="center"><div class="pre">Collector preview</div><h2>${review ? "Your selection" : "Your bag"}</h2>
 ${data.bag.map(({ i, p }, j) => `<div class="saved">${pic(i, true)}<span>${plans[p].title} · €${plans[p].cost}<small>${p ? works[i].title : "All twelve works"} · ${plans[p].qty}</small></span>${review ? "" : `<button data-a="remove" data-j="${j}" style="margin-left:auto" aria-label="Remove ${plans[p].title}" class="round">${ico("close")}</button>`}</div>`).join("") || "<p>Your bag is empty. Explore the book and numbered editions.</p>"}
 ${total ? '<div class="split spread"><strong>Proposed total</strong><strong>€' + total + '</strong></div><p class="notice">No charge, order or allocation. All tiers include the same digital folio. Personal use only. You can save the selection on your device.</p>' : ""}
 <div class="row">${total ? (review ? button("receipt", "Save selection " + ico("down"), "primary") + button("bag", "Edit bag") : button("review", "Review selection " + ico("next"), "primary")) : ""}${button("choose", "Browse editions", total ? "ghost" : "primary")}</div></section>`,
    );
  }
  function about() {
    show(
      "about",
      "Arcanea",
      `<article class="center"><div class="pre">Exhibition notes · 2126</div><h2>A Place at the Table</h2><p>A red loop means there is a place for someone at supper. Each of these twelve stories tells part of the journey from the ocean to a moon harbour and back. Look for the thread on a pilot’s earring, a violin, a mail capsule and a pair of chopsticks.</p><h3>What stays yours</h3><p>Write for yourself, export the result and keep it. Your drafts and favourites stay in this browser. The exhibition does not send them to an AI service or submit them to Arcanea.</p><h3>Process & rights</h3><p>This is a proposed Arcanea story cycle, made with AI-assisted writing and image generation. Each work has its own file record. Public viewing and private story experiments are the intended uses of this preview. It offers no purchase, release licence, token or resale rights. Prices and edition sizes are proposals.</p><div class="row">${button("story", "Begin with Ivara", "primary", 0)}<a href="https://www.arcanea.ai/shop/sample">Free World Starter ↗</a></div></article>`,
    );
  }
  function dispatch(a, i = current, x) {
    switch (a) {
      case "menu":
        show(
          "menu",
          "Arcanea",
          '<div class="center links">' +
            button("browse", "Artworks", "") +
            button("today", "Today’s story", "") +
            button("desk", "My stories", "") +
            button("shop", "Editions", "") +
            button("about", "Exhibition notes", "") +
            "</div>",
        );
        break;
      case "prev":
      case "next":
        changeHero(hero + (a === "next" ? 1 : -1));
        break;
      case "open":
        view(hero);
        break;
      case "browse":
        close();
        filter = "All";
        grid();
        $("#wall").scrollIntoView();
        break;
      case "close":
        close();
        break;
      case "filter":
        filter = x.dataset.f;
        grid();
        $('[data-f="' + filter + '"]').focus({ preventScroll: true });
        break;
      case "today":
        story(
          mod(Math.floor((Date.now() - Date.UTC(2026, 11, 20)) / 86400000)),
        );
        break;
      case "story":
        story(i);
        break;
      case "view":
        view(i);
        break;
      case "nextArt":
      case "backArt": {
        const k = mod(current + (a === "nextArt" ? 1 : -1));
        returnScroll = 0;
        if (mode === "view") view(k);
        else story(k);
        break;
      }
      case "zoom": {
        let z = $(".detailpage"),
          b = $('#options [data-a="zoom"]'),
          on = z.classList.toggle("zoom");
        b.innerHTML = svg(on ? "minus" : "zoom");
        b.title = on ? "Fit image" : "Zoom in";
        b.setAttribute("aria-label", b.title);
        if (on) {
          z.scrollLeft =
            ((z.scrollWidth - z.clientWidth) * works[current].focus) / 100;
          z.scrollTop = (z.scrollHeight - z.clientHeight) / 2;
        }
        break;
      }
      case "heart": {
        const was = data.saved.includes(i);
        data.saved = was
          ? data.saved.filter((k) => k !== i)
          : [...data.saved, i];
        save();
        $$('.heart[data-i="' + i + '"]').forEach((b) =>
          b.setAttribute("aria-pressed", !was),
        );
        if (filter === "Saved") grid();
        break;
      }
      case "film":
        show(
          "film",
          "A Place at the Table · 00:22",
          '<div class="video"><video controls playsinline autoplay aria-label="Twelve illustrated scenes set to instrumental music, ending with Who would you save a seat for?" src="' +
            window.hope.video +
            '"></video></div>',
        );
        break;
      case "write":
        write(i);
        break;
      case "pick": {
        let d = data.drafts[current],
          k = +x.dataset.j;
        d.pick = d.pick === k ? -1 : k;
        save();
        $$(".chip").forEach((el, j) =>
          el.setAttribute("aria-pressed", d.pick === j),
        );
        $("#saved").textContent = stateMessage();
        break;
      }
      case "markdown":
      case "starter":
        exportScene(current, a === "starter");
        break;
      case "desk":
        desk();
        break;
      case "shop":
        if (data.bag.length) bag();
        else choose(hero, 0);
        break;
      case "choose":
        choose(i, 1);
        break;
      case "tier": {
        let y = box.scrollTop;
        choose(current, +x.dataset.j);
        box.scrollTop = y;
        $('.product[aria-pressed="true"]').focus({ preventScroll: true });
        break;
      }
      case "add":
        if (!data.bag.some((r) => sku(r.i, r.p) === sku(current, tier)))
          data.bag.push({ i: current, p: tier });
        save();
        bag();
        break;
      case "bag":
        bag();
        break;
      case "review":
        bag(true);
        break;
      case "remove":
        data.bag.splice(+x.dataset.j, 1);
        save();
        bag();
        break;
      case "receipt":
        download(
          "Arcanea-selection.json",
          JSON.stringify(
            {
              state: "preview-only",
              currency: "EUR",
              order: false,
              items: data.bag.map(({ i, p }) => ({
                sku: sku(i, p),
                work: p ? works[i].title : "Full cycle",
                proposedPrice: plans[p].cost,
              })),
              total: data.bag.reduce((n, { p }) => n + plans[p].cost, 0),
            },
            null,
            2,
          ),
          "application/json",
        );
        break;
      case "about":
        about();
        break;
    }
  }
  document.addEventListener("click", (e) => {
    const x = e.target.closest("[data-a]");
    if (x)
      dispatch(
        x.dataset.a,
        x.dataset.i === undefined ? current : +x.dataset.i,
        x,
      );
  });
  dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    close();
  });
  document.addEventListener("keydown", (e) => {
    if (
      !["story", "view", ""].includes(mode) ||
      !["ArrowLeft", "ArrowRight"].includes(e.key)
    )
      return;
    e.preventDefault();
    const right = e.key === "ArrowRight";
    dispatch(mode ? (right ? "nextArt" : "backArt") : right ? "next" : "prev");
  });
  let touch;
  document.addEventListener(
    "touchstart",
    (e) => {
      touch =
        e.touches.length === 1 &&
        e.target.closest(".hero,.stage,.detailpage:not(.zoom)")
          ? e.touches[0]
          : null;
    },
    { passive: true },
  );
  document.addEventListener(
    "touchend",
    (e) => {
      if (!touch) return;
      let dx = e.changedTouches[0].clientX - touch.clientX,
        dy = e.changedTouches[0].clientY - touch.clientY;
      touch = null;
      if (
        Math.abs(dx) > 60 &&
        Math.abs(dx) > 2 * Math.abs(dy) &&
        ["story", "view", ""].includes(mode)
      )
        dispatch(
          mode ? (dx < 0 ? "nextArt" : "backArt") : dx < 0 ? "next" : "prev",
        );
    },
    { passive: true },
  );
  function route() {
    let h = location.hash;
    if (h === "#editions") choose(0, 0);
    else if (h.startsWith("#work/")) {
      let k = works.findIndex((w) => w.slug === h.slice(6));
      if (k >= 0) story(k);
    }
  }
  window.addEventListener("hashchange", route);
  grid();
  save();
  route();
  enter(".intro > *");
})();
