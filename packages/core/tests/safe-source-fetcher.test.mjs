import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { PROVIDER_ERRORS } from "../src/providers/provider-interface.mjs";
import { fetchSafeSourceText, validateFetchUrl } from "../src/providers/safe-source-fetcher.mjs";

describe("Safe Source Fetcher (SSRF & content restrictions)", () => {
  test("1. blocks HTTP, localhost, private IPs, and cloud metadata endpoints", () => {
    const blocked = [
      "http://example.com/page",
      "https://localhost/secret",
      "https://127.0.0.1/admin",
      "https://169.254.169.254/latest/meta-data/",
      "https://10.0.0.5/internal",
      "https://192.168.1.1/router",
      "https://172.16.0.1/private",
      "https://[::1]/loopback",
      "https://service.internal/api",
    ];
    for (const url of blocked) {
      assert.throws(() => validateFetchUrl(url), (err) => err.code === PROVIDER_ERRORS.SCHEMA_INVALID, url);
    }
  });

  test("2. revalidates redirects and blocks redirect to internal host", async () => {
    await assert.rejects(
      () =>
        fetchSafeSourceText("https://example.org/start", {
          fetchImpl: async () =>
            new Response("", {
              status: 302,
              headers: { Location: "https://127.0.0.1/secret" },
            }),
        }),
      (err) => err.code === PROVIDER_ERRORS.SCHEMA_INVALID
    );
  });

  test("3. strips scripts/HTML and enforces size + content-type limits", async () => {
    const res = await fetchSafeSourceText("https://example.org/article", {
      fetchImpl: async () =>
        new Response("<html><script>alert(1)</script><body><p>Safe text.</p></body></html>", {
          status: 200,
          headers: { "Content-Type": "text/html; charset=utf-8" },
        }),
    });
    assert.equal(res.untrusted_data, true);
    assert.equal(res.inspection_scope, "fetched_page_text");
    assert.equal(res.text.includes("alert(1)"), false);
    assert.ok(res.text.includes("Safe text."));

    await assert.rejects(
      () =>
        fetchSafeSourceText("https://example.org/huge", {
          maxBytes: 16,
          fetchImpl: async () =>
            new Response("x".repeat(64), {
              status: 200,
              headers: { "Content-Type": "text/plain" },
            }),
        }),
      (err) => err.code === PROVIDER_ERRORS.SCHEMA_INVALID
    );

    await assert.rejects(
      () =>
        fetchSafeSourceText("https://example.org/bin", {
          fetchImpl: async () =>
            new Response("binary", {
              status: 200,
              headers: { "Content-Type": "application/octet-stream" },
            }),
        }),
      (err) => err.code === PROVIDER_ERRORS.SCHEMA_INVALID
    );
  });
});
