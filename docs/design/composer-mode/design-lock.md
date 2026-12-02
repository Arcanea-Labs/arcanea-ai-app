# Composer mode — design lock

**Surface:** `/chat` composer. **Date:** 2026-12-02.

## Problem

The composer's tools button opened a "Tool availability" list in which every
entry was disabled. Its "Image generation" entry described a mode the chat API
rejects with a 403. A creator who wanted an image had to leave the conversation
for `/imagine`.

## Direction

Three options were compared.

1. **Mode switch inside the composer (chosen).** A two-option control, Chat and
   Image, in the composer's control row. One input, and the output lands in the
   conversation. It replaces the dead tools button, so the row gains no weight.
2. **A `/image` slash command.** No new chrome, but invisible on a phone and
   undiscoverable without documentation.
3. **Send the creator to `/imagine`.** Keeps two inputs for one intent, which is
   the fragmentation this change removes.

Option 1 won because it is the only one that removes a control instead of
adding one, and it works at 375px without a new row.

## Rules held

- Tokens only: `--arc-brand-atlantean-teal`, `--arc-text-primary`,
  `--arc-text-secondary`, and the canonical glass recipe from `TASTE.md`.
- No new motion. The switch changes colour only, and that transition is off
  under `prefers-reduced-motion`.
- The cost is shown before send ("10 credits per image"), read from the billing
  catalog.
- Keyboard: the switch is a radio group. Tab reaches it, arrow keys move.

## Not in this change

- Video, music and voice modes. Each needs its own credit-backed route first.
- Aspect ratio, count and style controls in the composer. Image mode makes one
  square image; `/imagine` keeps the full controls.
- `/imagine` and the other creation routes are untouched and keep their URLs.

## Evidence

`screens/before-*.png` and `screens/after-*.png` at 375, 768 and 1440.
`screens/after-1440-signed-out.png` shows the refusal a signed-out creator gets.
A signed-in image result was not captured: the sandbox has no Supabase session
or image provider.
