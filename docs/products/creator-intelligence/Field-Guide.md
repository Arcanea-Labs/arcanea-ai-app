# AI Game Creator Field Guide
## The last crossing
Arcanea · Codex · 13 December 2026 · Revision 1 · Private playtest edition

A girl can rescue her brother by ringing a ferry bell. The passenger becomes the next ferryman. What should the player know before they reach for the rope?

Build this decision twice. First give the player the rule. Then reveal it through an object. Keep the version in which your tester can explain the cost and still hesitates.

### Play the crossing

Use Node 24 in the app checkout. The sample needs no account, network access or model. From the repository root run

    node docs/products/creator-intelligence/first-game.mjs

Type ring. Start again and type drift, then ring. On a third run drift twice. Compare what you knew at each choice. The second run buys information at the risk of losing the crossing. It reaches the same shore as the first.

| Before input | Ring | Drift |
| --- | --- | --- |
| Two knots | Cross and pass on the debt | Spend a knot and read a name |
| One knot | Cross knowing the cost | Run aground |
| Ashore or stranded | End | End |

This table is a test oracle. Give it to the person checking the implementation after they play. Giving it to them first would spoil the discovery.

### Write a rule you can play

Begin with one exchange in your own words. “Each rescue names a replacement.” Underline the verb. Put its price in a second person's hands. If the price is only a smaller score, write a scene tomorrow morning in which the price matters. Who is missing at breakfast?

Choose a warning. A narrator saying “beware the curse” tells the player to worry. A half-stitched name lets them predict what will happen. Ask someone to point to the evidence behind their prediction. If they cannot, try replacing the warning before adding another turn.

### Collaborate with a model

Use original or cleared notes. Give a writing assistant the rule, the state table and this assignment.

> Propose two clues a boat builder could leave with thread. Limit each to twelve words. Preserve the two actions and both endings. Under each clue, state what a player might infer incorrectly. Do not generate media or call another service.

One plausible answer is “The pull rope bears the names of everyone who ever crossed.” That implies a passenger list. A better clue is “Each keeper's name ends where the next keeper's knot begins.” Now the object suggests succession. A model can supply alternatives. You decide which inference the player deserves.

### Change one thing

Copy the examples JSON to a personal working file. In character-forge change the consequence to “Her brother takes the oar until a stranger volunteers.” Pass the file path after the script name. Do the earlier clues still imply a lifetime? Find every reference to duration, including the magic-system card. Mark the old statement as superseded in your notes and replay both endings. A story edit can invalidate a perfectly functioning test.

For a mechanics change in a personal copy of the script, start with three knots. Update the opening, the intermediate feedback and the state table together. Predict what happens after two drifts before running it. The original implementation hardcodes one remaining knot. Replace that line with feedback derived from the remaining count. Add the new third-drift loss case before trusting the edit.

### First outside test

Use one fresh player. Ask them to think aloud and stop just before the second input. Record the words they use to describe the risk. Ask which action they expect to choose and why. After play, ask them to retell the ending without reading it back.

| Observation | Revision to try | Proof on a fresh run |
| --- | --- | --- |
| They think drift is free | Show a knot slipping under the rail | They predict the last safe turn |
| They foresee the loss but cannot explain it | Tie the stitched name to a previous keeper | They cite the rope |
| They see the price and always ring | Give the keeper a dependent ashore | They can defend either decision |

Keep the run log, the changed line and one reason to revert. Record “untested” until a real player answers. Before distribution clear text, fonts, sound, art, model terms and engine notices separately. The sample contains no third-party media.

Source materials include the original Reed Quay exercise, first-game.mjs and oss/skills/creative/creator-examples.json at this revision. The example is a creator proposal outside official lore. Rights and independent playtest review are pending.
