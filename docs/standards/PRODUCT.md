# Product standard: arcanea-ai-app

Who it serves: people building worlds, stories, music and games with AI.
What a visitor gets in the first screen: a place to start or open a world, and what it can do for them.
What this repo must never do: change locked canon (`.arcanea/lore/CANON_LOCKED.md`), or show a private source to someone without access.

## Targets

Each row is a number, the command that measures it and where the number comes from.

| Target                                                | Number       | Measured by                                     |
| ----------------------------------------------------- | ------------ | ----------------------------------------------- |
| Lighthouse accessibility score                        | 0.95 min     | `gh workflow run lighthouse.yml --ref <branch>` |
| Cumulative layout shift                               | 0.1 max      | `gh workflow run lighthouse.yml --ref <branch>` |
| Largest contentful paint, desktop lab                 | 2,500 ms max | `gh workflow run lighthouse.yml --ref <branch>` |
| High-severity migration findings outside the baseline | 0            | `pnpm test:security`                            |

The Lighthouse numbers are the thresholds already in `.github/lighthouse/lighthouserc.json`. The workflow is manual and advisory, and it needs a successful Vercel preview for the branch.

## Done means

A change is done when `.claude/skills/verify` passes, every target holds, and a stranger can follow the acceptance criteria in the PR.
