import { containsSecretPattern } from "../evidence.mjs";

export const PROVIDER_ERRORS = {
  AUTH_MISSING: "PROVIDER_AUTH_MISSING",
  RATE_LIMITED: "PROVIDER_RATE_LIMITED",
  TIMEOUT: "PROVIDER_TIMEOUT",
  UNAVAILABLE: "PROVIDER_UNAVAILABLE",
  MALFORMED_RESPONSE: "PROVIDER_MALFORMED_RESPONSE",
  NETWORK_ERROR: "PROVIDER_NETWORK_ERROR",
  SCHEMA_INVALID: "PROVIDER_SCHEMA_INVALID",
  UNSUPPORTED_PROVIDER: "UNSUPPORTED_PROVIDER",
};

const SECRET_GLOBAL_RE = /(sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{35}|ghp_[A-Za-z0-9]{36}|AKIA[0-9A-Z]{16})/g;

export function redactSecrets(input, extraSecrets = []) {
  let text = typeof input === "string" ? input : JSON.stringify(input ?? "");
  text = text.replace(SECRET_GLOBAL_RE, "[REDACTED]");
  for (const secret of extraSecrets) {
    if (typeof secret === "string" && secret.length >= 6) {
      text = text.split(secret).join("[REDACTED]");
    }
  }
  return text;
}

export function createProviderError(code, message, { retryable = false, status = null, secrets = [] } = {}) {
  const err = new Error(redactSecrets(message, secrets));
  err.code = code;
  err.retryable = retryable;
  if (status !== null) err.status = status;
  return err;
}

export function validateProviderContract(provider) {
  if (!provider || typeof provider !== "object") {
    throw createProviderError(PROVIDER_ERRORS.UNSUPPORTED_PROVIDER, "Provider must be an object.");
  }
  if (typeof provider.name !== "string" || !provider.name.trim()) {
    throw createProviderError(PROVIDER_ERRORS.UNSUPPORTED_PROVIDER, "Provider missing non-empty 'name'.");
  }
  if (typeof provider.model !== "string" || !provider.model.trim()) {
    throw createProviderError(PROVIDER_ERRORS.UNSUPPORTED_PROVIDER, "Provider missing non-empty 'model'.");
  }
  if (provider.mode !== "live_provider" && provider.mode !== "fixture") {
    throw createProviderError(
      PROVIDER_ERRORS.UNSUPPORTED_PROVIDER,
      `Invalid provider mode '${provider.mode}'. Expected 'live_provider' or 'fixture'.`
    );
  }
  if (typeof provider.generateJson !== "function") {
    throw createProviderError(PROVIDER_ERRORS.UNSUPPORTED_PROVIDER, "Provider must implement generateJson(request).");
  }
  return provider;
}

export async function fetchWithTimeout(url, options, { timeoutMs = 15000, fetchImpl = globalThis.fetch } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (err?.name === "AbortError") {
      throw createProviderError(
        PROVIDER_ERRORS.TIMEOUT,
        `Provider request timed out after ${timeoutMs}ms.`,
        { retryable: true }
      );
    }
    throw createProviderError(
      PROVIDER_ERRORS.NETWORK_ERROR,
      `Provider network error: ${err?.message ?? String(err)}`,
      { retryable: true }
    );
  } finally {
    clearTimeout(timer);
  }
}

export async function withRetries(fn, { maxRetries = 2, baseDelayMs = 25, sleepImpl } = {}) {
  const sleep = sleepImpl ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
  let lastError;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn(attempt);
    } catch (err) {
      lastError = err;
      const canRetry = Boolean(err?.retryable) && attempt < maxRetries;
      if (!canRetry) throw err;
      await sleep(baseDelayMs * Math.pow(2, attempt));
    }
  }
  throw lastError;
}

export function parseStrictJsonObject(rawText, { providerName = "provider", secrets = [] } = {}) {
  if (typeof rawText !== "string" || !rawText.trim()) {
    throw createProviderError(
      PROVIDER_ERRORS.MALFORMED_RESPONSE,
      `${providerName} returned an empty response.`,
      { retryable: false, secrets }
    );
  }
  let cleaned = rawText.trim();
  // Strip optional markdown JSON fences if a local model wraps output
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  }
  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw createProviderError(
      PROVIDER_ERRORS.MALFORMED_RESPONSE,
      `${providerName} returned malformed JSON.`,
      { retryable: false, secrets }
    );
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw createProviderError(
      PROVIDER_ERRORS.SCHEMA_INVALID,
      `${providerName} JSON output must be an object.`,
      { retryable: false, secrets }
    );
  }
  if (containsSecretPattern(parsed)) {
    throw createProviderError(
      PROVIDER_ERRORS.SCHEMA_INVALID,
      `${providerName} output contained a potential secret pattern and was rejected.`,
      { retryable: false, secrets }
    );
  }
  return parsed;
}
