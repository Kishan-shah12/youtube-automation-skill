# Public GitHub Release Checklist (`v0.1.0-beta`)

Release positioning: **Draft-only, local open-source beta with human review.**

## Pre-Release Verification

- [x] MIT License present with confirmed copyright holder (`Kishan Sah (@Kishan-shah12)`).
- [x] `node scripts/validate-all.mjs` exits `0` (**71/71 automated tests**, skills, JSON, Markdown links, SVG, secret scan).
- [x] Clean temporary-copy reproducibility check passed (zero reliance on original working tree state).
- [x] Zero `.env`, `.pem`, `.key`, or personal absolute paths in tracked documentation or templates.
- [x] Local MCP configs (`.agents/mcp_config.json`, `.mcp.json`, `.codex/config.toml`) and `.tmp/` verified gitignored.
- [x] Security audit completed ([`SECURITY_AUDIT.md`](SECURITY_AUDIT.md)); `SEC-05` and `SEC-06` documented transparently.
- [x] All Phase 7.1–7.5 reports and benchmark baselines preserved untouched.
- [x] Agent compatibility labeled honestly: **Antigravity (LIVE VERIFIED — 7/7 MCP tools)**; **Codex & Claude Code (NOT TESTED)**.
- [x] Provider status labeled honestly: **Fixture (verified)**; **Ollama `qwen2.5:3b` (live verified)**; **Gemini, Tavily, YouTube Data API v3 (mock-tested only)**; **OpenAI / Anthropic (planned)**.
- [ ] **Owner review:** Confirm `git status` and review staged diff before committing.
- [ ] **Owner action:** Commit and push `main` when ready.
- [ ] **Owner action:** Confirm GitHub Actions CI passes remotely on Node 20 & 22.
- [ ] **Owner action:** Tag and publish `v0.1.0-beta` on GitHub Releases with honest release notes.
- [ ] **Owner action:** Enable GitHub private vulnerability reporting and repository topics.

## Explicit Non-Goals for `v0.1.0-beta`

- No autonomous publishing or YouTube uploads.
- No multi-tenant hosted deployment claims.
- No ranking, CTR, or virality guarantees.
