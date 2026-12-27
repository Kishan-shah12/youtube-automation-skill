# AI Provider Setup & Configuration

CreatorOS uses a zero-dependency, provider-independent execution layer in [`packages/core/src/providers/`](../packages/core/src/providers/) bridged to the workflow engine via [`ai-provider-adapter.mjs`](../packages/core/src/adapters/ai-provider-adapter.mjs).

## Provider Status

| Provider | Status | Credentials / Setup |
|---|---|---|
| **Offline Fixture (`fixture`)** | **Implemented & Tested** | None required (default) |
| **Google Gemini (`gemini`)** | **Implemented & unit-tested (mocked HTTP)** — *not live integration-tested* | `GEMINI_API_KEY`, optional `GEMINI_MODEL` |
| **Ollama local (`ollama`)** | **LIVE VERIFIED (local `qwen2.5:3b`)** — see [`evals/runs/2026-12-27-ollama-live-integration.md`](../evals/runs/2026-12-27-ollama-live-integration.md) | Local Ollama daemon, `OLLAMA_BASE_URL`, optional `OLLAMA_MODEL` |
| **OpenAI (`openai`)** | **Planned** | Throws `UNSUPPORTED_PROVIDER` (no silent fallback) |
| **Anthropic (`anthropic`)** | **Planned** | Throws `UNSUPPORTED_PROVIDER` (no silent fallback) |
| **Tavily Search (`tavily`)** | **Mock-tested only** (*not live integration-tested*) | `TAVILY_API_KEY` (free developer tier) |
| **YouTube Data API v3 (`youtube-data-api-v3`)** | **Mock-tested only** (*not live integration-tested*) | `YOUTUBE_API_KEY` (public metadata only; `quota_units_estimated`: `100` search / `1` videos) |

> **Important:** Automated tests use mocked HTTP responses with zero paid API calls. Mocked unit tests are **not** live provider integration tests.

## Environment Variables

See [`.env.example`](../.env.example). Never commit real API keys.

### Google Gemini
```bash
export CREATOROS_PROVIDER=gemini
export GEMINI_API_KEY="your-key-here"
export GEMINI_MODEL="gemini-2.5-flash"   # optional default
```

- Sends the API key strictly in the `x-goog-api-key` HTTP header (never in query strings).
- Uses `responseMimeType: "application/json"`.
- Supports configurable request timeouts and bounded retries on HTTP `429`, `5xx`, and transient network errors.

### Ollama (Local Models)
```bash
export CREATOROS_PROVIDER=ollama
export OLLAMA_BASE_URL="http://127.0.0.1:11434"  # optional default
export OLLAMA_MODEL="llama3.2"                   # optional default
```

- CreatorOS does **not** automatically download or install local models.
- Calls `/api/chat` with `format: "json"` and `stream: false`.

## Separation of Research and Generation

The AI adapter enforces a strict boundary:
- If no `searchProvider` is configured during a research step (`youtube-trend-research`, `youtube-competitor-analysis`), any claim marked `"verified"` by an LLM is **automatically downgraded to `"unverified"`** with `source_url: null`, and `search_provider` is added to `missing_dependencies`.
- Every step artifact records `_execution_meta` (`provider_name`, `model_name`, `provider_mode`, `executed_at`, `live_search_used`).
- CreatorOS **never** silently falls back to fixture output when a real provider fails or lacks credentials.
