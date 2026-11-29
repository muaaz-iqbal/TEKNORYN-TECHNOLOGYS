import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  hostingConfigErrors,
  serviceAccountErrors,
  publicConfigKeys,
  publicConfigPresence,
} from "../scripts/check-hosting-env.mjs";
import { prepareHostingConfig } from "../scripts/prepare-hosting-config.mjs";
const config = {
  NEXT_PUBLIC_SITE_URL: "https://teknoryn.web.app",
  NEXT_PUBLIC_FIREBASE_API_KEY: "fixture",
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "teknoryn.firebaseapp.com",
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: "teknoryn",
  NEXT_PUBLIC_FIREBASE_APP_ID: "fixture",
  GITHUB_ACTIONS: "true",
  GITHUB_REF: "refs/heads/main",
};
test("Hosting deployment requires complete public config and main, not WIF variables", () => {
  assert.deepEqual(hostingConfigErrors(config), []);
  for (const key of Object.keys(config).filter(
    (key) => !key.startsWith("GITHUB_"),
  ))
    assert.ok(hostingConfigErrors({ ...config, [key]: "" }).length, key);
  assert.ok(
    hostingConfigErrors({ ...config, GITHUB_REF: "refs/heads/not-main" })
      .length,
  );
});
test("Hosting rejects unsafe origin, malformed Auth host and wrong Firebase project", () => {
  for (const origin of [
    "http://teknoryn.web.app",
    "https://teknoryn.web.app/",
    "https://teknoryn.web.app/path",
    "https://example.com",
    "https://localhost",
    "https://3100-sandbox.e2b.app",
    "https://user:pass@teknoryn.web.app",
    "https://127.0.0.1",
    "https://teknoryn.web.app:444",
  ])
    assert.ok(
      hostingConfigErrors({ ...config, NEXT_PUBLIC_SITE_URL: origin }).length,
      origin,
    );
  for (const domain of [
    "https://teknoryn.firebaseapp.com",
    "teknoryn.firebaseapp.com/",
    "teknoryn.web.app:443",
    "other.firebaseapp.com",
    "other.web.app",
    "localhost",
    "127.0.0.1",
    "*.teknoryn.com",
    "auth.teknoryn.com; script-src *",
    "example.com",
    "3100-preview.e2b.app",
    "auth..teknoryn.com",
    "AUTH.TEKNORYN.COM",
  ])
    assert.ok(
      hostingConfigErrors({
        ...config,
        NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: domain,
      }).length,
      domain,
    );
  assert.ok(
    hostingConfigErrors({
      ...config,
      NEXT_PUBLIC_FIREBASE_PROJECT_ID: "other-project",
    }).length,
  );
});
test("Hosting Auth CSP follows exact configured Firebase or custom hostname, without wildcards", () => {
  const base = JSON.parse(
    readFileSync(new URL("../firebase.json", import.meta.url), "utf8"),
  );
  for (const domain of [
    "teknoryn.firebaseapp.com",
    "teknoryn.web.app",
    "auth.teknoryn.com",
  ]) {
    const generated = prepareHostingConfig(base, {
      ...config,
      NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: domain,
    });
    assert.deepEqual(Object.keys(generated), ["hosting"]);
    assert.equal(generated.hosting.public, "out");
    const csp = generated.hosting.headers
      .flatMap(
        (rule: { headers: { key: string; value: string }[] }) => rule.headers,
      )
      .find(
        (header: { key: string }) => header.key === "Content-Security-Policy",
      ).value;
    for (const directive of ["connect-src", "frame-src"])
      assert.ok(
        csp
          .split(";")
          .find((item: string) => item.trim().startsWith(directive + " "))
          .split(/\s+/)
          .includes(`https://${domain}`),
      );
    assert.ok(csp.includes("frame-ancestors 'none'"));
    assert.ok(csp.includes("object-src 'none'"));
    assert.ok(!csp.includes("https://*"));
    if (domain !== "teknoryn.firebaseapp.com")
      assert.ok(!csp.includes("https://teknoryn.firebaseapp.com"));
  }
  assert.ok(JSON.stringify(base).includes("https://teknoryn.firebaseapp.com"));
  assert.throws(() =>
    prepareHostingConfig(base, {
      ...config,
      NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "https://invalid.example",
    }),
  );
  assert.throws(() =>
    prepareHostingConfig({ hosting: { public: "out", headers: [] } }, config),
  );
});
// Ephemeral test RSA key generated in memory; never a checked-in or real cloud credential.
const { privateKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
  privateKeyEncoding: { type: "pkcs8", format: "pem" },
  publicKeyEncoding: { type: "spki", format: "pem" },
});
const account = {
  type: "service_account",
  project_id: "teknoryn",
  private_key_id: "test-only",
  private_key: privateKey,
  client_email: "github-hosting@teknoryn.iam.gserviceaccount.com",
  token_uri: "https://oauth2.googleapis.com/token",
};
test("service-account JSON secret validates without requiring WIF or one account name", () => {
  assert.deepEqual(serviceAccountErrors(JSON.stringify(account)), []);
  assert.deepEqual(
    serviceAccountErrors(
      JSON.stringify({
        ...account,
        client_email:
          "firebase-adminsdk-abcde@teknoryn.iam.gserviceaccount.com",
      }),
    ),
    [],
  );
});
test("service-account validation fails closed and never echoes malformed secret content", () => {
  const marker = "sensitive-test-marker";
  for (const raw of [
    undefined,
    "",
    marker,
    "/tmp/key.json",
    JSON.stringify(marker),
    "[]",
    "null",
    JSON.stringify({ apiKey: marker }),
    JSON.stringify({ ...account, project_id: "other" }),
    JSON.stringify({
      ...account,
      client_email: "user@other.iam.gserviceaccount.com",
    }),
    JSON.stringify({ ...account, token_uri: "https://attacker.invalid/token" }),
    JSON.stringify({ ...account, private_key: marker }),
    JSON.stringify({ ...account, type: "authorized_user" }),
    JSON.stringify({ ...account, private_key_id: "" }),
    JSON.stringify({ ...account, universe_domain: "attacker.invalid" }),
  ]) {
    const errors = serviceAccountErrors(raw);
    assert.ok(errors.length);
    assert.ok(!errors.join(" ").includes(marker));
    assert.ok(!errors.join(" ").includes(privateKey));
  }
  const entry = new URL("../scripts/check-hosting-env.mjs", import.meta.url);
  for (const [raw, status] of [
    [JSON.stringify(account), 0],
    [marker, 1],
  ] as const) {
    const result = spawnSync(
      process.execPath,
      [fileURLToPath(entry), "--credentials"],
      {
        encoding: "utf8",
        env: { ...process.env, FIREBASE_SERVICE_ACCOUNT_JSON: raw },
      },
    );
    assert.equal(result.status, status);
    assert.ok(!(result.stdout + result.stderr).includes(marker));
    assert.ok(!(result.stdout + result.stderr).includes(privateKey));
  }
});

