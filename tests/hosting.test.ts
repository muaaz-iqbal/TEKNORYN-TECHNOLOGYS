import test from "node:test";
import assert from "node:assert/strict";
import { hostingConfigErrors } from "../scripts/check-hosting-env.mjs";
const config = {
  NEXT_PUBLIC_SITE_URL: "https://teknoryn.web.app",
  NEXT_PUBLIC_FIREBASE_API_KEY: "fixture",
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "teknoryn.firebaseapp.com",
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: "teknoryn",
  NEXT_PUBLIC_FIREBASE_APP_ID: "fixture",
  WIF_PROVIDER:
    "projects/123456/locations/global/workloadIdentityPools/github/providers/hosting",
  DEPLOY_SERVICE_ACCOUNT: "github-hosting@teknoryn.iam.gserviceaccount.com",
  GITHUB_ACTIONS: "true",
  GITHUB_REF: "refs/heads/main",
};
test("Hosting deployment requires complete reviewed config and main", () => {
  assert.deepEqual(hostingConfigErrors(config), []);
  for (const key of Object.keys(config).filter(
    (key) => !key.startsWith("GITHUB_"),
  )) {
    assert.ok(hostingConfigErrors({ ...config, [key]: "" }).length, key);
  }
  assert.ok(
    hostingConfigErrors({ ...config, GITHUB_REF: "refs/heads/not-main" })
      .length,
  );
});
test("Hosting deployment rejects preview, path, custom auth and wrong project/account", () => {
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
  ]) {
    assert.ok(
      hostingConfigErrors({ ...config, NEXT_PUBLIC_SITE_URL: origin }).length,
      origin,
    );
  }
  assert.ok(
    hostingConfigErrors({
      ...config,
      NEXT_PUBLIC_FIREBASE_PROJECT_ID: "other-project",
    }).length,
  );
  assert.ok(
    hostingConfigErrors({
      ...config,
      NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "other.firebaseapp.com",
    }).length,
  );
  assert.ok(
    hostingConfigErrors({
      ...config,
      DEPLOY_SERVICE_ACCOUNT: "owner@other.iam.gserviceaccount.com",
    }).length,
  );
  assert.ok(hostingConfigErrors({ ...config, WIF_PROVIDER: "invalid" }).length);
});
