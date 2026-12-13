---
name: playtest
description: Ask for a prediction before the final choice. Use for playtest in creator-owned worlds.
---

## Test log exercise

Ask for a prediction before the final choice. Record the input sequence and exact reply. Separate observations from planned tests.

Ask for a source passage and permission to adapt it. Mark additions as proposals. Without evidence, record the gap and stop before treating it as fact. Never send source material to a provider without consent.

Use `get_workflow_recipe` only for optional planning with reviewed inputs. Check the result against the source. Never label a simulated trace as human evidence.

### Executable contract

Call `compile_creator_card` in the production toolset with this example. Replace the project and source when adapting it. Each card field below is required and accepts trimmed text of 2–500 characters. Extra fields fail.

```json
{
  "project": "reed-quay",
  "draft": {
    "skill": "playtest",
    "source": "Reed Quay notebook, p. 2 (original example)",
    "card": {
      "hypothesis": "Reading the rope changes the decision",
      "trace": "drift then ring",
      "expected": "Player predicts who replaces the keeper",
      "falsifier": "Player expects a free crossing after reading the stitch"
    }
  }
}
```

Expect a proposal ID, hash, review state and portable bundle. Pass the last bundle and hash as `previous.bundleJson` and `previous.expectedHash` to append. Keep the prior file. Inspect before import. Save explicitly only after review.

Reference the Reed Quay example above and the get_workflow_recipe contract in packages/arcanea-mcp/src/registrations. Run the playtest case in `packages/arcanea-mcp/tests/creator-session.test.mjs` after compiling the package.
