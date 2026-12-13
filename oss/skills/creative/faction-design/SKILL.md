---
name: faction-design
description: Name the labor that maintains the scarce resource. Use for faction design in creator-owned worlds.
---

## Keepers exercise

Name the labor that maintains the scarce resource. Write an offer the opposition could rationally accept and the line it cannot cross.

Ask for a source passage and permission to adapt it. Mark additions as proposals. Without evidence, record the gap and stop before treating it as fact. Never send source material to a provider without consent.

Use `analyze_factions` only for optional planning with reviewed inputs. Check the result against the source. Reject groups distinguished only by costume.

### Executable contract

Call `compile_creator_card` in the production toolset with this example. Replace the project and source when adapting it. Each card field below is required and accepts trimmed text of 2–500 characters. Extra fields fail.

```json
{
  "project": "reed-quay",
  "draft": {
    "skill": "faction-design",
    "source": "Reed Quay notebook, p. 2 (original example)",
    "card": {
      "group": "Rope menders",
      "resource": "Only supply of saltproof thread",
      "demand": "Keep one trained ferryman",
      "concession": "Accept a volunteer after winter"
    }
  }
}
```

Expect a proposal ID, hash, review state and portable bundle. Pass the last bundle and hash as `previous.bundleJson` and `previous.expectedHash` to append. Keep the prior file. Inspect before import. Save explicitly only after review.

Reference the Reed Quay example above and the analyze_factions contract in packages/arcanea-mcp/src/registrations. Run the faction-design case in `packages/arcanea-mcp/tests/creator-session.test.mjs` after compiling the package.
