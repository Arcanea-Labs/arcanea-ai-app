---
name: game-loop
description: Start with a verb and one counter. Use for game loop in creator-owned worlds.
---

## Crossing loop exercise

Start with a verb and one counter. Write out all reachable states for two turns. Mark absorbing states and remove free retries.

Ask for a source passage and permission to adapt it. Mark additions as proposals. Without evidence, record the gap and stop before treating it as fact. Never send source material to a provider without consent.

Use `plan_game` only for optional planning with reviewed inputs. Check the result against the source. Reject a loop without a reachable ending.

### Executable contract

Call `compile_creator_card` in the production toolset with this example. Replace the project and source when adapting it. Each card field below is required and accepts trimmed text of 2–500 characters. Extra fields fail.

```json
{
  "project": "reed-quay",
  "draft": {
    "skill": "game-loop",
    "source": "Reed Quay notebook, p. 2 (original example)",
    "card": {
      "verb": "Signal or drift",
      "resource": "Two tide marks",
      "feedback": "Each drift exposes a stitch and costs a mark",
      "stop": "Ring or exhaust both marks"
    }
  }
}
```

Expect a proposal ID, hash, review state and portable bundle. Pass the last bundle and hash as `previous.bundleJson` and `previous.expectedHash` to append. Keep the prior file. Inspect before import. Save explicitly only after review.

Reference the Reed Quay example above and the plan_game contract in packages/arcanea-mcp/src/registrations. Run the game-loop case in `packages/arcanea-mcp/tests/creator-session.test.mjs` after compiling the package.
