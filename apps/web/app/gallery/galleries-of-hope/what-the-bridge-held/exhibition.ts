import { bridge } from "../../../../lib/shop/bridge";

const escapeHtml = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export const exhibition = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<link rel="canonical" href="https://www.arcanea.ai/gallery/galleries-of-hope/what-the-bridge-held">
<meta name="theme-color" content="#10110f">
<meta property="og:type" content="website">
<meta property="og:title" content="What the Bridge Held · Arcanea">
<meta property="og:description" content="Twelve paintings from a city that gave the sky-whales their crossing back.">
<meta property="og:url" content="https://www.arcanea.ai/gallery/galleries-of-hope/what-the-bridge-held">
<meta property="og:image" content="https://www.arcanea.ai/exhibitions/hope-2126/bridge/01.webp">
<meta property="og:image:alt" content="A flowering pear tree crosses the harbour by ferry.">
<meta name="twitter:card" content="summary_large_image">
<title>What the Bridge Held · Galleries of Hope · Arcanea</title>
<meta name="description" content="A city gives up its shortest crossing to let the sky-whales return. Twelve works from Arcanea, 2126.">
<link rel="icon" href="data:,">
<link rel="preload" href="/exhibitions/hope-2126/serif.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/exhibitions/hope-2126/gallery.css">
<link rel="stylesheet" href="/exhibitions/hope-2126/bridge/bridge.css">
</head>
<body>
<a class="skip" href="#collections">Skip to collections</a>
<div class="b-mast" role="banner">
 <a class="word" href="#entrance" aria-label="Arcanea, exhibition entrance"><svg viewBox="0 0 42 46" aria-hidden="true"><path d="M21 1 4 41l17-10 17 10ZM21 1v30M4 41l17-22 17 22M1 22l20 9 20-9" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="m21 10 2.5 10 8 3-8 2-2.5 13-2.5-13-8-2 8-3Z" fill="currentColor"/></svg>Arcanea</a>
 <div class="b-nav" role="navigation" aria-label="Exhibition">
   <a href="#collections">Collections</a><button data-action="book">My notebook<span id="book-count"></span></button><button data-action="editions">Editions</button>
 </div>
 <div class="b-flex"><button class="b-sound" data-action="sound" aria-pressed="false" aria-label="Sound"><i data-icon="sound"></i><span>Sound off</span></button>
 <button class="b-mobile b-square" aria-label="Open menu" data-action="menu"><i data-icon="menu"></i></button></div>
</div>
<main id="entrance">
 <section id="foyer" aria-labelledby="heading">
  <div class="b-pan"><img id="lead" src="/exhibitions/hope-2126/bridge/01.webp" alt="A ferry carries a flowering tree below a sky-whale." width="1440" height="960" fetchpriority="high"></div>
  <div class="b-title">
   <div class="b-kicker"><span class="b-mark"></span> What the Bridge Held <span class="b-sep"></span> 2126</div>
   <h1 id="heading">Galleries<br><em>of Hope</em></h1>
   <p class="b-intro">What would you give up<br> to bring the sky-whales home?</p>
   <div class="b-actions"><a class="b-cta" href="#collections" id="enter-tour">Step aboard <i data-icon="arrow"></i></a><button class="b-film" data-action="film"><i data-icon="play"></i> Watch the film <span>0:48</span></button></div>
  </div>
  <div class="b-floor">
   <a href="#collections" class="b-index"><i data-icon="grid"></i> Four collections <span>·</span> Twelve works</a>
   <a class="b-label" href="#work-01">01 <span class="b-sep"></span> <em>The Last Fare</em> <i data-icon="expand"></i></a>
  </div>
 </section>
 <section id="collections" aria-labelledby="curation">
   <div class="b-kicker"><span class="b-mark"></span> Arcanea <span class="b-sep"></span> Inaugural exhibition</div>
   <div class="b-statement"><h2 id="curation">What the<br><em>Bridge Held</em></h2>
   <p>The city took down the middle of its bridge. That spring, a sky-whale calf crossed the harbour in the space where the road had been.<br><br>On the last bench by the ferry sits a nurse who voted against it. Her journey home now takes seventeen minutes longer. Find her in the fourth painting.</p></div>
   <div id="room-links" aria-label="Jump to a collection"></div>
   <div id="wall-list"></div>
   <div id="reading-room">
   ${bridge.works
     .map(
       (
         work,
       ) => `<article id="read-${work.id}"><h3>${escapeHtml(work.title)}</h3>
   <a href="${escapeHtml(work.asset.preview.src)}"><img loading="lazy" src="${escapeHtml(work.asset.thumbnail.src)}" width="480" height="320" alt="${escapeHtml(work.alt)}"></a>
   <p>${escapeHtml(work.story)}</p></article>`,
     )
     .join("")}
   </div>
 </section>
 <div class="b-end"><span class="b-kicker">After the crossing</span><h2>Who else was<br><em>on the ferry?</em></h2><button class="b-cta" data-action="write" data-n="11">Write the next scene <i data-icon="arrow"></i></button></div>
 <div class="b-exit"><a href="#entrance">Back to the entrance ↑</a><div class="b-more"><a href="/gallery">Explore the gallery ↗</a><a href="/">Arcanea ↗</a></div></div>
</main>
<dialog id="viewer" aria-label="Artwork viewer" tabindex="-1">
  <div id="mat"><button id="surface" aria-label="Hide artwork controls" data-action="clean"><img id="art" alt=""></button></div>
  <div class="b-top">
   <button data-action="exit"><i data-icon="back"></i> <span>Exhibition</span></button>
   <span id="position"></span>
   <div class="b-flex"><button class="b-square" aria-label="View all works" data-action="grid"><i data-icon="grid"></i></button>
   <button class="b-square b-sound" aria-label="Sound" data-action="sound" aria-pressed="false"><i data-icon="sound"></i></button>
   <button class="b-square" aria-label="View artwork only" data-action="clean"><i data-icon="expand"></i></button>
   <button class="b-square" id="keep" aria-label="Save artwork" aria-pressed="false" data-action="save"><i data-icon="bookmark"></i></button></div>
  </div>
  <button id="restore" class="b-square" aria-label="Restore artwork controls" data-action="clean" hidden><i data-icon="minimize"></i></button>
  <div class="b-dock"><p id="verse"></p>
   <div class="b-id" aria-live="polite" aria-atomic="true"><span id="room-name"></span><h2 id="name"></h2></div>
   <div class="b-responses"><button data-action="story">Read story</button><button data-action="edition">Edition</button><button data-action="write">Write</button></div>
   <div class="b-step"><button data-action="prev" class="b-square" aria-label="Previous work"><i data-icon="back"></i></button><button data-action="next" class="b-square" aria-label="Next work"><i data-icon="arrow"></i></button></div>
  </div>
  <span id="v-status" class="b-toast" role="status"></span>
</dialog>
<dialog id="sheet" aria-labelledby="sheet-title">
 <div class="b-bar"><span id="section-label"></span><button aria-label="Close panel" class="b-square" data-action="dismiss" autofocus><i data-icon="close"></i></button></div>
 <div id="sheet-content"></div>
</dialog>
<div id="status" class="b-toast" role="status"></div>
<script id="catalogue" type="application/json">${JSON.stringify(bridge).replace(/</g, "\\u003c")}</script>
<script defer src="/exhibitions/hope-2126/gsap.min.js"></script>
<script defer src="/exhibitions/hope-2126/bridge/bridge.js"></script>
</body></html>`;
