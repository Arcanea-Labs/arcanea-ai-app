import assert from "node:assert/strict";
import test from "node:test";

import { bindPaletteEscape } from "../palette-escape";
import type { PaletteKeyEvent, PaletteKeyTarget } from "../palette-escape";

class FakeDocument implements PaletteKeyTarget {
  listeners = new Set<(event: PaletteKeyEvent) => void>();

  addEventListener(
    type: "keydown",
    listener: (event: PaletteKeyEvent) => void,
  ): void {
    assert.equal(type, "keydown");
    this.listeners.add(listener);
  }

  removeEventListener(
    type: "keydown",
    listener: (event: PaletteKeyEvent) => void,
  ): void {
    this.listeners.delete(listener);
  }

  press(key: string): void {
    for (const listener of this.listeners) listener({ key });
  }
}

test("Escape while the palette is closed does nothing", () => {
  const doc = new FakeDocument();
  let closes = 0;

  bindPaletteEscape(doc, false, () => {
    closes += 1;
  });

  doc.press("Escape");

  assert.equal(doc.listeners.size, 0, "no listener is attached while closed");
  assert.equal(closes, 0, "closed palette ignores Escape");
});

test("Escape while the palette is open closes it", () => {
  const doc = new FakeDocument();
  let closes = 0;

  bindPaletteEscape(doc, true, () => {
    closes += 1;
  });

  doc.press("Escape");
  doc.press("Enter");

  assert.equal(closes, 1, "only Escape closes the palette");
});

test("unsubscribing removes the listener", () => {
  const doc = new FakeDocument();
  let closes = 0;

  const unsubscribe = bindPaletteEscape(doc, true, () => {
    closes += 1;
  });
  unsubscribe();
  doc.press("Escape");

  assert.equal(doc.listeners.size, 0);
  assert.equal(closes, 0);
});
