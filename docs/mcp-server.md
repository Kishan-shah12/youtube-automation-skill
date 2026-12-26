# CreatorOS MCP Server (`@creatoros/mcp-server`)

Status: **Implemented & Tested (stdio + in-memory MCP client)** · Workflow execution uses the **offline fixture adapter** (`provider_mode: "fixture"`).

The CreatorOS MCP server lives in [`packages/mcp-server/`](../packages/mcp-server/) with isolated dependencies so [`packages/core/`](../packages/core/) remains zero-dependency.

## SDK & Transport

- **Server SDK:** `@modelcontextprotocol/server` `2.6.0` (local `stdio` transport via `serveStdio`)
- **Validation:** `zod` `4.6.7`
- **Test Client:** `@modelcontextprotocol/client` `2.6.0` (`devDependencies`)
- **Streams:** `stdout` is strictly reserved for JSON-RPC 2.0 protocol messages; startup logs and diagnostics write to `stderr`.

## Implemented Tools (7)

| Tool | Purpose | Key Input | Status |
|---|---|---|---|
| `creatoros.list_skills` | List canonical skills in `.agents/skills/` with frontmatter | `{}` | Implemented & Tested |
| `creatoros.read_skill` | Read one `SKILL.md` strictly inside `.agents/skills/` (blocks path traversal & symlinks escaping root) | `{ skill }` | Implemented & Tested |
| `creatoros.validate_playbook` | Validate `playbook.json` via the core workflow engine validator | `{ playbook_path }` | Implemented & Tested |
| `creatoros.workflow.start` | Start a workflow run using the explicit fixture adapter; pauses at human gates | `{ state_id, playbook_path?, user_input, available_tools? }` | Implemented & Tested (fixture mode) |
| `creatoros.workflow.status` | Inspect persisted state, `missing_tools`, evidence count, and approvals | `{ state_id }` | Implemented & Tested |
| `creatoros.workflow.resume` | Resume a persisted workflow run (cannot bypass pending/rejected/stale gates) | `{ state_id, playbook_path? }` | Implemented & Tested (fixture mode) |
| `creatoros.evidence.validate` | Validate one or more Evidence Ledger entries | `{ entries[] }` | Implemented & Tested |

### Fixture Mode Transparency
`creatoros.workflow.start` and `creatoros.workflow.resume` return:
- `provider_mode: "fixture"`
- `is_live_data: false`
- An explicit `notice` stating output is deterministic mock data, **not** live research or real AI-generated content.

## Approval Security & Limitations

- **No approve/reject MCP tools:** Approval and rejection decisions are intentionally **not** exposed over MCP. Use the local CLI:
  ```bash
  node packages/core/src/cli.mjs approve --gate topic-selection-approval --reviewer <name> --state .tmp/mcp-workflows/<state_id>.state.json
  ```
- **Hash-bound approvals:** Each approval stores the SHA-256 hash of the canonicalized consumed artifacts (`artifact_hash`). Any edit to those artifacts after approval causes `creatoros.workflow.resume` to return `approval_invalidated` and mark the approval `stale`.
- **Important security limitation:** Plain SHA-256 change detection catches accidental edits and drift, but it is **not** equivalent to authenticated reviewer identity, cryptographic signing, or protection against an attacker who can edit the entire local state file (and forge both the artifact and hash). Do not treat this MVP as production-grade authentication.

## Running Locally & Testing

If your machine has a `PATH` conflict on `npm`, invoke Homebrew Node/npm explicitly for the MCP package:

```bash
# Start stdio server (for MCP hosts)
node packages/mcp-server/src/stdio.mjs

# Run MCP in-memory + stdio test suite (11 tests)
node --test packages/mcp-server/tests/mcp-server.test.mjs
```

## Project-Scoped Agent Configuration

- [OpenAI Codex](agents/codex.md)
- [Claude Code (`.mcp.json`)](agents/claude-code.md)
- [Google Antigravity (`.agents/mcp_config.json`)](agents/antigravity.md)
