import { test } from "node:test";
import assert from "node:assert/strict";
import { validateWebConfig } from "../src/lib/firebase/config";
import {
  authErrorMessage,
  hasAdminAccess,
} from "../src/lib/firebase/auth-policy";
import { renderWelcomeEmail } from "../src/lib/email/welcome";
const example = {
  apiKey: "public-web-identifier",
  authDomain: "example.firebaseapp.com",
  projectId: "example-project",
  appId: "1:123:web:example",
};
test("Firebase requires complete valid browser configuration", () => {
  assert.deepEqual(validateWebConfig(example), example);
  assert.equal(validateWebConfig({ ...example, apiKey: undefined }), null);
  assert.equal(
    validateWebConfig({ ...example, authDomain: "https://evil.test/path" }),
    null,
  );
  assert.equal(
    validateWebConfig({ ...example, authDomain: "a..example.com" }),
    null,
  );
  assert.equal(validateWebConfig({ ...example, projectId: "../other" }), null);
});
test("admin UI requires strict boolean claim plus verified email", () => {
  assert.equal(hasAdminAccess(true, { admin: true }), true);
  for (const claims of [{ role: "admin" }, { admin: "true" }, { admin: 1 }, {}])
    assert.equal(hasAdminAccess(true, claims), false);
  assert.equal(hasAdminAccess(false, { admin: true }), false);
});
test("auth errors are actionable and do not reveal account existence", () => {
  const msg = authErrorMessage({ code: "auth/invalid-credential" });
  for (const code of [
    "auth/user-not-found",
    "auth/wrong-password",
    "auth/email-already-in-use",
  ])
    assert.equal(authErrorMessage({ code }), msg);
  assert.match(
    authErrorMessage({ code: "auth/unauthorized-domain" }),
    /exact hostname/,
  );
  assert.match(
    authErrorMessage({ code: "auth/quota-exceeded" }),
    /No paid upgrade/,
  );
  assert.ok(
    !authErrorMessage(new Error("secret credentials")).includes("secret"),
  );
});
test("welcome email is safely escaped and requires approved HTTPS origin", () => {
  const email = renderWelcomeEmail(
    "<img src=x onerror=alert(1)>",
    "https://example.com",
  );
  assert.ok(email.html.includes("&lt;img"));
  assert.ok(!email.html.includes("<img src=x"));
  assert.ok(email.html.includes("https://example.com/portal/"));
  assert.throws(() => renderWelcomeEmail("User", "javascript:alert(1)"));
  assert.throws(() => renderWelcomeEmail("User", "https://attacker.test/path"));
  assert.equal(email.subject, "Welcome to TEKNORYN TECHNOLOGIES");
});
