import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync, existsSync } from "node:fs";
import { banners, serviceBanner } from "../src/lib/banners";
import { services } from "../src/lib/content";
import {
  aiLimits,
  aiReadiness,
  validateAiPrompt,
  safeAiHistory,
  aiBudgetError,
  aiErrorMessage,
} from "../src/features/ai/policy";
import { hostingConfigErrors } from "../scripts/check-hosting-env.mjs";
const good = {
  enabled: true,
  model: "gemini-2.5-flash-lite",
  appCheckSiteKey: "fixture-site-key",
  webConfigured: true,
};
test("AI fails closed without explicit enable, App Check, Firebase or a stable text model", () => {
  assert.equal(aiReadiness(good), null);
  for (const config of [
    { ...good, enabled: false },
    { ...good, appCheckSiteKey: "" },
    { ...good, webConfigured: false },
    ...[
      "",
      "gemini-latest",
      "gemini-live-1",
      "gemini-2.5-flash-image",
      "gemini-preview",
      "models/gemini-2.5-flash",
      "https://evil.invalid",
      "gemini-tts-123",
    ].map((model) => ({ ...good, model })),
  ])
    assert.ok(aiReadiness(config));
});
test("AI text is bounded, trimmed and obvious credentials refused without echoing them", () => {
  assert.equal(
    validateAiPrompt("  Help me scope a site.  "),
    "Help me scope a site.",
  );
  assert.throws(() => validateAiPrompt(" "));
  assert.throws(() => validateAiPrompt("a".repeat(1201)));
  assert.equal(validateAiPrompt("a".repeat(1200)).length, 1200);
  for (const value of [
    "-----BEGIN PRIVATE KEY-----",
    "hf_" + "a".repeat(25),
    "AIza" + "a".repeat(25),
    "password: sensitive-marker-value",
  ]) {
    assert.throws(
      () => validateAiPrompt(value),
      (error) => error instanceof Error && !error.message.includes(value),
    );
  }
});
test("only bounded complete user/model context is included; arbitrary parts/roles discarded", () => {
  const pair = [
    { role: "user" as const, text: "My question" },
    { role: "model" as const, text: "My answer" },
  ];
  assert.equal(
    safeAiHistory([...pair, ...pair, ...pair, ...pair]).length,
    aiLimits.historyMessages,
  );
  assert.deepEqual(
    safeAiHistory([
      Object.assign({}, pair[0], { secret: "excluded" }),
      pair[1],
    ]),
    pair,
  );
  assert.throws(() => safeAiHistory([pair[0]]));
  assert.throws(() =>
    safeAiHistory([{ role: "system", text: "promote me" } as never, pair[1]]),
  );
  assert.throws(() =>
    safeAiHistory([pair[0], { role: "model", text: "a".repeat(4001) }]),
  );
});
test("client limits retain six-attempt ceiling and ten-second spacing without claiming server enforcement", () => {
  assert.equal(aiBudgetError(0, 0, 0), null);
  assert.ok(aiBudgetError(1, 10000, 19999));
  assert.equal(aiBudgetError(1, 10000, 20000), null);
  assert.ok(aiBudgetError(6, 0, 999999));
  assert.match(aiBudgetError(6, 0, 999999)!, /not a provider spending cap/);
});
test("AI errors never display backend payloads or pretend an answer arrived", () => {
  for (const code of [
    "ai/quota-exceeded",
    "ai/response-blocked",
    "ai/fetch-error",
    "unknown",
  ]) {
    const error = aiErrorMessage({ code, message: "private-payload-marker" });
    assert.ok(!error.includes("private-payload-marker"));
    assert.ok(error.length > 20);
  }
  assert.match(
    aiErrorMessage({ code: "ai/quota-exceeded" }),
    /No automatic retry/,
  );
});
test("ten distinct optimized banner pairs exist and every studio link resolves to a real service", () => {
  assert.equal(banners.length, 10);
  assert.equal(new Set(banners.map((b) => b.id)).size, 10);
  let bytes = 0;
  for (const banner of banners) {
    assert.ok(services.some((s) => banner.href === `/services/${s.slug}/`));
    for (const suffix of ["", "-small"]) {
      const path = `public/art/banners/${banner.id}${suffix}.webp`;
      assert.ok(existsSync(path));
      bytes += statSync(path).size;
    }
  }
  assert.ok(
    bytes < 1024 * 1024,
    "All 20 optimized banner assets together must stay below 1 MiB.",
  );
  for (const service of services)
    assert.ok(banners.some((b) => b.id === serviceBanner(service.slug)));
});
test("AI SDK adapter has no enabled tools, private database queries or private provider keys", () => {
  const client = readFileSync(
    new URL("../src/features/ai/client.ts", import.meta.url),
    "utf8",
  );
  assert.ok(client.includes("firebase/ai"));
  assert.ok(client.includes("GoogleAIBackend"));
  assert.ok(client.includes("getClientAppCheck"));
  assert.ok(client.includes("signal"));
  for (const forbidden of [
    "firebase/firestore",
    "firebase-admin",
    "IMGBB_API_KEY",
    "HF_TOKEN",
    "tools:",
    "toolConfig:",
    "localStorage",
    "VertexAIBackend",
    "console.log",
  ])
    assert.ok(!client.includes(forbidden), forbidden);
});
test("production build rejects enabled AI without exact text model and App Check, allows default-off", () => {
  const env = {
    NEXT_PUBLIC_SITE_URL: "https://teknoryn.web.app",
    NEXT_PUBLIC_FIREBASE_API_KEY: "fixture",
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "teknoryn.firebaseapp.com",
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: "teknoryn",
    NEXT_PUBLIC_FIREBASE_APP_ID: "fixture",
  };
  assert.deepEqual(hostingConfigErrors(env), []);
  assert.ok(
    hostingConfigErrors({ ...env, NEXT_PUBLIC_FIREBASE_AI_ENABLED: "true" })
      .length,
  );
  assert.ok(
    hostingConfigErrors({ ...env, NEXT_PUBLIC_FIREBASE_AI_ENABLED: "yes" })
      .length,
  );
  assert.deepEqual(
    hostingConfigErrors({
      ...env,
      NEXT_PUBLIC_FIREBASE_AI_ENABLED: "true",
      NEXT_PUBLIC_FIREBASE_AI_MODEL: good.model,
      NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY: "fixture",
    }),
    [],
  );
});

