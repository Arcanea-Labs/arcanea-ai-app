# Arcanea homepage: one story

The homepage carried 18 sections, 19 second-level headings and about 2,590 words. On a phone it was 33,012 CSS pixels tall. The hero spoke about "persistent world graphs" and "frontier world-graph runtime" and used emerald instead of the brand teal. This change keeps one promise and shows it: type a sentence, get a world you can edit, come back to it.

Governing source: `TASTE.md` Gate 5. Above the fold: brand mark, one line, chat input. Below: what it is, what we made with it, who helps, what you keep, questions, one action.

## Directions compared

1. Restore the August hero, "Build living worlds with AI agents", with the armillary artwork. Rejected: it brings back the fantasy-game hero that `TASTE.md` refuses.
2. Lead with "A universe waiting to be created." Rejected: the Signature Language record marks the line as not approved for publication.
3. Name the concrete promise on the quiet dark canvas: "Build a world that remembers." Chosen.

## Hero and header come from #866

#866 put the crystal emblem at the centre of the hero and redrew the header and the footer brand block. This change keeps those as they are, including the chat box and its wording, and owns only the sections below the hero.

## Copy and claims

- The six draft parts mirror `worldDraftSchema` in `apps/web/lib/worlds/draft.ts`.
- The example record is condensed from the published World Starter at `/shop/sample`.
- Alera's line comes from `apps/web/lib/intelligence/agents.ts`. The other Guardian lines were already on the page.
- Removed because no source supported them: undated verdicts on ChatGPT, Claude and Character.AI, an open-source claim for the whole app, one-click publishing, and "50+ characters consistent".
- Removed because of third-party IP: the homepage link and app shortcut to the JARVIS room.
- No page or URL was removed. `/voice` and `/books` moved to the footer.

## Known limits

The captures come from a local development server. Kindred Realms artwork is served from Vercel Blob, which that environment cannot reach, so it is blank in every capture, before and after. Check it on the preview deployment.
