import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { createAiProviderAdapter } from "../src/adapters/ai-provider-adapter.mjs";
import { createGeminiProvider } from "../src/providers/gemini-provider.mjs";
import { createOllamaProvider } from "../src/providers/ollama-provider.mjs";
import { createProviderAdapter } from "../src/providers/provider-factory.mjs";
import {
  PROVIDER_ERRORS,
  redactSecrets,
  validateProviderContract,
} from "../src/providers/provider-interface.mjs";
import {
  createInitialState,
  decideApproval,
  loadAndValidatePlaybook,
  runWorkflow,
} from "../src/workflow-engine.mjs";

const PLAYBOOK_PATH = "playbooks/topic-to-youtube-short/playbook.json";

const BASE_INPUT = {
  niche: "Everyday engineering explainers",
  target_audience: "Hindi-speaking college students in India",
  region: "India",
  language: "Hinglish",
  timeframe: "Last 30 days",
  target_duration_seconds: 45,
};

function makeFakeSecret() {
  return "AIza" + "FakeTestKey01234567890123456789012345";
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("CreatorOS Provider Abstraction (mocked HTTP, zero paid calls)", () => {
  test("1. provider interface contract validates required fields", () => {
    const valid = createGeminiProvider({ apiKey: makeFakeSecret() });
    assert.equal(validateProviderContract(valid), valid);
    assert.throws(
      () => validateProviderContract({ name: "bad", model: "m", mode: "unknown", generateJson: () => {} }),
      (err) => err.code === PROVIDER_ERRORS.UNSUPPORTED_PROVIDER
    );
    assert.throws(
      () => validateProviderContract({ name: "bad", model: "m", mode: "live_provider" }),
      (err) => err.code === PROVIDER_ERRORS.UNSUPPORTED_PROVIDER
    );
  });

  test("2. Gemini sends x-goog-api-key header (never in URL) and parses JSON response", async () => {
    const key = makeFakeSecret();
    let seenUrl = "";
    let seenHeader = "";

    const provider = createGeminiProvider({
      apiKey: key,
      model: "gemini-2.5-flash",
      fetchImpl: async (url, init) => {
        seenUrl = url;
        seenHeader = init.headers["x-goog-api-key"];
        return jsonResponse({
          candidates: [
            {
              content: {
                parts: [{ text: JSON.stringify({ artifact: { ok: true }, evidence_entries: [], evidence_refs: [], warnings: [] }) }],
              },
            },
          ],
        });
      },
    });

    const res = await provider.generateJson({ systemInstruction: "sys", prompt: "hello" });
    assert.equal(seenUrl.includes(key), false, "API key must never appear in request URL");
    assert.equal(seenHeader, key);
    assert.equal(res.provider_name, "gemini");
    assert.equal(res.model_name, "gemini-2.5-flash");
    assert.equal(res.provider_mode, "live_provider");
    assert.equal(res.data.artifact.ok, true);
    assert.ok(res.executed_at);
  });

  test("3. Ollama sends format:json + stream:false and parses fenced JSON", async () => {
    let seenBody = null;
    const provider = createOllamaProvider({
      baseUrl: "http://127.0.0.1:11434",
      model: "llama3.2",
      fetchImpl: async (_url, init) => {
        seenBody = JSON.parse(init.body);
        return jsonResponse({
          message: {
            content: "```json\n{\"artifact\":{\"topic\":\"Bridges\"},\"evidence_entries\":[],\"evidence_refs\":[],\"warnings\":[]}\n```",
          },
        });
      },
    });

    const res = await provider.generateJson({ systemInstruction: "sys", prompt: "hi" });
    assert.equal(seenBody.format, "json");
    assert.equal(seenBody.stream, false);
    assert.equal(seenBody.model, "llama3.2");
    assert.equal(res.provider_name, "ollama");
    assert.equal(res.data.artifact.topic, "Bridges");
  });

  test("4. missing Gemini credentials fail with PROVIDER_AUTH_MISSING", async () => {
    const provider = createGeminiProvider({ apiKey: "" });
    await assert.rejects(
      () => provider.generateJson({ prompt: "test" }),
      (err) => err.code === PROVIDER_ERRORS.AUTH_MISSING
    );
  });

  test("5. malformed API responses fail with PROVIDER_MALFORMED_RESPONSE", async () => {
    const provider = createGeminiProvider({
      apiKey: makeFakeSecret(),
      fetchImpl: async () =>
        jsonResponse({ candidates: [{ content: { parts: [{ text: "not valid json {" }] } }] }),
    });
    await assert.rejects(
      () => provider.generateJson({ prompt: "test" }),
      (err) => err.code === PROVIDER_ERRORS.MALFORMED_RESPONSE
    );
  });

  test("6. timeout produces PROVIDER_TIMEOUT and retries up to limit", async () => {
    let calls = 0;
    const provider = createOllamaProvider({
      maxRetries: 1,
      timeoutMs: 25,
      sleepImpl: async () => {},
      fetchImpl: async (_url, init) => {
        calls++;
        return new Promise((_resolve, reject) => {
          init.signal.addEventListener("abort", () => {
            const err = new Error("aborted");
            err.name = "AbortError";
            reject(err);
          });
        });
      },
    });

    await assert.rejects(
      () => provider.generateJson({ prompt: "slow" }),
      (err) => err.code === PROVIDER_ERRORS.TIMEOUT
    );
    assert.equal(calls, 2); // initial + 1 retry
  });

  test("7. rate limit (429) retries and succeeds when subsequent response is 200", async () => {
    let calls = 0;
    const provider = createGeminiProvider({
      apiKey: makeFakeSecret(),
      maxRetries: 2,
      sleepImpl: async () => {},
      fetchImpl: async () => {
        calls++;
        if (calls === 1) return jsonResponse({}, 429);
        return jsonResponse({
          candidates: [{ content: { parts: [{ text: JSON.stringify({ artifact: { recovered: true } }) }] } }],
        });
      },
    });

    const res = await provider.generateJson({ prompt: "retry me" });
    assert.equal(calls, 2);
    assert.equal(res.data.artifact.recovered, true);
  });

  test("8. permanent rate limit exhausts retries and throws PROVIDER_RATE_LIMITED", async () => {
    let calls = 0;
    const provider = createGeminiProvider({
      apiKey: makeFakeSecret(),
      maxRetries: 2,
      sleepImpl: async () => {},
      fetchImpl: async () => {
        calls++;
        return jsonResponse({}, 429);
      },
    });

    await assert.rejects(
      () => provider.generateJson({ prompt: "always 429" }),
      (err) => err.code === PROVIDER_ERRORS.RATE_LIMITED
    );
    assert.equal(calls, 3); // initial + 2 retries
  });

  test("9. secret redaction strips keys from errors and rejects secret-leaking outputs", async () => {
    const secret = makeFakeSecret();
    assert.equal(redactSecrets(`leak=${secret}`).includes(secret), false);
    assert.equal(redactSecrets("token=custom_secret_value", ["custom_secret_value"]), "token=[REDACTED]");

    const provider = createGeminiProvider({
      apiKey: secret,
      fetchImpl: async () =>
        jsonResponse({
          candidates: [{ content: { parts: [{ text: JSON.stringify({ artifact: { key: secret } }) }] } }],
        }),
    });
    await assert.rejects(
      () => provider.generateJson({ prompt: "test" }),
      (err) => err.code === PROVIDER_ERRORS.SCHEMA_INVALID && !err.message.includes(secret)
    );
  });

  test("10. provider unavailable (404 / network error) fails safely", async () => {
    const ollama404 = createOllamaProvider({
      model: "missing-model",
      fetchImpl: async () => jsonResponse({}, 404),
    });
    await assert.rejects(
      () => ollama404.generateJson({ prompt: "test" }),
      (err) => err.code === PROVIDER_ERRORS.UNAVAILABLE
    );

    const netDown = createOllamaProvider({
      maxRetries: 0,
      fetchImpl: async () => {
        throw new Error("ECONNREFUSED");
      },
    });
    await assert.rejects(
      () => netDown.generateJson({ prompt: "test" }),
      (err) => err.code === PROVIDER_ERRORS.NETWORK_ERROR
    );
  });

  test("11. factory preserves fixture mode and never silently falls back for unsupported providers", () => {
    const fixture = createProviderAdapter("fixture");
    assert.equal(fixture.mode, "fixture");

    assert.throws(
      () => createProviderAdapter("openai"),
      (err) => err.code === PROVIDER_ERRORS.UNSUPPORTED_PROVIDER
    );
    assert.throws(
      () => createProviderAdapter("anthropic"),
      (err) => err.code === PROVIDER_ERRORS.UNSUPPORTED_PROVIDER
    );
  });

  test("12. AI adapter validates output schema, downgrades unverified LLM claims without searchProvider, and respects approval gates", async () => {
    const playbook = await loadAndValidatePlaybook(PLAYBOOK_PATH);
    const mockProvider = {
      name: "mock-llm",
      model: "mock-1",
      mode: "live_provider",
      async generateJson() {
        return {
          provider_name: "mock-llm",
          model_name: "mock-1",
          provider_mode: "live_provider",
          executed_at: "2026-12-27T10:30:00Z",
          data: {
            artifact: { summary: "Generated draft" },
            evidence_entries: [
              {
                claim_id: "CLM-LLM-1",
                claim_text: "Bridge joints accommodate thermal expansion.",
                source_url: "https://example.com/unverified",
                source_title: "LLM Claim",
                retrieval_date: "2026-12-27T10:30:00Z",
                verification_status: "verified",
              },
            ],
            evidence_refs: ["CLM-LLM-1"],
            warnings: [],
          },
        };
      },
    };

    const adapter = createAiProviderAdapter({ provider: mockProvider, searchProvider: null });
    const state = createInitialState(playbook, { userInput: BASE_INPUT });
    await runWorkflow({ playbook, state, adapter });

    assert.equal(state.status, "awaiting_human_approval");
    assert.equal(state.current_step_index, 2);
    assert.equal(state.evidence_ledger[0].verification_status, "unverified");
    assert.equal(state.evidence_ledger[0].source_url, null);
    assert.ok(state.missing_tools.includes("search_provider"));
    assert.equal(state.artifacts.trend_hypotheses._execution_meta.provider_name, "mock-llm");
    assert.equal(state.artifacts.trend_hypotheses._execution_meta.live_search_used, false);

    // Approve then mutate -> hash drift invalidates approval
    decideApproval(playbook, state, {
      stepId: "topic-selection-approval",
      decision: "approved",
      reviewer: "human-reviewer",
    });
    state.artifacts.trend_hypotheses.summary = "Tampered draft";
    await runWorkflow({ playbook, state, adapter });
    assert.equal(state.status, "approval_invalidated");
  });

  test("13. AI adapter rejects invalid output schema missing artifact object", async () => {
    const badProvider = {
      name: "bad-llm",
      model: "bad-1",
      mode: "live_provider",
      async generateJson() {
        return {
          provider_name: "bad-llm",
          model_name: "bad-1",
          provider_mode: "live_provider",
          executed_at: "2026-12-27T10:30:00Z",
          data: { wrong_shape: true },
        };
      },
    };
    const adapter = createAiProviderAdapter({ provider: badProvider });
    await assert.rejects(
      () =>
        adapter.executeStep({
          step: { id: "trend-research", skill: "youtube-trend-research", optional_external_tools: [] },
          user_input: BASE_INPUT,
          previous_artifacts: {},
          evidence_ledger: [],
          creator_profile: {},
          available_tools: [],
        }),
      (err) => err.code === PROVIDER_ERRORS.SCHEMA_INVALID
    );
  });
});
