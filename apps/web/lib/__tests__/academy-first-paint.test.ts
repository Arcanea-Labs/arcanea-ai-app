import assert from "node:assert/strict";
import test from "node:test";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AcademyContent } from "../../app/academy/academy-content";

// /academy once shipped 35 inline `opacity:0` styles in its server HTML:
// scroll-reveal wrappers hid their content until JS hydrated. That hurts LCP,
// crawlers and readers without JS. Render the page the way the server does and
// refuse any inline opacity:0 that is not on the allow-list below.
const html = renderToStaticMarkup(React.createElement(AcademyContent));
const OPACITY_ZERO =
  /<([a-z0-9]+)\b[^>]*\bstyle="[^"]*\bopacity:\s*0(?![\d.])[^"]*"[^>]*>/g;

// Allow-list: elements that legitimately render nothing on the server.
//  - GlowCard hover glow layers: decorative, `pointer-events-none`, and only
//    shown while the pointer is over a card. They hold no content.
// Add AnimatePresence popups here too if academy ever gains one.
const ALLOWED = [/pointer-events-none/];

const offenders = [...html.matchAll(OPACITY_ZERO)]
  .map((match) => match[0])
  .filter((tag) => !ALLOWED.some((allowed) => allowed.test(tag)));

test("/academy server HTML has no opacity:0 content block", () => {
  assert.deepEqual(
    offenders.map((tag) => tag.slice(0, 120)),
    [],
    "content must be visible before JS hydrates",
  );
});

test("/academy server HTML still renders its content", () => {
  assert.ok(html.includes("Ten Gates"), "hero copy is present in SSR output");
});
