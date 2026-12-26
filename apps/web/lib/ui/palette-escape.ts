/**
 * Escape-to-close binding for the command palette.
 *
 * Kept out of the component so the open guard is testable without a DOM: the
 * listener is only attached while the palette is open, and it never calls
 * `close` when it is not. A document-wide listener that stayed live while the
 * palette was closed would let Escape mutate state the user cannot see.
 */

export type PaletteKeyEvent = { key: string };

export type PaletteKeyTarget = {
  addEventListener(
    type: "keydown",
    listener: (event: PaletteKeyEvent) => void,
  ): void;
  removeEventListener(
    type: "keydown",
    listener: (event: PaletteKeyEvent) => void,
  ): void;
};

/**
 * Bind Escape to `close` while `open` is true. Returns an unsubscribe function
 * for the effect cleanup.
 */
export function bindPaletteEscape(
  target: PaletteKeyTarget,
  open: boolean,
  close: () => void,
): () => void {
  if (!open) return () => {};

  function handleKeyDown(event: PaletteKeyEvent) {
    if (event.key !== "Escape") return;
    close();
  }

  target.addEventListener("keydown", handleKeyDown);
  return () => target.removeEventListener("keydown", handleKeyDown);
}
