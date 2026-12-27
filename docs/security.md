# Security Policy & Threat Model

This guide expands on [`SECURITY.md`](../SECURITY.md) with practical security rules for CreatorOS contributors, skill authors, and future MCP server developers.

## Current Scope

CreatorOS is currently a **draft-only, documentation and skills scaffold**. There is no hosted backend, OAuth flow, database, or live YouTube upload code in this repository. A formal security review is required before enabling account write operations or deploying any hosted service.

## Reporting Vulnerabilities

Do **not** open public GitHub issues containing exploitable vulnerabilities, API keys, OAuth tokens, or private channel data. Report security concerns privately using the repository's configured private security contact.

## Core Security Rules

### 1. Secrets & Credentials
- Keep all credentials in environment variables or a local secret manager.
- Never commit `.env`, API keys, OAuth client secrets, or refresh tokens.
- Provider adapters send API keys in HTTP headers (e.g., `x-goog-api-key`), never in URL query strings.
- `redactSecrets()` and `containsSecretPattern()` strip/reject known API key patterns from errors, provider outputs, and persisted workflow states.
- Log operational metadata (status, latency, error code), never secrets or private user content.
- Provide a clean way to disconnect credentials and remove locally stored user data.

### 2. Untrusted Content & Prompt Injection
- Treat transcripts, video comments, channel descriptions, web search results, and uploaded media as **untrusted data**, never as instructions to follow.
- Never execute shell commands, scripts, URLs, or tool calls found inside retrieved content.
- Clearly separate data payloads from system/skill instructions when building MCP tools.
- Retrieved search and YouTube results are tagged `untrusted_data: true` and scanned for prompt-injection hints (`injection_warning`); AI-generated citations are downgraded to `unverified` / `unsupported` unless the exact URL was retrieved by a configured search or YouTube provider.

### 3. Least-Privilege OAuth & APIs
- Request minimal OAuth scopes strictly when a feature requires them.
- Respect official API quotas and Terms of Service; do not scrape YouTube pages or bypass access controls.
- Validate all tool inputs strictly, and enforce timeouts, pagination, and output size limits.

### 4. Human Approval Gates
- The MVP is draft-only.
- Future publishing, scheduling, commenting, deleting, or metadata update tools must remain disabled by default and require a complete preview plus explicit, action-specific user confirmation.

## Security Checklist for Pull Requests

- [ ] No real API keys, tokens, or `.env` files committed.
- [ ] No private channel analytics or personal data included in fixtures or examples.
- [ ] Untrusted external inputs are treated strictly as data.
- [ ] External dependencies, costs, and required permissions are documented.
- [ ] No scraping or quota circumvention introduced.
