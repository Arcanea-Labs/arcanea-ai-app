# Undertide Court design lock

Start the local League of Arcanea prototype at `/showcase/league/index.html`. The match teaches the player to read committed rival moves and contest one relay. The player chooses Rivet, Kite or Chime, whose arts change defense, reach or timing. Press and Echo are deterministic local bots. This is a match prototype. The names, arena and action set are original Arcanea proposals pending canon review. The board contains procedural DOM/CSS graphics and inherits the existing Aetherforge token sheet. Third-party game code, assets, fonts, and online services are absent from this slice.

## Scope and dependencies

- Owner: Open Worlds implementation, with Aetherforge issue [#812](https://github.com/Arcanea-Labs/arcanea-ai-app/issues/812) as the current gameplay coordination point.
- Base: [c9f2e1ff84f87175310cddd9a4057694732c4241](https://github.com/Arcanea-Labs/arcanea-ai-app/tree/c9f2e1ff84f87175310cddd9a4057694732c4241). The comparable paths covered model comparison, design reviews and Aetherforge, with no playable League route on this base.
- Runtime: static showcase files, native ES modules and CSS. Shared dependency is `../aetherforge/tokens.css`. Browser tests use an ordinary HTTP server.
- System boundary: one arena, three champions and two local rivals. No multiplayer, backend identity, paid content, persistence or canon promotion.
- Reversal: remove or revert the sibling `showcase/league/` candidate and its receipts.

## Readability decisions

- An inset teal outline identifies legal targets. A dashed orange border marks planned rival advances. A solid orange inset marks a planned strike. Accessible cell names identify the same conditions. The relay has brass rings and a text label.
- Forecasts sit above the board on compact and desktop layouts. Damage and order interruption are visible in the last exchange. Champion silhouettes and text remain recognizable in monochrome.
- The player can complete a match with keyboard, mouse or touch. Terrain and units are represented with CSS geometry and readable type. There is no motion dependency.

## Reproduction

Run `node --test docs/aetherforge/arena-verify.mjs` with Node 24. The regression checks cover all three champion victories, telegraphed evasion, guard and interruption through action traces, a rival victory, and rejection of impossible actions. From the repository root, `python3 -m http.server 4182 --bind 127.0.0.1 --directory apps/web/public` serves the prototype. Open the League path above to replay a match.

The UI captures record browser verification at 375, 768 and 1440 CSS pixels. No comparable League interface exists at the base revision. Browser timing is local laboratory evidence. Physical-device, first-time human, production deployment and commercial acceptance require separate evidence.

[375 px](league-evidence/375.webp) · [768 px](league-evidence/768.webp) · [1440 px](league-evidence/1440.webp)
