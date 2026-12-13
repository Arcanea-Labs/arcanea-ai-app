# Character & Worldbuilding Toolkit
Arcanea · Codex · 13 December 2026 · Revision 1 · Private playtest edition

Use the enclosed character, a source note you control and one blank page. You will leave with a playable choice, a source record and an editable character bundle.

## At the writing table

Fold the page down the middle. On the left write what your protagonist needs from another person. On the right write what that person would lose by saying yes. Draw a line between the two answers. Write one action above the line that makes both things happen.

| Question | Reed Quay notebook, page 2 | Your answer |
| --- | --- | --- |
| Who acts? | Ila Venn repairs ferry ropes | |
| What does she want? | Get her brother across | |
| What does she dread? | The bell will recognize her theft | |
| What does she say under pressure? | Count the ropes again. One of them used to be a road. | |
| What can a player do? | Ring or wait on the current | |
| What survives the choice? | Her brother takes the oar | |

Try writing the brother's line. “I forgive you” closes the argument. “Did you stitch my name before you came for me?” opens a second reading of the whole trip. Keep the second line only if the story can bear suspicion.

## Make a playable file

Use Node 24 with the repository's existing workspace dependencies. Compile the MCP package from this revision first. From the app root run

    pnpm --dir packages/arcanea-mcp run build
    node docs/products/creator-intelligence/first-game.mjs --forge keeper.json
    node docs/products/creator-intelligence/first-game.mjs keeper.json
    node docs/products/creator-intelligence/first-game.mjs --forge keeper-v2.json keeper.json

Enter accepts a displayed value. Supply a short source reference, such as “My ferry notebook, page 4”. Use a new filename each time. The editor saves before play. Quit ends the game and leaves the proposal available. A file collision leaves the previous version intact. A damaged checksum requires the earlier intact copy. A checksum cannot prove authorship.

The exercise keeps the ferry setting, two available commands and stranded ending fixed. The choice field is dramatic text. Match it to those actions. To change the rules, use the Field Guide's state-table exercise. Never put private notes in a shared bundle. Revision history travels with it.

## Build the surrounding world

Open oss/skills/creative/creator-examples.json. Work in four passes and keep the original file.

1. Copy character-forge, world-build and magic-system. Replace the actor, place, visible tell and cost. Ask who can refuse the exchange.
2. Use faction-design, story-weave and scene-design to identify who benefits, when the player realizes it and what changes hands. Remove one speech and let a gesture carry its information.
3. Translate the rule into game-loop, quest-design and encounter-design. Count the moves before failure. Play the shortest route and the longest route.
4. Use arcanea-canon for a contradiction, playtest for a falsifiable prediction and asset-brief for one necessary prop. A conflict stays open until the source owner resolves it. An asset brief grants no production rights.

### Continuity slip

| Source and locator | Claim | Contrary evidence | Decision | Who can approve |
| --- | --- | --- | --- | --- |
| Quay notebook p. 2 | Silent crossing preserves the keeper | Draft ending appoints a new keeper without a bell | Keep the old keeper aboard | Story owner |
| | | | | |

### Hand off to another creator

Enable the production toolset on the local Arcanea MCP server. Submit each example under draft with project set to reed-quay to compile_creator_card. On later calls include previous with bundleJson and expectedHash from the preceding response's bundleJson and hash. Ask the second reader to inspect_world_bundle before import_world_bundle into a fresh session. Use save_world only with permission. Portable bundles carry references, not media files. Keep the original file for recovery.

Ask the reader to describe one fact, one inference and one contradiction. Record their independent answers before showing the continuity slip. The exercise passes when the reader can name who pays, trace that answer to a note and recover the original ending after one revision.

Source materials include the original Reed Quay cards, MCP creation graph and world-transfer contract. All additions remain proposals. No redistribution license or official canon approval is implied.
