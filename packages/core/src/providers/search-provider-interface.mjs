import { isValidHttpUrl, sanitizeUntrustedText } from "../evidence.mjs";
import { PROVIDER_ERRORS, createProviderError } from "./provider-interface.mjs";

const INJECTION_RE = /(ignore (all )?previous instructions|system prompt|execute command|rm -rf|<script|developer mode)/i;

export function validateSearchProviderContract(provider) {
  if (!provider || typeof provider !== "object") {
    throw createProviderError(PROVIDER_ERRORS.UNSUPPORTED_PROVIDER, "Search provider must be an object.");
  }
  if (typeof provider.name !== "string" || !provider.name.trim()) {
    throw createProviderError(PROVIDER_ERRORS.UNSUPPORTED_PROVIDER, "Search provider missing 'name'.");
  }
  if (typeof provider.search !== "function") {
    throw createProviderError(PROVIDER_ERRORS.UNSUPPORTED_PROVIDER, "Search provider must implement search(options).");
  }
  return provider;
}

export function normalizeSearchResults(rawResults, { providerName, retrievedAt = new Date().toISOString() }) {
  const seenUrls = new Set();
  const sources = [];
  const warnings = [];
  let duplicateCount = 0;
  let invalidUrlCount = 0;

  for (const item of rawResults ?? []) {
    const url = typeof item?.url === "string" ? sanitizeUntrustedText(item.url) : "";
    if (!isValidHttpUrl(url)) {
      invalidUrlCount++;
      warnings.push(`Dropped search result with invalid URL from '${providerName}'.`);
      continue;
    }
    const normalizedUrl = url.replace(/\/$/, "");
    if (seenUrls.has(normalizedUrl)) {
      duplicateCount++;
      continue;
    }
    seenUrls.add(normalizedUrl);

    const title = sanitizeUntrustedText(item?.title ?? "");
    const snippet = sanitizeUntrustedText(item?.snippet ?? item?.content ?? "");
    const injectionDetected = INJECTION_RE.test(`${title} ${snippet}`);
    if (injectionDetected) {
      warnings.push(`Prompt-injection-like text detected in retrieved source '${normalizedUrl}'; treated strictly as untrusted data.`);
    }

    const publishedAt =
      typeof item?.published_at === "string" && item.published_at.trim()
        ? sanitizeUntrustedText(item.published_at)
        : null;

    sources.push({
      source_id: `SRC-${String(sources.length + 1).padStart(3, "0")}`,
      url,
      title,
      snippet: snippet.slice(0, 1000),
      publisher: item?.publisher ? sanitizeUntrustedText(item.publisher) : null,
      published_at: publishedAt,
      retrieved_at: retrievedAt,
      provider_name: providerName,
      untrusted_data: true,
      injection_warning: injectionDetected,
    });
  }

  return {
    provider_name: providerName,
    retrieved_at: retrievedAt,
    sources,
    duplicate_count: duplicateCount,
    invalid_url_count: invalidUrlCount,
    warnings,
  };
}
