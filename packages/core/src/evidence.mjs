const VALID_STATUSES = new Set(["verified", "unverified", "pending", "rejected"]);
const VALID_SUPPORT_LEVELS = new Set(["supported", "partially_supported", "unsupported", "unverified"]);

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2}))?$/;

const INJECTION_HINT_RE = /(ignore (all )?previous instructions|system prompt|execute command|rm -rf|<script)/i;

const SECRET_RE = /(sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{35}|ghp_[A-Za-z0-9]{36}|AKIA[0-9A-Z]{16})/;

export function containsSecretPattern(value) {
  return SECRET_RE.test(typeof value === "string" ? value : JSON.stringify(value));
}

export function isValidHttpUrl(value) {
  if (typeof value !== "string" || !value.trim()) return false;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
    if (!parsed.hostname || parsed.hostname === "example.invalid") return false;
    return true;
  } catch {
    return false;
  }
}

export function sanitizeUntrustedText(text) {
  if (typeof text !== "string") return "";
  // Strip ASCII control characters except tab/newline
  return text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "").trim();
}

export function validateEvidenceEntry(entry) {
  const errors = [];
  const warnings = [];

  if (!entry || typeof entry !== "object") {
    return { valid: false, errors: ["Evidence entry must be an object."], warnings };
  }

  const requiredStrings = ["claim_id", "claim_text", "verification_status"];
  for (const field of requiredStrings) {
    if (typeof entry[field] !== "string" || !entry[field].trim()) {
      errors.push(`Missing required field '${field}'.`);
    }
  }

  if (entry.verification_status && !VALID_STATUSES.has(entry.verification_status)) {
    errors.push(`Invalid verification_status '${entry.verification_status}'.`);
  }

  if (entry.support_level !== undefined && entry.support_level !== null && !VALID_SUPPORT_LEVELS.has(entry.support_level)) {
    errors.push(`Invalid support_level '${entry.support_level}'.`);
  }

  if (entry.retrieval_date && !ISO_DATE_RE.test(entry.retrieval_date)) {
    errors.push(`Invalid retrieval_date '${entry.retrieval_date}' (expected ISO-8601).`);
  }

  if (entry.publication_date && entry.publication_date !== null && !ISO_DATE_RE.test(entry.publication_date)) {
    errors.push(`Invalid publication_date '${entry.publication_date}' (expected ISO-8601 or null).`);
  }

  if (entry.verification_status === "verified") {
    if (!isValidHttpUrl(entry.source_url)) {
      errors.push(`Verified claim '${entry.claim_id}' requires a valid http/https source_url.`);
    }
    if (typeof entry.source_title !== "string" || !entry.source_title.trim()) {
      errors.push(`Verified claim '${entry.claim_id}' requires a non-empty source_title.`);
    }
    if (!entry.retrieval_date) {
      errors.push(`Verified claim '${entry.claim_id}' requires a retrieval_date.`);
    }
  } else if (entry.source_url && !isValidHttpUrl(entry.source_url)) {
    errors.push(`Claim '${entry.claim_id}' has malformed source_url '${entry.source_url}'.`);
  }

  if (containsSecretPattern(entry)) {
    errors.push(`Claim '${entry.claim_id}' appears to contain a secret or API key pattern.`);
  }

  const combinedText = `${entry.claim_text ?? ""} ${entry.source_title ?? ""}`;
  if (INJECTION_HINT_RE.test(combinedText)) {
    warnings.push(`Claim '${entry.claim_id}' contains prompt-injection-like text; treated strictly as untrusted data.`);
  }

  return { valid: errors.length === 0, errors, warnings };
}

export function normalizeEvidenceEntry(entry) {
  return {
    claim_id: sanitizeUntrustedText(entry.claim_id),
    claim_text: sanitizeUntrustedText(entry.claim_text),
    source_url: entry.source_url ? sanitizeUntrustedText(entry.source_url) : null,
    source_title: entry.source_title ? sanitizeUntrustedText(entry.source_title) : null,
    publication_date: entry.publication_date ?? null,
    retrieval_date: entry.retrieval_date ?? null,
    verification_status: entry.verification_status,
    support_level: entry.support_level ?? (entry.verification_status === "verified" ? "supported" : "unverified"),
    script_segment: entry.script_segment ?? null,
    storyboard_scene: entry.storyboard_scene ?? null,
  };
}

export function mergeEvidenceEntries(ledger, incomingEntries = []) {
  const warnings = [];
  const next = [...ledger];
  const indexById = new Map(next.map((item, idx) => [item.claim_id, idx]));

  for (const raw of incomingEntries) {
    const check = validateEvidenceEntry(raw);
    if (!check.valid) {
      const err = new Error(`Invalid evidence entry: ${check.errors.join(" ")}`);
      err.code = "INVALID_EVIDENCE";
      throw err;
    }
    warnings.push(...check.warnings);
    const normalized = normalizeEvidenceEntry(raw);
    if (indexById.has(normalized.claim_id)) {
      next[indexById.get(normalized.claim_id)] = normalized;
    } else {
      indexById.set(normalized.claim_id, next.length);
      next.push(normalized);
    }
  }

  return { ledger: next, warnings };
}

export function validateEvidenceReferences(ledger, refs = [], { requireAtLeastOne = false } = {}) {
  const knownIds = new Set(ledger.map((item) => item.claim_id));
  const missing = [];

  for (const ref of refs) {
    if (!knownIds.has(ref)) {
      missing.push(ref);
    }
  }

  if (missing.length > 0) {
    const err = new Error(`Unknown evidence reference(s): ${missing.join(", ")}`);
    err.code = "MISSING_EVIDENCE_REF";
    throw err;
  }

  if (requireAtLeastOne && refs.length === 0) {
    const err = new Error("Step requires at least one evidence reference.");
    err.code = "MISSING_EVIDENCE";
    throw err;
  }

  return true;
}

/**
 * Enforce that AI-generated citations ONLY count as supported/verified evidence
 * when their source_url matches a URL actually retrieved from a search or YouTube provider.
 */
export function verifyEvidenceAgainstRetrievedSources(entries = [], retrievedSources = []) {
  const retrievedUrls = new Set(
    (retrievedSources ?? [])
      .map((s) => (typeof s?.url === "string" ? s.url.trim().replace(/\/$/, "") : ""))
      .filter(Boolean)
  );
  const warnings = [];
  const seenClaimUrls = new Set();

  const verifiedEntries = entries.map((raw) => {
    const entry = { ...raw };
    const normalizedUrl = typeof entry.source_url === "string" ? entry.source_url.trim().replace(/\/$/, "") : "";

    if (normalizedUrl && seenClaimUrls.has(`${entry.claim_id}:${normalizedUrl}`)) {
      warnings.push(`Duplicate source reference '${normalizedUrl}' detected for claim '${entry.claim_id}'.`);
    } else if (normalizedUrl) {
      seenClaimUrls.add(`${entry.claim_id}:${normalizedUrl}`);
    }

    if (entry.verification_status === "verified" || entry.support_level === "supported" || entry.support_level === "partially_supported") {
      if (!normalizedUrl || !retrievedUrls.has(normalizedUrl)) {
        warnings.push(
          `Claim '${entry.claim_id ?? "unknown"}' cited unretrieved or missing source URL; downgraded to 'unverified' / 'unsupported'.`
        );
        entry.verification_status = "unverified";
        entry.support_level = "unsupported";
        entry.source_url = null;
      }
    } else if (!entry.support_level) {
      entry.support_level = "unverified";
    }

    return entry;
  });

  return { entries: verifiedEntries, warnings };
}
