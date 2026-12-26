# MCP Tool Contract — MVP

CreatorOS plans to expose narrowly scoped tools through the **Model Context Protocol (MCP)** using the official TypeScript MCP SDK.

> **Important:** The tools listed below are **proposed design contracts**, not implemented servers in the current scaffold.

## Design Principles

- **Small, single-purpose tools** with explicit JSON schemas.
- **Read-only first** for the MVP; no hidden write actions.
- **Local stdio transport** first for desktop/CLI agent hosts.
- **Explicit provenance** (`source`, `retrieved_at`, sample size, limitations).
- **Strict validation** of inputs, timeouts, pagination, and bounded output sizes.
- **Typed errors** that never leak API keys, tokens, or private user content.
- **Untrusted data handling:** tool outputs must never be treated as executable instructions.

## Proposed Read-Only Tools

| Tool Name | Purpose | Inputs | Output | Status |
|---|---|---|---|---|
| `creatoros.search_web` | Search via a configured, permitted provider | `query`, `region?`, `recency_days?` | Normalized source records | Planned |
| `creatoros.get_video_metadata` | Fetch public video metadata via official API/provider | `video_ids[]` | Normalized video metadata | Planned |
| `creatoros.get_channel_metadata` | Fetch public channel metadata | `channel_id` | Public channel summary | Planned |
| `creatoros.get_transcript` | Retrieve transcript only from a permitted source | `video_id`, `language?` | Segments + provenance | Planned |
| `creatoros.analyze_comments` | Analyze user-provided or permitted comment batches | `comments[]` | Themes + sample metadata | Planned |
| `creatoros.validate_script` | Check script structure, estimated duration, and claim refs | `script` | Validation report | Planned |
| `creatoros.generate_captions` | Format supplied narration segments into draft captions | `segments[]` | SRT/VTT draft text | Planned |
| `creatoros.check_asset_rights` | Validate supplied asset manifest license/ownership fields | `assets[]` | Missing-rights report | Planned |

## Future Write Tools (Post-MVP, Disabled by Default)

Potential upload, scheduling, comment, or metadata update tools are **out of scope for the MVP**. They may only be added after:
- Least-privilege OAuth design and review
- Privacy, platform-policy, and security reviews
- Action-specific preview and explicit human confirmation in the calling workflow

## Common Response Envelope

All tools should return a consistent JSON structure:

```json
{
  "status": "ok",
  "data": {},
  "sources": [],
  "warnings": [],
  "retrieved_at": "2026-01-01T00:00:00Z"
}
```

## Standard Error Codes

| Code | Meaning |
|---|---|
| `INVALID_ARGUMENT` | Input failed schema validation |
| `AUTH_REQUIRED` | Provider credentials or OAuth session missing |
| `RATE_LIMITED` | Upstream provider quota or rate limit reached |
| `PROVIDER_UNAVAILABLE` | Upstream API timed out or returned a service error |
| `POLICY_BLOCKED` | Request refused due to platform policy or rights constraints |

Errors must contain actionable messages without leaking secrets or stack internals.

## Related Documentation

- [architecture.md](architecture.md) — where MCP fits in the six-layer design.
- [security.md](security.md) — untrusted input, secret storage, and write-action safeguards.
