---
name: encounter-design
description: Reveal a warning before charging the player. Use for encounter design in creator-owned worlds.
---

## Low tide exercise

Reveal a warning before charging the player. Simulate a cautious player and a hurried one. Preserve one recovery move after the first error.

Ask for a source passage and permission to adapt it. Mark additions as proposals. Without evidence, record the gap and stop before treating it as fact. Never send source material to a provider without consent.

Use `plan_game` only for optional planning with reviewed inputs. Check the result against the source. Reject unavoidable loss before feedback.

### Executable contract

Call `compile_creator_card` in the production toolset with this example. Replace the project and source when adapting it. Each card field below is required and accepts trimmed text of 2–500 characters. Extra fields fail.

```json
{
  "project": "reed-quay",
  "draft": {
    "skill": "encounter-design",
    "source": "Reed Quay notebook, p. 2 (original example)",
    "card": {
      "warning": "The mooring knots whiten",
      "action": "Drift for a closer look",
      "counterplay": "Ring while one mark remains",
      "failure": "Mud strands the boat"
    }
  }
}
```

Expect a proposal ID, hash, review state and portable bundle. Pass the last bundle and hash as `previous.bundleJson` and `previous.expectedHash` to append. Keep the prior file. Inspect before import. Save explicitly only after review.

Reference the Reed Quay example above and the plan_game contract in packages/arcanea-mcp/src/registrations. Run the encounter-design case in `packages/arcanea-mcp/tests/creator-session.test.mjs` after compiling the package.
