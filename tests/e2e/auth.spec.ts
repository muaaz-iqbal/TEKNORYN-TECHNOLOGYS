// These are explicit network-fixture tests of the real Firebase browser SDK.
// No production account, email, or role is created. They are NOT Firebase emulator/rules tests.
import { type Page } from "@playwright/test";
import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";
type FixtureOptions = {
  verified?: boolean;
  admin?: unknown;
  failLogin?: boolean;
  failVerification?: boolean;
  failReset?: boolean;
};
async function fixtureFirebase(page: Page, options: FixtureOptions = {}) {
  await page.route("https://firestore.googleapis.com/**", (route) =>
    route.abort(),
  );
  let displayName = "Test Client";
  const uid = "test-fixture-user";
  const email = "fixture@example.com";
  const requests: { path: string; type?: string }[] = [];
  const token = () => {
    const now = Math.floor(Date.now() / 1000);
    const enc = (value: object) =>
      Buffer.from(JSON.stringify(value)).toString("base64url");
    return `${enc({ alg: "RS256", typ: "JWT" })}.${enc({ iss: "https://securetoken.google.com/teknoryn", aud: "teknoryn", auth_time: now, iat: now, exp: now + 3600, sub: uid, user_id: uid, email, email_verified: !!options.verified, ...(options.admin !== undefined ? { admin: options.admin } : {}), firebase: { identities: { email: [email] }, sign_in_provider: "password" } })}.fixture-signature`;
  };
  await page.route(
    "https://identitytoolkit.googleapis.com/**",
    async (route) => {
      const req = route.request();
      const url = new URL(req.url());
      const body = req.postDataJSON() || {};
      requests.push({ path: url.pathname, type: body.requestType });
      const ok = (data: object) =>
        route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(data),
        });
      const fail = (message: string) =>
        route.fulfill({
          status: 400,
          contentType: "application/json",
          body: JSON.stringify({
            error: {
              code: 400,
              message,
              errors: [{ message, domain: "global", reason: "invalid" }],
            },
          }),
        });
      if (
        url.pathname.endsWith("accounts:signInWithPassword") &&
        options.failLogin
      )
        return fail("INVALID_LOGIN_CREDENTIALS");
      if (
        url.pathname.endsWith("accounts:signUp") ||
        url.pathname.endsWith("accounts:signInWithPassword")
      )
        return ok({
          localId: uid,
          email,
          displayName,
          idToken: token(),
          refreshToken: "fixture-refresh-token",
          expiresIn: "3600",
          registered: true,
        });
      if (url.pathname.endsWith("accounts:lookup"))
        return ok({
          users: [
            {
              localId: uid,
              email,
              emailVerified: !!options.verified,
              displayName,
              createdAt: "1700000000000",
              lastLoginAt: "1700000000000",
              providerUserInfo: [
                { providerId: "password", email, rawId: email },
              ],
            },
          ],
        });
      if (url.pathname.endsWith("accounts:update")) {
        if (body.displayName) displayName = body.displayName;
        return ok({
          localId: uid,
          email,
          displayName,
          idToken: token(),
          refreshToken: "fixture-refresh-token",
          expiresIn: "3600",
        });
      }
      if (url.pathname.endsWith("accounts:sendOobCode")) {
        if (options.failReset && body.requestType === "PASSWORD_RESET")
          return fail("TOO_MANY_ATTEMPTS_TRY_LATER");
        if (options.failVerification && body.requestType === "VERIFY_EMAIL")
          return fail("TOO_MANY_ATTEMPTS_TRY_LATER");
        return ok({ email });
      }
      if (url.pathname.endsWith("recaptchaConfig"))
        return ok({ recaptchaKey: "", recaptchaEnforcementState: [] });
      if (url.pathname.endsWith("projects"))
        return ok({
          projectId: "teknoryn",
          authorizedDomains: ["localhost", "127.0.0.1"],
        });
      return fail("UNEXPECTED_TEST_REQUEST");
    },
  );
  await page.route("https://securetoken.googleapis.com/**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        access_token: token(),
        id_token: token(),
        refresh_token: "fixture-refresh-token",
        expires_in: "3600",
        user_id: uid,
        project_id: "teknoryn",
        token_type: "Bearer",
      }),
    }),
  );
  return requests;
}
async function login(page: Page) {
  await page.getByLabel("Email address").fill("fixture@example.com");
  await page
    .getByLabel("Password", { exact: false })
    .fill("Strong-example-password");
  await page
    .getByRole("button", { name: "Sign in", exact: true })
    .last()
    .click();
}