test("public config diagnostics never echo values and refuse misplaced private credentials", () => {
  const marker = "sensitive-presence-marker";
  const report = publicConfigPresence({
    ...config,
    NEXT_PUBLIC_FIREBASE_API_KEY: marker,
  });
  assert.ok(report.includes("NEXT_PUBLIC_FIREBASE_API_KEY: set"));
  assert.ok(!report.includes(marker));
  assert.ok(publicConfigPresence({}).includes("NEXT_PUBLIC_SITE_URL: not set"));
  for (const key of publicConfigKeys) {
    for (const value of [
      JSON.stringify(account),
      "-----BEGIN" + " PRIVATE KEY-----\n" + marker,
    ]) {
      const errors = hostingConfigErrors({ ...config, [key]: value });
      assert.ok(
        errors.some((item: string) =>
          item.includes("Refused credential material in " + key),
        ),
      );
      assert.ok(!errors.join(" ").includes(marker));
      assert.ok(!errors.join(" ").includes(privateKey));
    }
  }
});
test("deployment maps only approved public keys from Variables then Secrets; JSON stays step-scoped", () => {
  const workflow = readFileSync(
    new URL("../.github/workflows/firebase-hosting.yml", import.meta.url),
    "utf8",
  );
  const envBlock = workflow.split("    env:\n")[1].split("    steps:")[0];
  for (const key of publicConfigKeys)
    assert.ok(
      envBlock.includes(
        key + ": ${{ vars." + key + " || secrets." + key + " }}",
      ),
    );
  assert.ok(!envBlock.includes("FIREBASE_SERVICE_ACCOUNT_JSON"));
  assert.ok(
    workflow.includes(
      "credentials_json: ${{ secrets.FIREBASE_SERVICE_ACCOUNT_JSON }}",
    ),
  );
  assert.ok(!workflow.includes("vars.FIREBASE_SERVICE_ACCOUNT_JSON"));
});
