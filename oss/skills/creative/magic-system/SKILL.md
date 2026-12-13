---
name: magic-system
description: Specify an observable change and who pays. Use for magic system in creator-owned worlds.
---

## Bell exercise

Specify an observable change and who pays. Attempt two casts in a row and state why the second cannot erase the debt.

Ask for a source passage and permission to adapt it. Mark additions as proposals. Without evidence, record the gap and stop before treating it as fact. Never send source material to a provider without consent.

Use `generate_magic` only for optional planning with reviewed inputs. Check the result against the source. Reject invisible or optional costs.

### Executable contract

Call `compile_creator_card` in the production toolset with this example. Replace the project and source when adapting it. Each card field below is required and accepts trimmed text of 2–500 characters. Extra fields fail.

```json
{
  "project": "reed-quay",
  "draft": {
    "skill": "magic-system",
    "source": "Reed Quay notebook, p. 2 (original example)",
    "card": {
      "source": "Braided names",
      "effect": "Draws the ferry to shore",
      "limit": "Only one passenger",
      "cost": "Passenger takes a lifetime shift",
      "tell": "A fresh stitch blooms on the rope"
    }
  }
}
```

Expect a proposal ID, hash, review state and portable bundle. Pass the last bundle and hash as `previous.bundleJson` and `previous.expectedHash` to append. Keep the prior file. Inspect before import. Save explicitly only after review.

Reference the Reed Quay example above and the generate_magic contract in packages/arcanea-mcp/src/registrations. Run the magic-system case in `packages/arcanea-mcp/tests/creator-session.test.mjs` after compiling the package.
