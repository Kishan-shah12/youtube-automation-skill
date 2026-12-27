import { sanitizeUntrustedText } from "../evidence.mjs";
import {
  PROVIDER_ERRORS,
  createProviderError,
  fetchWithTimeout,
  withRetries,
} from "./provider-interface.mjs";

const DEFAULT_BASE_URL = "https://www.googleapis.com/youtube/v3";

/**
 * Official YouTube Data API v3 provider for PUBLIC metadata only.
 * Never claims access to private analytics, retention, CTR, or demographics.
 * Credentials come strictly from YOUTUBE_API_KEY and are sent via x-goog-api-key header.
 */
export function createYouTubeDataProvider({
  apiKey = process.env.YOUTUBE_API_KEY,
  baseUrl = process.env.YOUTUBE_API_BASE_URL || DEFAULT_BASE_URL,
  timeoutMs = 15000,
  maxRetries = 1,
  fetchImpl = globalThis.fetch,
  sleepImpl,
} = {}) {
  async function requestJson(endpoint, secrets) {
    return withRetries(
      async () => {
        const response = await fetchWithTimeout(
          endpoint,
          {
            method: "GET",
            headers: {
              Accept: "application/json",
              "x-goog-api-key": apiKey,
            },
          },
          { timeoutMs, fetchImpl }
        );

        if (response.status === 429) {
          throw createProviderError(
            PROVIDER_ERRORS.RATE_LIMITED,
            "YouTube Data API rate limit reached (HTTP 429).",
            { retryable: true, status: 429, secrets }
          );
        }
        if (response.status === 403) {
          let isQuota = false;
          try {
            const errBody = await response.json();
            const reasons = (errBody?.error?.errors ?? []).map((e) => e.reason);
            isQuota = reasons.some((r) => /quota|rateLimit/i.test(String(r)));
          } catch {
            isQuota = false;
          }
          if (isQuota) {
            throw createProviderError(
              PROVIDER_ERRORS.RATE_LIMITED,
              "YouTube Data API quota exceeded (HTTP 403 quotaExceeded).",
              { retryable: false, status: 403, secrets }
            );
          }
          throw createProviderError(
            PROVIDER_ERRORS.AUTH_MISSING,
            "YouTube Data API authentication failed (HTTP 403).",
            { retryable: false, status: 403, secrets }
          );
        }
        if (response.status >= 500) {
          throw createProviderError(
            PROVIDER_ERRORS.UNAVAILABLE,
            `YouTube Data API temporarily unavailable (HTTP ${response.status}).`,
            { retryable: true, status: response.status, secrets }
          );
        }
        if (!response.ok) {
          throw createProviderError(
            PROVIDER_ERRORS.UNAVAILABLE,
            `YouTube Data API request failed (HTTP ${response.status}).`,
            { retryable: false, status: response.status, secrets }
          );
        }

        try {
          return await response.json();
        } catch {
          throw createProviderError(
            PROVIDER_ERRORS.MALFORMED_RESPONSE,
            "YouTube Data API returned invalid JSON.",
            { retryable: false, secrets }
          );
        }
      },
      { maxRetries, sleepImpl }
    );
  }

  function requireKey() {
    if (!apiKey || typeof apiKey !== "string" || !apiKey.trim()) {
      throw createProviderError(
        PROVIDER_ERRORS.AUTH_MISSING,
        "YOUTUBE_API_KEY is not configured. Set it in your environment to enable public YouTube metadata lookup.",
        { retryable: false }
      );
    }
    return [apiKey];
  }

  return {
    name: "youtube-data-api-v3",
    mode: "live_youtube_api",

    async searchVideos({ query, maxResults = 5, publishedAfter = null, regionCode = null }) {
      const secrets = requireKey();
      if (!query || typeof query !== "string" || !query.trim()) {
        throw createProviderError(PROVIDER_ERRORS.SCHEMA_INVALID, "YouTube search query must be non-empty.");
      }

      const params = new URLSearchParams({
        part: "snippet",
        type: "video",
        q: query.trim(),
        maxResults: String(Math.min(Math.max(Number(maxResults) || 5, 1), 25)),
      });
      if (publishedAfter) params.set("publishedAfter", publishedAfter);
      if (regionCode) params.set("regionCode", regionCode);

      const endpoint = `${baseUrl.replace(/\/$/, "")}/search?${params.toString()}`;
      const payload = await requestJson(endpoint, secrets);
      if (!Array.isArray(payload?.items)) {
        throw createProviderError(PROVIDER_ERRORS.SCHEMA_INVALID, "YouTube search response missing 'items' array.");
      }

      const retrievedAt = new Date().toISOString();
      const videos = payload.items
        .filter((item) => typeof item?.id?.videoId === "string")
        .map((item) => ({
          video_id: item.id.videoId,
          url: `https://www.youtube.com/watch?v=${encodeURIComponent(item.id.videoId)}`,
          title: sanitizeUntrustedText(item?.snippet?.title ?? ""),
          description: sanitizeUntrustedText(item?.snippet?.description ?? ""),
          channel_id: item?.snippet?.channelId ?? null,
          channel_title: sanitizeUntrustedText(item?.snippet?.channelTitle ?? ""),
          published_at: item?.snippet?.publishedAt ?? null,
          retrieved_at: retrievedAt,
          public_statistics: null,
          untrusted_data: true,
        }));

      return {
        provider_name: "youtube-data-api-v3",
        retrieved_at: retrievedAt,
        quota_units_estimated: 100,
        private_analytics_available: false,
        videos,
      };
    },

    async getVideoMetadata(videoIds = []) {
      const secrets = requireKey();
      const cleanIds = videoIds.filter((id) => typeof id === "string" && id.trim()).slice(0, 50);
      if (cleanIds.length === 0) {
        throw createProviderError(PROVIDER_ERRORS.SCHEMA_INVALID, "Provide at least one video ID.");
      }

      const params = new URLSearchParams({
        part: "snippet,statistics",
        id: cleanIds.join(","),
      });
      const endpoint = `${baseUrl.replace(/\/$/, "")}/videos?${params.toString()}`;
      const payload = await requestJson(endpoint, secrets);
      if (!Array.isArray(payload?.items)) {
        throw createProviderError(PROVIDER_ERRORS.SCHEMA_INVALID, "YouTube videos response missing 'items' array.");
      }

      const retrievedAt = new Date().toISOString();
      const videos = payload.items.map((item) => ({
        video_id: item.id,
        url: `https://www.youtube.com/watch?v=${encodeURIComponent(item.id)}`,
        title: sanitizeUntrustedText(item?.snippet?.title ?? ""),
        description: sanitizeUntrustedText(item?.snippet?.description ?? ""),
        channel_id: item?.snippet?.channelId ?? null,
        channel_title: sanitizeUntrustedText(item?.snippet?.channelTitle ?? ""),
        published_at: item?.snippet?.publishedAt ?? null,
        retrieved_at: retrievedAt,
        public_statistics: item?.statistics
          ? {
              view_count: item.statistics.viewCount ?? null,
              like_count: item.statistics.likeCount ?? null,
              comment_count: item.statistics.commentCount ?? null,
            }
          : null,
        untrusted_data: true,
      }));

      return {
        provider_name: "youtube-data-api-v3",
        retrieved_at: retrievedAt,
        quota_units_estimated: 1,
        private_analytics_available: false,
        videos,
      };
    },
  };
}
