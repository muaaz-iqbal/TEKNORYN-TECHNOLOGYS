import { test } from "node:test";
import assert from "node:assert/strict";
import {
  deviceFromUserAgent,
  newClientToken,
  validAnalyticsEvent,
  validAnalyticsPath,
  validAnalyticsToken,
} from "../src/lib/analytics";

test("analytics path validation accepts site paths and rejects unsafe input", () => {
  assert.ok(validAnalyticsPath("/"));
  assert.ok(validAnalyticsPath("/services/website-development/"));
  assert.ok(validAnalyticsPath("/ai/"));
  assert.ok(!validAnalyticsPath("services"));
  assert.ok(!validAnalyticsPath("/page?q=1"));
  assert.ok(!validAnalyticsPath("/page#hash"));
  assert.ok(!validAnalyticsPath("https://example.com/"));
  assert.ok(!validAnalyticsPath(""));
  assert.ok(!validAnalyticsPath("/a".repeat(201)));
});

test("client tokens are bounded and use a safe character set", () => {
  const token = newClientToken();
  assert.ok(validAnalyticsToken(token));
  assert.ok(token.length <= 64);
  assert.ok(!validAnalyticsToken("short"));
  assert.ok(!validAnalyticsToken("has space"));
  assert.ok(!validAnalyticsToken("x".repeat(65)));
  // Two tokens should differ (randomness).
  assert.notEqual(newClientToken(), newClientToken());
});

test("device classification is coarse and deterministic", () => {
  assert.equal(
    deviceFromUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS)"),
    "mobile",
  );
  assert.equal(deviceFromUserAgent("Mozilla/5.0 (Android 13)"), "mobile");
  assert.equal(deviceFromUserAgent("Mozilla/5.0 (iPad)"), "tablet");
  assert.equal(deviceFromUserAgent("Mozilla/5.0 (Windows NT)"), "desktop");
  assert.equal(deviceFromUserAgent(""), "unknown");
});

test("analytics event validation enforces shape and rejects extras", () => {
  assert.ok(
    validAnalyticsEvent({
      path: "/",
      device: "desktop",
      token: "abcdefgh1234",
      createdAt: "x",
    }),
  );
  assert.ok(
    !validAnalyticsEvent({
      path: "/",
      device: "desktop",
      token: "abc",
    }),
  );
  assert.ok(
    !validAnalyticsEvent({
      path: "/",
      device: "tv",
      token: "abcdefgh1234",
    }),
  );
  assert.ok(!validAnalyticsEvent(null));
});
