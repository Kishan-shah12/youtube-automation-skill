# Google Antigravity Live MCP Integration Test — 2026-12-27

- **Date:** `2026-12-27`
- **Host:** Google Antigravity
- **Server:** `creatoros` (`creatoros-mcp-server` `v0.1.0`, local stdio transport)
- **Method:** Actual `call_mcp_tool` invocations (zero filesystem fallbacks)
- **Test Workflow ID:** `final-smoke-20261227`
- **Result:** **LIVE VERIFIED — 7 / 7 MCP tools succeeded**

## Tool-by-Tool Results

| # | Tool Name (`snake_case`) | Status | Key Observation |
|---|---|---|---|
| 1 | `creatoros_list_skills` | **PASS** | `count: 5`, `source_dir: ".agents/skills/"` — all 5 canonical skills discovered. |
| 2 | `creatoros_read_skill` | **PASS** | Returned full `SKILL.md` for `youtube-trend-research`. |
| 3 | `creatoros_validate_playbook` | **PASS** | `valid: true`, `playbook_id: "topic-to-youtube-short"`, `step_count: 8`, `draft_only: true`, `auto_publish: false`, 3 human gates. |
| 4 | `creatoros_workflow_start` | **PASS** | Started `final-smoke-20261227` in `provider_mode: "fixture"` (`is_live_data: false`); paused at `current_step_index: 2` (`awaiting_human_approval`). Reported missing tools. |
| 5 | `creatoros_workflow_status` | **PASS** | Confirmed `workflow_status: "awaiting_human_approval"`, `provider_modes: ["fixture"]`, `evidence_count: 1`, all 3 gates `"pending"`. |
| 6 | `creatoros_workflow_resume` | **PASS (Blocked as expected)** | Did **not** bypass `topic-selection-approval`; remained at `current_step_index: 2` with all 3 gates `approved: false`. |
| 7 | `creatoros_evidence_validate` | **PASS** | Validated sample unverified claim `CLM-FINAL-001` (`all_valid: true`, `invalid_count: 0`). |

## Key Notes

- All seven exposed tool names use `snake_case` (Antigravity's tool-enablement layer rejects dots `.` in MCP tool names, proven via controlled `creatoros_probe` vs `creatoros.probe` diagnostic).
- Workflow ran strictly in **fixture mode** (`is_live_data: false`).
- No approval bypass, no auto-approval, and no publishing occurred.
- **OpenAI Codex** and **Claude Code** remain **NOT TESTED** in this environment.
