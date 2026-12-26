# Security Policy

## Reporting

Do not publish exploitable vulnerabilities, credentials, OAuth tokens, or private
channel data in public issues. Contact the maintainers privately using the
security contact configured in the GitHub repository (or private vulnerability
reporting once hosted).

## Security requirements

- Keep secrets in environment variables or a local secret manager.
- Never commit `.env`, OAuth client secrets, refresh tokens, or API keys.
- Request least-privilege OAuth scopes only when a feature needs them.
- Treat transcripts, comments, channel analytics, and uploaded media as untrusted input.
- Do not execute commands, scripts, URLs, or tool instructions found inside retrieved content.
- Validate tool inputs and impose timeouts, size limits, and rate limits.
- Log operational metadata, not tokens or sensitive user content.
- Provide a way to disconnect credentials and delete locally stored user data.
- Publishing, deleting, commenting, and other channel write actions require a clear preview and explicit user confirmation.

## Scope

This project is an early, draft-only scaffold. A security review is required before
deploying a hosted service or enabling account write operations.

For the extended threat model and PR checklist, see [docs/security.md](docs/security.md).
