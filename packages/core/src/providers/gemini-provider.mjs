import {
  PROVIDER_ERRORS,
  createProviderError,
  fetchWithTimeout,
  parseStrictJsonObject,
  withRetries,
} from "./provider-interface.mjs";

const DEFAULT_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";
const DEFAULT_MODEL = "gemini-2.5-flash";

/**
 * Google Gemini REST API provider adapter.
 * Credentials are read from GEMINI_API_KEY and sent via the x-goog-api-key header
 * (never appended to query strings) to avoid leaking secrets in logs or errors.
 */
export function createGeminiProvider({
  apiKey = process.env.GEMINI_API_KEY,
  model = process.env.GEMINI_MODEL || DEFAULT_MODEL,
  baseUrl = process.env.GEMINI_BASE_URL || DEFAULT_BASE_URL,
  timeoutMs = 20000,
  maxRetries = 2,
  fetchImpl = globalThis.fetch,
  sleepImpl,
} = {}) {
  return {
    name: "gemini",
    model,
    mode: "live_provider",

    async generateJson({ systemInstruction, prompt, temperature = 0.2 }) {
      if (!apiKey || typeof apiKey !== "string" || !apiKey.trim()) {
        throw createProviderError(
          PROVIDER_ERRORS.AUTH_MISSING,
          "GEMINI_API_KEY is not configured. Set it in your environment to use the Gemini provider.",
          { retryable: false }
        );
      }

      const secrets = [apiKey];
      const endpoint = `${baseUrl.replace(/\/$/, "")}/models/${encodeURIComponent(model)}:generateContent`;

      const body = {
        contents: [{ role: "user", parts: [{ text: String(prompt ?? "") }] }],
        generationConfig: {
          temperature,
          responseMimeType: "application/json",
        },
      };
      if (systemInstruction) {
        body.systemInstruction = { parts: [{ text: String(systemInstruction) }] };
      }

      return withRetries(
        async () => {
          const response = await fetchWithTimeout(
            endpoint,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": apiKey,
              },
              body: JSON.stringify(body),
            },
            { timeoutMs, fetchImpl }
          );

          if (response.status === 429) {
            throw createProviderError(
              PROVIDER_ERRORS.RATE_LIMITED,
              "Gemini API rate limit reached (HTTP 429).",
              { retryable: true, status: 429, secrets }
            );
          }
          if (response.status >= 500) {
            throw createProviderError(
              PROVIDER_ERRORS.UNAVAILABLE,
              `Gemini API temporarily unavailable (HTTP ${response.status}).`,
              { retryable: true, status: response.status, secrets }
            );
          }
          if (response.status === 401 || response.status === 403) {
            throw createProviderError(
              PROVIDER_ERRORS.AUTH_MISSING,
              `Gemini API authentication failed (HTTP ${response.status}).`,
              { retryable: false, status: response.status, secrets }
            );
          }
          if (!response.ok) {
            throw createProviderError(
              PROVIDER_ERRORS.UNAVAILABLE,
              `Gemini API request failed (HTTP ${response.status}).`,
              { retryable: false, status: response.status, secrets }
            );
          }

          let payload;
          try {
            payload = await response.json();
          } catch {
            throw createProviderError(
              PROVIDER_ERRORS.MALFORMED_RESPONSE,
              "Gemini API returned invalid JSON envelope.",
              { retryable: false, secrets }
            );
          }

          const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
          const data = parseStrictJsonObject(rawText, { providerName: "gemini", secrets });
          return {
            provider_name: "gemini",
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
