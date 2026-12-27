import { createFixtureAdapter } from "../adapters/fixture-adapter.mjs";
import { createAiProviderAdapter } from "../adapters/ai-provider-adapter.mjs";
import { createGeminiProvider } from "./gemini-provider.mjs";
import { createOllamaProvider } from "./ollama-provider.mjs";
import { PROVIDER_ERRORS, createProviderError, validateProviderContract } from "./provider-interface.mjs";

/**
 * Resolve a CreatorOS workflow step adapter for the requested provider.
 * IMPORTANT: Never silently falls back to fixture mode when a real provider is requested.
 */
export function createProviderAdapter(
  providerName = process.env.CREATOROS_PROVIDER || "fixture",
  options = {}
) {
  const normalized = String(providerName || "fixture").trim().toLowerCase();

  if (normalized === "fixture") {
    return createFixtureAdapter();
  }

  let provider;
  if (normalized === "gemini") {
    provider = createGeminiProvider(options.gemini ?? {});
  } else if (normalized === "ollama") {
    provider = createOllamaProvider(options.ollama ?? {});
  } else if (normalized === "openai" || normalized === "anthropic") {
    throw createProviderError(
      PROVIDER_ERRORS.UNSUPPORTED_PROVIDER,
      `Provider '${normalized}' is planned and not implemented in this release.`
    );
  } else {
    throw createProviderError(
      PROVIDER_ERRORS.UNSUPPORTED_PROVIDER,
      `Unknown provider '${normalized}'. Supported values: fixture, gemini, ollama.`
    );
  }

  validateProviderContract(provider);
  return createAiProviderAdapter({
    provider,
    skillsRoot: options.skillsRoot,
    searchProvider: options.searchProvider ?? null,
  });
}
