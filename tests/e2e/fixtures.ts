/** Test-only network fixtures, never imported by application code.
 * Exercise the exact production bundle even when App Check is configured.
 * This is NOT real reCAPTCHA attestation, live Auth, or provider verification.
 */
import { test as base, expect } from "@playwright/test";
export const test = base.extend<{ isolateFirebase: void }>({
  isolateFirebase: [
    async ({ page }, use) => {
      // Deny real application side effects. Individual Auth fixtures override only
      // the identity endpoints they explicitly implement (last registered wins).
      for (const pattern of [
        "https://identitytoolkit.googleapis.com/**",
        "https://securetoken.googleapis.com/**",
        "https://firestore.googleapis.com/**",
        "https://firebasevertexai.googleapis.com/**",
      ])
        await page.route(pattern, (route) => route.abort());
      const script = `window.grecaptcha={enterprise:{ready:function(callback){callback();},render:function(){return 0;},execute:function(){return Promise.resolve('synthetic-recaptcha-token-not-real');}}};`;
      // Fulfill the SDK-loaded enterprise script locally rather than waiting for a
      // real site key/authorized localhost/reCAPTCHA network in production-export tests.
      await page.route(
        "https://www.google.com/recaptcha/enterprise.js*",
        (route) =>
          route.fulfill({
            status: 200,
            contentType: "application/javascript",
            body: script,
          }),
      );
      for (const pattern of [
        "https://firebaseappcheck.googleapis.com/**",
        "https://content-firebaseappcheck.googleapis.com/**",
      ])
        await page.route(pattern, (route) =>
          route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({
              token: "synthetic-app-check-token-not-real",
              ttl: "3600s",
            }),
          }),
        );
      await use();
    },
    { auto: true },
  ],
});
export { expect };
