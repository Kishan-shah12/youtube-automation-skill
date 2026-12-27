# CreatorOS Security Audit (`v0.1.0`)

- **Audit Date:** `2026-12-27`
- **Scope:** Canonical skills, zero-dependency workflow engine, approval & evidence modules, local stdio MCP server (`7` tools), AI/search/YouTube providers, optional SSRF source fetcher, dependencies, and repository hygiene.
- **Methodology:** Code review, deterministic regression testing (zero paid API calls or external attacks), and offline repository secret/hygiene scanning.

## Architecture & Trust Boundaries

- **Trusted boundary:** Local human operator running CLI commands (`packages/core/src/cli.mjs`) with direct filesystem access.
- **Untrusted inputs:** LLM outputs, user-supplied briefs, retrieved web snippets, YouTube metadata/comments, fetched HTML/text, and externally edited workflow state JSON.
- **Explicit non-goal:** CreatorOS cannot protect against a malicious local administrator who can modify both source code and persisted state files directly.

## Findings by Severity

| ID | Severity | Finding | Status |
|---|---|---|---|
| **SEC-01** | **High** | AI-emitted `artifact.auto_publish: true` was caught by `eval-gates.mjs`, but `workflow-engine.mjs` did not explicitly reject `auto_publish: true` in `userInput`, step artifacts, or tampered state files. | **FIXED** (`POLICY_VIOLATION` enforced in `createInitialState`, `validateStepResult`, `validateStateShape`, and `runWorkflow`) |
| **SEC-02** | **Medium** | `verifyGateApproval()` did not assert `approvalRecord.step_id === expectedStepId`, allowing a replayed approval record from another gate if copied manually. | **FIXED** (`APPROVAL_STEP_MISMATCH`) |
| **SEC-03** | **Medium** | `safe-source-fetcher.mjs` blocked standard dotted IPv4/IPv6 private ranges, but did not block obfuscated numeric/hex/octal IPv4 literals (e.g., `2130706433`, `0x7f000001`, `0177.0.0.1`). | **FIXED** (`OBFUSCATED_IP_RE` added) |
| **SEC-04** | **Medium** | `runWorkflow()` did not reject out-of-range `current_step_index > playbook.steps.length` before exiting the loop as `"completed"`. | **FIXED** (`INVALID_STATE_SCHEMA`) |
| **SEC-05** | **Medium (Documented Limitation)** | Standard Node `fetch()` validates URLs *before* DNS resolution rather than pinning the resolved IP at TCP connect time (**DNS-rebinding / TOCTOU risk**). | **OPEN — DOCUMENTED** (do not expose `safe-source-fetcher.mjs` to untrusted public multi-tenant traffic without pinned-IP egress filtering) |
| **SEC-06** | **Low (Documented Limitation)** | Plain SHA-256 `artifact_hash` detects accidental edits/drift after approval, **not** cryptographic reviewer identity against an attacker with full local state-file write access. | **OPEN — DOCUMENTED** |

## Confirmed Protections

- Zero dependencies in root `package.json` and `packages/core/`; isolated MCP dependencies in `packages/mcp-server/` (`0` vulnerabilities reported at install time).
- No approval, rejection, upload, or publishing tools exposed via MCP (7 strictly scoped tools).
- Strict `realpath` confinement on `.agents/skills/` reads and playbook paths; strict alphanumeric regex on `state_id`.
- Per-workflow exclusive lockfile (`wx`) + unique temp-file atomic `rename()` on state writes.
- API keys passed strictly in HTTP headers (`x-goog-api-key`, `Authorization: Bearer`), never in URL query strings; `redactSecrets()` and `containsSecretPattern()` strip/block secret patterns.
- All retrieved web/YouTube text flagged `untrusted_data: true` and scanned for prompt-injection hints.

## Safe Deployment Recommendations

- Run CreatorOS strictly as a **local, draft-only creator toolkit** with human review before manual upload.
- Keep `.env`, `.agents/mcp_config.json`, `.mcp.json`, and `.codex/config.toml` out of Git (verified gitignored).
- Before any future multi-tenant or hosted deployment, add OS/proxy-level egress filtering (closing SEC-05) and cryptographically signed reviewer approvals (closing SEC-06).

## Responsible Vulnerability Disclosure

Do **not** report vulnerabilities, credentials, or private channel data in public issues. See [`SECURITY.md`](../SECURITY.md) for private reporting guidance.