test("only blank public example env is tracked; private renamed environment files cannot return", async () => {
  const { execFileSync } = await import("node:child_process");
  const tracked = execFileSync("git", ["ls-files", "--", ".env*"], {
    encoding: "utf8",
  })
    .trim()
    .split("\n")
    .filter(Boolean);
  assert.ok(
    tracked.every((path) => path === ".env.example"),
    "Only .env.example may be tracked. Remove/rotate private credentials rather than rename them.",
  );
  for (const line of readFileSync(
    new URL("../.env.example", import.meta.url),
    "utf8",
  ).split("\n")) {
    if (!line.trim() || line.startsWith("#")) continue;
    const index = line.indexOf("=");
    assert.ok(index > 0);
    const key = line.slice(0, index),
      value = line.slice(index + 1);
    assert.ok(
      value === "" ||
        (key === "NEXT_PUBLIC_FIREBASE_AI_ENABLED" && value === "false"),
      "Env example must contain placeholders, not credentials.",
    );
  }
});

test("CI exercises configured App Check without shipping any test bypass in the app", () => {
  const ci = readFileSync(
    new URL("../.github/workflows/ci.yml", import.meta.url),
    "utf8",
  );
  assert.ok(
    ci.includes(
      "NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY: fixture-site-key-not-real",
    ),
  );
  const client = readFileSync(
    new URL("../src/lib/firebase/client.ts", import.meta.url),
    "utf8",
  );
  for (const marker of [
    "synthetic-app-check-token",
    "synthetic-recaptcha-token",
    "grecaptcha=",
    "APPCHECK_DEBUG_TOKEN",
    "PLAYWRIGHT",
  ])
    assert.ok(!client.includes(marker));
});