test("email/password account creation, verification request, profile update and sign-out (fixtures)", async ({
  page,
}) => {
  const requests = await fixtureFirebase(page);
  await page.goto("/portal/");
  await page
    .getByRole("button", { name: "Create account", exact: true })
    .first()
    .click();
  await page.getByLabel("Your name").fill("Test Client");
  await page.getByLabel("Email address").fill("fixture@example.com");
  await page
    .getByLabel("Password", { exact: false })
    .fill("Strong-example-password");
  await page.getByRole("checkbox").check();
  await page
    .getByRole("button", { name: "Create account", exact: true })
    .last()
    .click();
  await expect(
    page.getByRole("heading", { name: "Verify your email to continue." }),
  ).toBeVisible();
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "Your Firebase account was created." }),
  ).toBeVisible();
  expect(requests.some((r) => r.type === "VERIFY_EMAIL")).toBeTruthy();
  await expect(
    page.getByText("Standard account", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("New display name").fill("New Fixture Name");
  await page.getByRole("button", { name: "Save display name" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Welcome, New Fixture Name.",
  );
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Welcome back.", exact: true }),
  ).toBeVisible();
});
test("password reset acknowledges the provider response and rejected sign-in shows no account (fixtures)", async ({
  page,
}) => {
  const requests = await fixtureFirebase(page, { failLogin: true });
  await page.goto("/portal/");
  await login(page);
  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: "Unable to use these account details" }),
  ).toBeVisible();
  await expect(page.getByText("Your identity", { exact: true })).toHaveCount(0);
  await page
    .getByRole("button", { name: "Reset password", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Request password reset", exact: true })
    .click();
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "If an eligible account exists" }),
  ).toBeVisible();
  expect(requests.some((r) => r.type === "PASSWORD_RESET")).toBeTruthy();
});
test("a standard verified user cannot become admin through local profile fields (fixtures)", async ({
  page,
}) => {
  await fixtureFirebase(page, { verified: true, admin: "true" });
  await page.goto("/admin/");
  await page.evaluate(() => {
    localStorage.setItem("role", "admin");
    localStorage.setItem("admin", "true");
  });
  await login(page);
  await expect(
    page.getByRole("heading", { name: "Administrator permission required." }),
  ).toBeVisible();
  await expect(
    page.getByText("Access denied to admin operations.", { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByText("Standard account", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Administrator identity confirmed.", { exact: true }),
  ).toHaveCount(0);
});
test("verified boolean admin claim is recognized without inventing admin data (fixtures)", async ({
  page,
}) => {
  await fixtureFirebase(page, { verified: true, admin: true });
  await page.goto("/admin/");
  await login(page);
  await expect(
    page.getByRole("heading", { name: "Administrator identity confirmed." }),
  ).toBeVisible();
  await expect(
    page.getByText(
      "The private enquiry inbox below is protected by Firestore rules",
      {
        exact: false,
      },
    ),
  ).toBeVisible();
});
test("verification failure after account creation keeps the account and reports partial failure (fixtures)", async ({
  page,
}) => {
  await fixtureFirebase(page, { failVerification: true });
  await page.goto("/portal/");
  await page
    .getByRole("button", { name: "Create account", exact: true })
    .first()
    .click();
  await page.getByLabel("Your name").fill("Test Client");
  await page.getByLabel("Email address").fill("fixture@example.com");
  await page
    .getByLabel("Password", { exact: false })
    .fill("Strong-example-password");
  await page.getByRole("checkbox").check();
  await page
    .getByRole("button", { name: "Create account", exact: true })
    .last()
    .click();
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "Verification email was not confirmed" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Your identity", exact: true }),
  ).toBeVisible();
});
test("sign-in, signup and authenticated account layouts pass accessibility/mobile checks (fixtures)", async ({
  page,
}) => {
  await fixtureFirebase(page, { verified: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/portal/");
  await expect(
    page.getByRole("heading", { name: "Welcome back.", exact: true }),
  ).toBeVisible();
  for (let i = 0; i < 2; i++) {
    if (i)
      await page
        .getByRole("button", { name: "Create account", exact: true })
        .first()
        .click();
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      results.violations,
      JSON.stringify(results.violations, null, 2),
    ).toEqual([]);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
  }
  await page
    .getByRole("button", { name: "Sign in", exact: true })
    .first()
    .click();
  await login(page);
  await expect(
    page.getByRole("heading", { name: "Your identity", exact: true }),
  ).toBeVisible();
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(
    results.violations,
    JSON.stringify(results.violations, null, 2),
  ).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
});

test("password reset quota failure does not display an email success (fixtures)", async ({
  page,
}) => {
  await fixtureFirebase(page, { failReset: true });
  await page.goto("/portal/");
  await page
    .getByRole("button", { name: "Reset password", exact: true })
    .click();
  await page.getByLabel("Email address").fill("fixture@example.com");
  await page
    .getByRole("button", { name: "Request password reset", exact: true })
    .click();
  await expect(
    page.getByRole("alert").filter({ hasText: "temporarily limited requests" }),
  ).toBeVisible();
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "If an eligible account exists" }),
  ).toHaveCount(0);
});

test("verified user gets a real inbox connection state, never sample records (fixtures)", async ({
  page,
}) => {
  await fixtureFirebase(page, { verified: true });
  await page.goto("/portal/");
  await login(page);
  await expect(
    page.getByRole("heading", { name: "From an idea to a conversation." }),
  ).toBeVisible();
  await expect(
    page.getByText("Connecting to your private inbox…"),
  ).toBeVisible();
  await expect(page.locator(".enquiry-card")).toHaveCount(0);
  await expect(
    page.getByText("Enquiry saved in Firebase.", { exact: true }),
  ).toHaveCount(0);
  const scan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(scan.violations, JSON.stringify(scan.violations, null, 2)).toEqual([]);
});
