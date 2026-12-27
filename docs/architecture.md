# CreatorOS Architecture

CreatorOS is designed as a provider-independent, cross-agent toolkit for YouTube creator workflows. Its guiding rule is **one canonical skill source, many agent hosts**.

![CreatorOS System Architecture](../assets/creatoros-architecture.svg)

## Six-Layer Design

| Layer | Responsibility | Current Status |
|---|---|---|
| **1. AI Agents** | Host environments (OpenAI Codex, Google Antigravity, Claude Code) that load skills and invoke tools. | Target hosts documented |
| **2. Agent Skills** | Reusable Markdown workflows (`SKILL.md`) with YAML frontmatter, inputs, steps, output contracts, and global safety rules. | **Implemented** (5 skills in `.agents/skills/`) |
| **3. Creator Playbooks** | Chained multi-skill recipes with explicit human approval gates (e.g., Topic → Short, Evidence Video, Channel Review). | Documented as example workflows; no automated engine |
| **4. Core Engine** | Shared JSON/TypeScript schemas, evidence ledger validation, claim tracing, and provider interfaces (`packages/core/`). | Planned |
| **5. MCP Tools** | Narrowly scoped, read-only tools exposed via the Model Context Protocol (`packages/mcp-server/`). | Proposed contract only |
| **6. Providers** | Pluggable backends for AI generation (`fixture`, `gemini`, `ollama` implemented with mocked unit tests; `openai`, `anthropic` planned) and future search/YouTube/media APIs. | Partially implemented (see [providers.md](providers.md)) |

A **skill is not an MCP server**. A skill teaches an agent *how* to execute a creator workflow responsibly; an MCP tool gives the agent *controlled, validated access* to external data or utilities.

## Canonical Skills Source

`.agents/skills/` is the single source of truth.

- **OpenAI Codex** and **Google Antigravity** both document `.agents/skills/` as a repository skill directory.
- **Claude Code** documents `.claude/skills/` for project skills. Use a symlink (preferred on macOS/Linux) or a tracked copy with checksum rather than manually maintaining a second copy.

Never hand-edit generated copies inside `.claude/skills/`.

## Planned MCP Server Boundaries

When implemented, the MCP server should use the official TypeScript MCP SDK and prefer **stdio** transport for local desktop/CLI usage in the MVP. Streamable HTTP should only be added once a concrete hosted use case, authentication flow, and deployment threat model exist.

Required invariants:
- Expose explicit tools with strict JSON schemas.
- Validate every input argument and bound output sizes.
- Return structured data with source provenance and `retrieved_at` timestamps.
- Enforce timeouts, pagination, and provider rate limits.
- Treat retrieved content (transcripts, comments, web pages) as untrusted data, never executable instructions.
- Never publish, edit, comment, or delete channel resources without action-specific human confirmation.
- Report typed errors without leaking credentials or secrets.

See [mcp-tools.md](mcp-tools.md) for the proposed MVP tool contracts.

## Planned Provider Interfaces

Skills must remain vendor-neutral. When `packages/core/` is built, providers will sit behind explicit interfaces:

```text
SearchProvider.search(query, options)
TranscriptProvider.getTranscript(videoRef, options)
VideoMetadataProvider.getVideoMetadata(videoRefs)
AssetProvider.generateImage(prompt, options)
SpeechProvider.synthesize(text, options)
RenderProvider.render(project, options)
```

## Intended Data Flow

```text
User request
  → Skill selection (.agents/skills/)
  → Gather inputs (ask only when blocking)
  → Provider / MCP tools (when configured)
  → Normalized evidence & provenance
  → Analysis & structured draft
  → Human review gate
  → Optional approved external action (future)
```

## Evidence Contract

Research outputs should capture provenance transparently:

- `claim`
- `source_url`
- `source_title`
- `publisher`
- `published_at` (if known; otherwise explicitly marked undated)
- `retrieved_at`
- `evidence_excerpt` (short, within source terms)
- `confidence` (`low` / `medium` / `high` with rationale)
- `limitations`

Never fabricate source URLs, dates, view counts, search volume, trend scores, transcript text, or private competitor metrics.

## Human Approval Model

The MVP is strictly **draft-only**. Any future YouTube write operation must present:
- Exact title and description
- Visibility setting
- Video/media asset reference
- Destination channel

Approval must be explicit and scoped to that single action—never inferred from earlier conversation.

## Platform & API Compliance

Use official APIs where applicable (e.g., YouTube Data API). Do not scrape YouTube pages, bypass API quotas, or automate views, likes, comments, subscriptions, or uploads. Request minimal OAuth scopes and keep credentials out of version control. See [security.md](security.md) for the full policy.
