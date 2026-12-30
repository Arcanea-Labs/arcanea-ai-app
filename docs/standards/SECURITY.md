# Security standard: arcanea-ai-app

- Secrets live in Vercel, Supabase and GitHub Actions secret storage only. Never commit a value, never print one in a log or PR.
- Untrusted input: chat messages, uploaded sources, book and world submissions, webhook bodies and MCP tool output. Validate at the boundary and keep customer keys (BYOK) out of logs.
- Supabase RLS, private source access, billing, auth, MCP tool authority and deploy configuration are security-sensitive and need maintainer approval.
- Claude may open draft PRs and comment. Merging, deploying, rotating credentials and deleting data stay with the maintainer.
- Do not put vulnerability details in a public issue. Open an issue that asks for a private contact and says nothing else.
