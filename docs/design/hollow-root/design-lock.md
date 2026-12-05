# Hollow Root field trial

A reader of the Bestiary of Creation can enter a short expedition, inspect a creature, fit one piece of equipment and see how the choice plays out. Returning to the bench or changing the encounter opens a fresh trial. Playtest state is session-local and a reload starts at the bench.

The Dungeon Atlas supplies the Hollow Root and its literary encounters. Foundation, Lyssandria, Kaelith and the Earth alignment come from Tier 2 in `.arcanea/lore/CANON_LOCKED.md`. Tier 8 materials are staging. The atlas's Dungeon Core holds a fragment of Malachar's will. It is distinct from a crafting ingredient. The two equipment designs and their trial outcomes are original, provisional game rules. Their collection is discoverable through the page's JSON alternate and footer.

## Design lock

Use a survey drawing to distinguish the rolling floors of the Sinking Hall from the roots of the cathedral. Present creature evidence beside the field bench on wide screens and first in reading order on narrow screens. Use one action per state, visible keyboard focus and inline feedback. The field trial runs deterministically. It has no account, paid resource, backend write or model call. The source catalog supplies ingredient names and properties.

## Verify

Run the existing Playwright configuration against `tests/e2e/hollow-root.spec.ts`. It exercises entry from the existing bestiary, a failed trial, recovery, completion and the exported records. Records use persistent domain IDs for the world, gate and materials. Resolve a URN by matching its exact value against the `id` field in `field-guide.json`. Changed pinned material text requires rechecking the edition and updating its digest test. Keep checkout and the locked canon behind their current release controls.

The committed screenshots show the affected routes in a local production-mode Next build with a minimal app shell. They cover 375, 390, 768 and 1440 px. The full site shell and deployed appearance require deployment verification.
