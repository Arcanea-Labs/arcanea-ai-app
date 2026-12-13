---
name: quest-design
description: Tie the fastest solution to a lasting social cost. Use for quest design in creator-owned worlds.
---

## Promise exercise

Tie the fastest solution to a lasting social cost. Write who remembers the choice and how the next interaction changes.

Ask for a source passage and permission to adapt it. Mark additions as proposals. Without evidence, record the gap and stop before treating it as fact. Never send source material to a provider without consent.

Use `generate_quest` only for optional planning with reviewed inputs. Check the result against the source. Reject two branches with identical consequences.

### Executable contract

Call `compile_creator_card` in the production toolset with this example. Replace the project and source when adapting it. Each card field below is required and accepts trimmed text of 2–500 characters. Extra fields fail.

```json
{
  "project": "reed-quay",
  "draft": {
    "skill": "quest-design",
    "source": "Reed Quay notebook, p. 2 (original example)",
    "card": {
      "giver": "Ila",
      "goal": "Bring her brother home",
      "shortcut": "Ring at the first tide mark",
      "debt": "Her brother inherits the crossing"
    }
  }
}
```

Expect a proposal ID, hash, review state and portable bundle. Pass the last bundle and hash as `previous.bundleJson` and `previous.expectedHash` to append. Keep the prior file. Inspect before import. Save explicitly only after review.

Reference the Reed Quay example above and the generate_quest contract in packages/arcanea-mcp/src/registrations. Run the quest-design case in `packages/arcanea-mcp/tests/creator-session.test.mjs` after compiling the package.
