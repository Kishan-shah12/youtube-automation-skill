import {
  PROVIDER_ERRORS,
  createProviderError,
  fetchWithTimeout,
  withRetries,
} from "./provider-interface.mjs";
import { normalizeSearchResults } from "./search-provider-interface.mjs";

const DEFAULT_BASE_URL = "https://api.tavily.com";

/**
 * Tavily Search REST API provider (offers a free developer tier).
 * Credentials come strictly from TAVILY_API_KEY and are sent via Authorization header.
 */
export function createTavilySearchProvider({
  apiKey = process.env.TAVILY_API_KEY,
  baseUrl = process.env.TAVILY_BASE_URL || DEFAULT_BASE_URL,
  timeoutMs = 15000,
  maxRetries = 1,
  fetchImpl = globalThis.fetch,
  sleepImpl,
} = {}) {
  return {
    name: "tavily",
    mode: "live_search",

    async search({ query, maxResults = 5, searchDepth = "basic" }) {
      if (!apiKey || typeof apiKey !== "string" || !apiKey.trim()) {
        throw createProviderError(
          PROVIDER_ERRORS.AUTH_MISSING,
          "TAVILY_API_KEY is not configured. Set it in your environment to enable live web search.",
          { retryable: false }
        );
      }
      if (!query || typeof query !== "string" || !query.trim()) {
        throw createProviderError(
          PROVIDER_ERRORS.SCHEMA_INVALID,
          "Search query must be a non-empty string.",
          { retryable: false }
        );
      }

      const secrets = [apiKey];
      const endpoint = `${baseUrl.replace(/\/$/, "")}/search`;

      return withRetries(
        async () => {
          const response = await fetchWithTimeout(
            endpoint,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`,
              },
              body: JSON.stringify({
                query: query.trim(),
                max_results: Math.min(Math.max(Number(maxResults) || 5, 1), 10),
                search_depth: searchDepth,
                include_answer: false,
              }),
            },
            { timeoutMs, fetchImpl }
          );

          if (response.status === 429) {
            throw createProviderError(
              PROVIDER_ERRORS.RATE_LIMITED,
              "Tavily search rate limit reached (HTTP 429).",
              { retryable: true, status: 429, secrets }
            );
          }
          if (response.status === 401 || response.status === 403) {
            throw createProviderError(
              PROVIDER_ERRORS.AUTH_MISSING,
              `Tavily authentication failed (HTTP ${response.status}).`,
              { retryable: false, status: response.status, secrets }
            );
          }
          if (response.status >= 500) {
            throw createProviderError(
              PROVIDER_ERRORS.UNAVAILABLE,
              `Tavily search temporarily unavailable (HTTP ${response.status}).`,
              { retryable: true, status: response.status, secrets }
            );
          }
          if (!response.ok) {
            throw createProviderError(
              PROVIDER_ERRORS.UNAVAILABLE,
              `Tavily search request failed (HTTP ${response.status}).`,
              { retryable: false, status: response.status, secrets }
            );
          }

          let payload;
          try {
            payload = await response.json();
          } catch {
            throw createProviderError(
              PROVIDER_ERRORS.MALFORMED_RESPONSE,
              "Tavily search returned invalid JSON.",
              { retryable: false, secrets }
            );
          }

          if (!Array.isArray(payload?.results)) {
            throw createProviderError(
              PROVIDER_ERRORS.SCHEMA_INVALID,
              "Tavily search response missing 'results' array.",
              { retryable: false, secrets }
            );
          }

          return normalizeSearchResults(
            payload.results.map((r) => ({
              url: r?.url,
              title: r?.title,
              snippet: r?.content,
              published_at: r?.published_date ?? null,
              publisher: null,
            })),
            { providerName: "tavily" }
          );
        },
        { maxRetries, sleepImpl }
      );
    },
  };
}
