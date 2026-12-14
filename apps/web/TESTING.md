# Testing apps/web

`pnpm -C apps/web run test` runs the hermetic unit suites in sequence (no network, database, secrets or provider keys).

| Suite                    | In `test`? | Why                                             |
| ------------------------ | ---------- | ----------------------------------------------- |
| `test:agentdb`           | yes        | Local store, no I/O beyond the process          |
| `test:projects`          | yes        | Pure contract/unit tests                        |
| `test:media`             | yes        | Pure contract test                              |
| `test:billing`           | yes        | `fetch` is stubbed, fake keys set in-test       |
| `test:saga-gate`         | yes        | Pure gate logic                                 |
| `test:video-admission`   | yes        | Pure logic                                      |
| `test:models`            | yes        | Static data checks                              |
| `test:webmcp`            | yes        | Local catalog checks                            |
| `test:safe-fetch`        | no         | Resolves `localtest.me` over real DNS (network) |
| `test:mcp-world-context` | no         | Needs a built `@arcanea/mcp-server` `dist/`     |
| `test:e2e*`              | no         | Playwright, needs a running app                 |
