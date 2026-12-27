# Agent Compatibility Matrix & Verification Record

- **Test Date:** `2026-12-27`
- **Operating System:** macOS `27.2.1` (Build `26B131`)
- **Node.js (used for tests):** `/opt/homebrew/bin/node` (`v22.23.4`)
- **CreatorOS MCP Server:** `creatoros-mcp-server` `v0.1.0` (`@modelcontextprotocol/server` `2.6.0`, `zod` `4.6.7`, stdio transport)

## Verified Test Layers

| Layer | Status | Details |
|---|---|---|
| **In-memory MCP Client (`InMemoryTransport`)** | **PASS (10/10)** | Initializes server, discovers 7 tools, rejects traversal/invalid args, enforces human approval gates, validates evidence, handles unavailable provider safely. |
| **Real `stdio` Process (`StdioClientTransport`)** | **PASS (1/1)** | Spawns `node packages/mcp-server/src/stdio.mjs`, discovers 7 tools, verifies `stdout` contains only JSON-RPC 2.0 messages and logs go strictly to `stderr`. |
| **Concurrency & State Integrity Suite** | **PASS (8/8)** | Independent concurrent starts, concurrent status reads, locked simultaneous resumes, corrupted JSON, invalid schema, duplicate approval rejection, state-ID traversal block, atomic write/reload. |
| **Workflow Engine Core Tests (`node:test`)** | **PASS (9/9)** | End-to-end 8-step completion, missing provider, invalid skill ref, error recovery, bad evidence ref, rejected approval, post-approval tamper invalidation, disk resume, secret refusal. |

## Host-by-Host Compatibility

| Agent Host | Official Project Config | Skill Discovery | Live MCP Host Connection | Tool Execution Inside Host | Blocker / Notes |
|---|---|---|---|---|---|
| **Google Antigravity** (`Antigravity 2.app` / `Antigravity IDE.app`) | `.agents/mcp_config.json` (template: [`.agents/mcp_config.example.json`](../.agents/mcp_config.example.json)) | **Observed (5/5 skills)** | **LIVE VERIFIED** | **LIVE VERIFIED — 7/7 MCP tools** | All 7 `snake_case` tools (`creatoros_*`) executed live via `call_mcp_tool` on `2026-12-27`. See [`evals/runs/2026-12-27-antigravity-live-mcp.md`](../evals/runs/2026-12-27-antigravity-live-mcp.md). |
| **OpenAI Codex** | `.codex/config.toml` (template: [`.codex/config.example.toml`](../.codex/config.example.toml); requires `trust_level = "trusted"`) | **NOT TESTED** | **NOT TESTED** | **NOT TESTED** | `codex` CLI / app is not installed on this machine. |
| **Claude Code** | `.mcp.json` (template: [`.mcp.json.example`](../.mcp.json.example)) | **NOT TESTED** | **NOT TESTED** | **NOT TESTED** | `claude` CLI is not installed on this machine. |

> **Honesty rule:** A config file existing on disk does **not** count as a passing integration. All three hosts remain **NOT CERTIFIED** until live tool calls succeed inside each host.

## Commands for Testing Codex & Claude Code Later

### OpenAI Codex
```bash
cp .codex/config.example.toml .codex/config.toml
# Edit .codex/config.toml: set [projects."<your-absolute-repo-path>"] trust_level = "trusted"
# Launch Codex in the repo root and ask it to list tools from the `creatoros` MCP server.
```

### Claude Code
```bash
cp .mcp.json.example .mcp.json
# Approve the project-scoped MCP server prompt when Claude Code starts in the repo root:
claude mcp list
```

## Security Review Summary

- **Filesystem & symlink containment:** `creatoros_read_skill` resolves `realpath` and enforces containment inside `.agents/skills/`; `validate_playbook`, `workflow.start`, and `workflow.resume` reject absolute paths and `..` traversal.
- **State isolation:** Each workflow uses its own `<state_id>.state.json` validated against strict alphanumeric ID regex (`^[a-z0-9][a-z0-9_-]{0,63}$`).
- **Concurrency:** Per-workflow exclusive lockfile (`wx` atomic open) serializes overlapping `start`/`resume` calls; `saveState` writes to unique temp files before atomic `rename`.
- **Secret redaction:** `containsSecretPattern` blocks persisting known API key patterns in workflow state and redacts error strings returned via MCP.
- **Approval limitations:** Plain SHA-256 `artifact_hash` detects accidental edits or drift after approval, but is **not** authenticated reviewer identity, cryptographic signing, or protection against an attacker with write access to the entire local state file.
- **Fixture mode:** Workflow tools currently execute strictly in `provider_mode: "fixture"` (`is_live_data: false`).
