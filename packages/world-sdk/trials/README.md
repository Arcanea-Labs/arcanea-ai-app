# Deterministic realm trials

This module extends the world SDK with replayable movement, switchable bridges, collectible objectives, patrols and a fixed turn budget. The author supplies a rectangular string grid. S is the start, G the goal, * an objective, # a wall and . a floor. A B tile lets the player switch between bridge groups a and b. A patrol is an optional repeating list of zero-based tile offsets. Contact at the end of an action ends the run. A clear requires every objective.

Run `node examples/crossing.mjs` or `node --test trial.test.mjs` from this directory. Call `createTrial(rows, limit, patrol)` to create rules. Persist a versioned world identifier and the accepted action list. Rebuild the state with `replay(actions)` on load. Blocked inputs consume no time. A replay proves consistency with the supplied rules. A public competition must separately establish entrants, attempts, timing and score authority.

The MIT license in this directory covers this module, its neutral fixture and tests. Creator-authored worlds carry their own terms. Trademarks, character names, narrative, releases, media, commissions and paid campaigns require a separate grant from their owners. The development example contains no campaign data or imagery.
