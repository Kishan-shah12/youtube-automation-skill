import {
  PROVIDER_ERRORS,
  createProviderError,
  fetchWithTimeout,
  parseStrictJsonObject,
  withRetries,
} from "./provider-interface.mjs";

const DEFAULT_BASE_URL = "http://127.0.0.1:11434";
const DEFAULT_MODEL = "llama3.2";

/**
 * Ollama local model provider adapter.
 * Connects only to the explicitly configured local/remote OLLAMA_BASE_URL.
 * Does not install or pull models automatically.
 */
export function createOllamaProvider({
  baseUrl = process.env.OLLAMA_BASE_URL || DEFAULT_BASE_URL,
  model = process.env.OLLAMA_MODEL || DEFAULT_MODEL,
  timeoutMs = 30000,
  maxRetries = 1,
  fetchImpl = globalThis.fetch,
  sleepImpl,
} = {}) {
  return {
    name: "ollama",
    model,
    mode: "live_provider",

    async generateJson({ systemInstruction, prompt, temperature = 0.2 }) {
      const endpoint = `${baseUrl.replace(/\/$/, "")}/api/chat`;
      const messages = [];
      if (systemInstruction) {
        messages.push({ role: "system", content: String(systemInstruction) });
      }
      messages.push({ role: "user", content: String(prompt ?? "") });

      return withRetries(
        async () => {
          const response = await fetchWithTimeout(
            endpoint,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                model,
                messages,
                format: "json",
                stream: false,
                options: { temperature },
              }),
            },
            { timeoutMs, fetchImpl }
          );

          if (response.status === 429) {
            throw createProviderError(
              PROVIDER_ERRORS.RATE_LIMITED,
              "Ollama service returned HTTP 429 (rate limited).",
              { retryable: true, status: 429 }
            );
          }
          if (response.status === 404) {
            throw createProviderError(
              PROVIDER_ERRORS.UNAVAILABLE,
              `Ollama model '${model}' not found on ${baseUrl}.`,
              { retryable: false, status: 404 }
            );
          }
          if (response.status >= 500) {
            throw createProviderError(
              PROVIDER_ERRORS.UNAVAILABLE,
              `Ollama service temporarily unavailable (HTTP ${response.status}).`,
              { retryable: true, status: response.status }
            );
          }
          if (!response.ok) {
            throw createProviderError(
              PROVIDER_ERRORS.UNAVAILABLE,
              `Ollama request failed (HTTP ${response.status}).`,
              { retryable: false, status: response.status }
            );
          }

          let payload;
          try {
            payload = await response.json();
          } catch {
            throw createProviderError(
              PROVIDER_ERRORS.MALFORMED_RESPONSE,
              "Ollama returned invalid JSON envelope.",
              { retryable: false }
            );
          }

          const rawText = payload?.message?.content;
          const data = parseStrictJsonObject(rawText, { providerName: "ollama" });
          return {
            provider_name: "ollama",
            model_name: model,
            provider_mode: "live_provider",
            executed_at: new Date().toISOString(),
            data,
          };
        },
        { maxRetries, sleepImpl }
      );
    },
  };
}
