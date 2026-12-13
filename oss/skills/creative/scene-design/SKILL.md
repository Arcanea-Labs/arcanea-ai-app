---
name: scene-design
description: Stage the conflict with an object both people can touch. Use for scene design in creator-owned worlds.
---

## Departure exercise

Stage the conflict with an object both people can touch. Write a silent version first. End when possession changes.

Ask for a source passage and permission to adapt it. Mark additions as proposals. Without evidence, record the gap and stop before treating it as fact. Never send source material to a provider without consent.

Use `plan_cinematic_scene` only for optional planning with reviewed inputs. Check the result against the source. Fail if the exit restores the starting positions.

### Executable contract

Call `compile_creator_card` in the production toolset with this example. Replace the project and source when adapting it. Each card field below is required and accepts trimmed text of 2–500 characters. Extra fields fail.

```json
{
  "project": "reed-quay",
  "draft": {
    "skill": "scene-design",
    "source": "Reed Quay notebook, p. 2 (original example)",
    "card": {
      "objective": "Get aboard before low tide",
      "obstacle": "Her brother holds the clapper",
      "gesture": "Ila oils the hinge to buy him another minute",
      "exit": "The rope goes taut in his hands"
    }
  }
}
```

Expect a proposal ID, hash, review state and portable bundle. Pass the last bundle and hash as `previous.bundleJson` and `previous.expectedHash` to append. Keep the prior file. Inspect before import. Save explicitly only after review.

Reference the Reed Quay example above and the plan_cinematic_scene contract in packages/arcanea-mcp/src/registrations. Run the scene-design case in `packages/arcanea-mcp/tests/creator-session.test.mjs` after compiling the package.
