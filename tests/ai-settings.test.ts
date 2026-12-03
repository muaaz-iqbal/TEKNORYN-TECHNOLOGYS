import { test } from "node:test";
import assert from "node:assert/strict";
import {
  aiProviders,
  isAiProvider,
  maskKey,
  validAiSettings,
  validApiKeyShape,
} from "../src/features/ai/runtime";
import {
  AI_MODEL_PATTERN,
  AI_MODEL_FORBIDDEN,
  aiReadiness,
} from "../src/features/ai/policy";

const base = {
  provider: "firebase-ai",
  enabled: false,
  model: "gemini-2.5-flash",
};

test("provider and model validation accept the catalog providers and models", () => {
  for (const provider of aiProviders) assert.ok(isAiProvider(provider));
  assert.ok(!isAiProvider("claude"));
  assert.ok(!isAiProvider(undefined));
  assert.ok(validAiSettings(base));
  // Providers outside the catalog are rejected.
  assert.ok(!validAiSettings({ ...base, provider: "claude" as never }));
  assert.ok(!validAiSettings({ ...base, enabled: "yes" }));
  // Each catalog provider accepts its own model family and rejects others.
  assert.ok(
    validAiSettings({ ...base, provider: "anthropic", model: "claude-opus-4" }),
  );
  assert.ok(validAiSettings({ ...base, provider: "openai", model: "gpt-5" }));
  assert.ok(
    !validAiSettings({
      ...base,
      provider: "anthropic",
      model: "gemini-2.5-flash",
    }),
  );
  assert.ok(
    !validAiSettings({ ...base, provider: "openai", model: "claude-sonnet-4" }),
  );
  // The public firebase-ai provider still only accepts stable Gemini names.
  for (const bad of [
    "",
    "gpt-4o",
    "gemini",
    "gemini-2.5-flash-latest",
    "gemini-image-flash",
  ])
    assert.ok(
      !validAiSettings({ ...base, model: bad }),
      `model ${bad} must be rejected`,
    );
  assert.ok(AI_MODEL_PATTERN.test("gemini-2.5-flash"));
  assert.ok(AI_MODEL_FORBIDDEN.test("gemini-2.5-flash-latest"));
});

test("aiReadiness rejects direct-key public inference and disabled builds", () => {
  const config = {
    enabled: true,
    model: "gemini-2.5-flash",
    appCheckSiteKey: "site-key",
    webConfigured: true,
  };
  assert.equal(aiReadiness(config), null);
  assert.match(aiReadiness({ ...config, enabled: false }) || "", /off/);
});

test("key shape validation and masking never reveal the secret", () => {
  const key = "AIzaSyA0000000000000000000000000000000000";
  assert.ok(validApiKeyShape(key));
  assert.ok(!validApiKeyShape("sk-proj-000000000000000000000000"));
  assert.ok(!validApiKeyShape("AIza"));
  assert.ok(!validApiKeyShape(`${key} console.log("drop table")`));
  assert.equal(maskKey(key), "••••••••••0000");
  assert.ok(!maskKey(key).includes(key.slice(0, 10)));
});
