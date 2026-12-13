---
name: asset-brief
description: Derive each detail from a player decision. Use for asset brief in creator-owned worlds.
---

## Rope detail exercise

Derive each detail from a player decision. Include an accessible text substitute and list source, license and allowed use per file.

Ask for a source passage and permission to adapt it. Mark additions as proposals. Without evidence, record the gap and stop before treating it as fact. Never send source material to a provider without consent.

Use `generate_asset_brief` only for optional planning with reviewed inputs. Check the result against the source. Block rendering or redistribution if permission is unknown.

### Executable contract

Call `compile_creator_card` in the production toolset with this example. Replace the project and source when adapting it. Each card field below is required and accepts trimmed text of 2–500 characters. Extra fields fail.

```json
{
  "project": "reed-quay",
  "draft": {
    "skill": "asset-brief",
    "source": "Reed Quay notebook, p. 2 (original example)",
    "card": {
      "subject": "Rope stitched with names",
      "function": "Foreshadows the passenger cost",
      "constraint": "Readable as text without color",
      "rights": "Original text only, no licensed media supplied"
    }
  }
}
```

Expect a proposal ID, hash, review state and portable bundle. Pass the last bundle and hash as `previous.bundleJson` and `previous.expectedHash` to append. Keep the prior file. Inspect before import. Save explicitly only after review.

Reference the Reed Quay example above and the generate_asset_brief contract in packages/arcanea-mcp/src/registrations. Run the asset-brief case in `packages/arcanea-mcp/tests/creator-session.test.mjs` after compiling the package.
