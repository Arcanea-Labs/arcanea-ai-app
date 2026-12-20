# What the Bridge Held

20 December 2026 · Galleries of Hope · Exhibition preview

## Scope and decision

For a visitor entering Arcanea from a phone, the first job is to see the whole painting. The second is to understand why someone would give up their usual way home. The third is to write a different account and keep it. The edition record follows the work.

Owner of creative decisions and release is Frank Riemer. Implementation and first review by OpenAI ChatGPT. This candidate extends agent/codex/galleries-of-hope-2126 at 7e8f5c90f27074af0732901f9fde2d94d37eb080 in Arcanea-Labs/arcanea-ai-app. No separate issue was identified for this commission. Preserve both the six-biotope studies and A Place at the Table. New entry points live inside their existing preview checks. The new route returns 404 outside preview. No changes to the production catalogue, subscription routes, accounts or checkout allowlist.

The visual anchor is the gap between two stretches of populated road. In the first picture it is an absence. In the third a living creature occupies it. By the last, a person has spent the saved time waiting for someone else. The bronze bell cord, the ticket and the pear tree each change use. The three Legends are readings of recovered fragments, with no assertion about the official era of the characters.

## Design lock

Use the existing hope-2126 Instrument Serif, Geist, Arcanea mark, CSS tokens and GSAP. Wide first view, uncropped 3:2 viewer and curated excerpts on portrait phones. No timed advance. Show one work and give its label a separate area. Object-only view removes the label. Keyboard arrows, Escape, controls and touch each work independently. Honour reduced motion, avoid sound on entry and provide text for the film and each soundscape. The browser notebook is per device and origin. Story export is a portable Markdown handoff to Arcanea Author and Creative Worlds with the visitor's own text, stated constraints and no write-back. No remote model invocation.

The canon boundary is .arcanea/lore/CANON_LOCKED.md at the base revision. It identifies Lumina as the First Light. The separate DUAL_CAST_BRIDGE document is staging. The commissioner supplied the eye colours and companion constraints. Plates 07–09 use character references. The new route, dialogue, mnemonic artefacts, species and events are proposals. Review of the images confirmed the matched purple and blue irises of Arion and Mamoru, Mera's green eyes and dragon, and Emilia's two purple irises. No claim of independent approval. Keep the specific underlying model revision unknown until the generator identifies it.

## Verification

- 9 pass, 0 fail in the existing Galleries of Hope and focused bridge tests bundled for Node from the apps/web working directory. Strict TypeScript on the changed route, data and tests. Parse and bundle checks for the three linked TSX pages. Full-repository checks still belong to CI.
- Chromium against the actual route response at 320×640, 375×812, 390×844, 768×1024, 844×390 and 1440×900. Each size traversed all twelve works, toggled object-only view, saved and reopened drafts, exported writing and a record, reviewed the closed checkout, played audio and film, and deep-linked to plate 08. No write request. See browser.json. The reference screenshots show the earlier exhibition and the new companion route on the same three widths.
- Web image budgets per asset are 385,000 bytes for a preview and 42,000 for a thumbnail. The tested first navigation used 622,597 to 860,747 bytes with an upper budget of 930,000 bytes, including resources requested when the page loaded. These are local first-load samples. No claim about field LCP, device Safari, assistive-technology sign-off or remote latency. Audio and film load only after interaction.
- Fixes during review removed a generated insignia from work 04, kept the artwork labels below the frame, and removed the small downward move that could overlap a label during transitions.
- Film composition and original score source are in scripts/galleries-of-hope/bridge. For an isolated render, use Node 24, Remotion CLI and remotion 4.0.550, React and react-dom 19.3.1, Chromium and ffmpeg. In a clean build directory with the repository paths available, run node scripts/galleries-of-hope/bridge/score.cjs then bash scripts/galleries-of-hope/bridge/render.sh. Set BROWSER_EXECUTABLE for your Chromium installation. The public film is a 960 × 640 derivative of 1,152 frames rendered at 1440 × 960 and 24 fps. No new dependencies in the app.
- Exact prompts, restricted visual references, full-size source files and fulfillment proofs are excluded from this branch. Web renditions and their hashes are review material. The assets under public are retrievable on a deployment that includes them. Do not merge the preview as a way to store private work.

## Commercial boundary

Five proposed Folio works of 100 and seven Archive works of 10 use the existing rarity table. Zero serials assigned. No price. Every record has its own SKU. The existing shop links to the review. Hosted Stripe Checkout in payment mode is the proposed first transaction path. Existing Polar links stay scoped to the current shop and the legacy Stripe subscription route stays closed. This review makes no provider request.

A release needs signed-off images and licence text, merchant and price approval, private immutable benefit files, and a tested Stripe sandbox order. Reserve stock atomically before creating the payment session. Match the event to the stored reservation and price, verify payment, issue one entitlement per session and allocate a serial inside the same transaction. Do not use redirect arrival as payment evidence. Test delayed payment, retries, expired reservations, refund, simultaneous final-unit requests and recovery of a lost delivery email. Review against https://docs.stripe.com/checkout/fulfillment before activation.

A conventional download, numbered receipt and file manifest serve the current purpose. Keep any token proposal separate. A later optional external timestamp could commit only a digest of a public edition manifest. Keep personal notes, account identifiers and source files private. A token must not change the licence, edition count or canon. No mint or investment claim.

Rollback is to leave this branch unmerged and retain the parent exhibition. No persistent server data changes. Human creative, access, rights and release review remain open.
