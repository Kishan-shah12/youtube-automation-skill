import { isIP } from "node:net";
import { sanitizeUntrustedText } from "../evidence.mjs";
import { PROVIDER_ERRORS, createProviderError } from "./provider-interface.mjs";

const PRIVATE_HOSTNAME_RE = /(^|\.)localhost$|(^|\.)local$|(^|\.)internal$/i;
const OBFUSCATED_IP_RE = /^(?:0x[0-9a-f]+|\d+|0[0-7]+(?:\.0?[0-7]+){1,3})$/i;

export function isBlockedIp(address) {
  const ip = address.toLowerCase();
  const version = isIP(ip);
  if (version === 4) {
    const parts = ip.split(".").map(Number);
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true; // link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    return false;
  }
  if (version === 6) {
    if (ip === "::1" || ip === "::") return true;
    if (ip.startsWith("fc") || ip.startsWith("fd")) return true; // unique local
    if (ip.startsWith("fe80:")) return true; // link-local
    if (ip.startsWith("::ffff:")) {
      return isBlockedIp(ip.slice(7));
    }
    return false;
  }
  return false;
}

export function validateFetchUrl(rawUrl, { httpsOnly = true } = {}) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw createProviderError(PROVIDER_ERRORS.SCHEMA_INVALID, "Invalid source URL.");
  }
  if (httpsOnly && parsed.protocol !== "https:") {
    throw createProviderError(PROVIDER_ERRORS.SCHEMA_INVALID, "Only HTTPS URLs are permitted by safe source fetcher.");
  }
  if (!httpsOnly && parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw createProviderError(PROVIDER_ERRORS.SCHEMA_INVALID, "Unsupported URL protocol.");
  }
  const hostname = parsed.hostname.replace(/^\[|\]$/g, "");
  if (!hostname || PRIVATE_HOSTNAME_RE.test(hostname) || isBlockedIp(hostname) || OBFUSCATED_IP_RE.test(hostname)) {
    throw createProviderError(
      PROVIDER_ERRORS.SCHEMA_INVALID,
      "Access to localhost, private IP ranges, obfuscated numeric hosts, and internal network hosts is blocked."
    );
  }
  return parsed;
}

function stripHtmlToText(html) {
  return sanitizeUntrustedText(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
  );
}

/**
 * Optional, SSRF-hardened source fetcher for inspecting public HTTPS text sources.
 * Does NOT execute scripts, render arbitrary pages, or crawl links.
 */
export async function fetchSafeSourceText(
  url,
  {
    httpsOnly = true,
    timeoutMs = 8000,
    maxBytes = 256 * 1024,
    maxRedirects = 3,
    fetchImpl = globalThis.fetch,
  } = {}
) {
  let currentUrl = validateFetchUrl(url, { httpsOnly }).toString();

  for (let hop = 0; hop <= maxRedirects; hop++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let response;
    try {
      response = await fetchImpl(currentUrl, {
        method: "GET",
        redirect: "manual",
        headers: {
          Accept: "text/plain, text/html;q=0.9",
          "User-Agent": "CreatorOS-SourceFetcher/0.1",
        },
        signal: controller.signal,
      });
    } catch (err) {
      if (err?.name === "AbortError") {
        throw createProviderError(PROVIDER_ERRORS.TIMEOUT, `Source fetch timed out after ${timeoutMs}ms.`);
      }
      throw createProviderError(PROVIDER_ERRORS.NETWORK_ERROR, `Source fetch failed: ${err?.message ?? String(err)}`);
    } finally {
      clearTimeout(timer);
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) {
        throw createProviderError(PROVIDER_ERRORS.MALFORMED_RESPONSE, "Redirect response missing Location header.");
      }
      if (hop === maxRedirects) {
        throw createProviderError(PROVIDER_ERRORS.UNAVAILABLE, `Exceeded max redirects (${maxRedirects}).`);
      }
      const nextUrl = new URL(location, currentUrl).toString();
      currentUrl = validateFetchUrl(nextUrl, { httpsOnly }).toString();
      continue;
    }

    if (!response.ok) {
      throw createProviderError(
        PROVIDER_ERRORS.UNAVAILABLE,
        `Source fetch returned HTTP ${response.status}.`,
        { status: response.status }
      );
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (!/^(text\/(plain|html|markdown)|application\/xhtml\+xml)/i.test(contentType)) {
      throw createProviderError(
        PROVIDER_ERRORS.SCHEMA_INVALID,
        `Unsupported source content-type '${contentType}'. Only text/html/plain/markdown allowed.`
      );
    }

    const declaredLength = Number(response.headers.get("content-length") || 0);
    if (declaredLength > maxBytes) {
      throw createProviderError(
        PROVIDER_ERRORS.SCHEMA_INVALID,
        `Source response exceeds max allowed size (${maxBytes} bytes).`
      );
    }

    const rawBytes = await response.arrayBuffer();
    if (rawBytes.byteLength > maxBytes) {
      throw createProviderError(
        PROVIDER_ERRORS.SCHEMA_INVALID,
        `Source response exceeds max allowed size (${maxBytes} bytes).`
      );
    }

    const rawText = new TextDecoder("utf-8").decode(rawBytes);
    const extracted = /html/i.test(contentType) ? stripHtmlToText(rawText) : sanitizeUntrustedText(rawText);

    return {
      url: currentUrl,
      content_type: contentType,
      bytes_read: rawBytes.byteLength,
      retrieved_at: new Date().toISOString(),
      inspection_scope: "fetched_page_text",
      untrusted_data: true,
      text: extracted.slice(0, 8000),
    };
  }
}
