import { test } from "node:test";
import assert from "node:assert/strict";
import {
  countryFlag,
  deviceFromUserAgent,
  isPublicTrackablePath,
  newClientToken,
  validAnalyticsEvent,
  validAnalyticsPath,
  validAnalyticsToken,
} from "../src/lib/analytics";
import analyticsHandler, {
  extractClientIp,
  extractGeo,
  parseReferrer,
  parseUserAgent,
} from "../api/analytics.mjs";
import {
  generateStudioReply,
  looksLikeCredential,
} from "../src/features/chat/engine";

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

test("public trackable path helper excludes private auth and intake routes", () => {
  assert.ok(isPublicTrackablePath("/"));
  assert.ok(isPublicTrackablePath("/founder/"));
  assert.ok(isPublicTrackablePath("/pricing/"));
  assert.ok(!isPublicTrackablePath("/portal/"));
  assert.ok(!isPublicTrackablePath("/admin/"));
  assert.ok(!isPublicTrackablePath("/start-project/"));
  assert.ok(!isPublicTrackablePath("/ai-help/"));
});

test("Studio Chat engine answers AURION, pricing and architecture queries and blocks credentials", () => {
  const aurion = generateStudioReply(
    "Tell me about AURION 3.1 on Hugging Face",
  );
  assert.match(aurion.title, /AURION 3\.1/);
  assert.ok(aurion.actions?.some((a) => a.href.includes("huggingface.co")));

  const pricing = generateStudioReply("Website kitne mein banegi?", "pricing");
  assert.match(pricing.bullets?.join(" ") || "", /13,500/);

  const fakeSecret = "AIza" + "B".repeat(28);
  assert.ok(looksLikeCredential(fakeSecret));
  const blocked = generateStudioReply(fakeSecret);
  assert.match(blocked.title, /Credential Blocked/);
  assert.ok(!JSON.stringify(blocked).includes(fakeSecret));
});

test("Mizanora-grade server analytics extracts IP, Geo, UA, live viewers and enforces admin auth for IPs", async () => {
  assert.equal(countryFlag("PK"), "🇵🇰");
  assert.equal(countryFlag("US"), "🇺🇸");
  assert.equal(countryFlag("XX"), "🌍");

  const headers = {
    "x-vercel-forwarded-for": "39.45.102.18, 10.0.0.1",
    "x-vercel-ip-country": "PK",
    "x-vercel-ip-country-region": "PB",
    "x-vercel-ip-city": "Kasur",
    "x-vercel-ip-timezone": "Asia/Karachi",
    "user-agent":
      "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/130.0.0.0 Mobile Safari/537.36",
    host: "localhost:3000",
    origin: "https://teknoryn.web.app",
  };

  assert.equal(extractClientIp(headers), "39.45.102.18");
  const geo = extractGeo(headers);
  assert.equal(geo.country, "PK");
  assert.equal(geo.countryName, "Pakistan");
  assert.equal(geo.city, "Kasur");
  assert.equal(geo.region, "PB");

  const ua = parseUserAgent(headers["user-agent"]);
  assert.equal(ua.browser, "Chrome");
  assert.equal(ua.os, "Android");
  assert.equal(ua.device, "mobile");
  assert.equal(
    parseReferrer("https://www.google.com/search?q=teknoryn"),
    "Google",
  );
  assert.equal(parseReferrer("https://mizanoraorg.web.app/"), "Mizanora");

  function callApi(reqObj: Record<string, unknown>) {
    let statusCode = 200;
    let payload: Record<string, unknown> = {};
    const res = {
      setHeader() {},
      status(c: number) {
        statusCode = c;
        return this;
      },
      json(data: Record<string, unknown>) {
        payload = data;
      },
      end() {},
    };
    return analyticsHandler(reqObj, res).then(() => ({ statusCode, payload }));
  }

  // 1. Visitor page view beacon
  const postHit = await callApi({
    method: "POST",
    headers,
    body: {
      type: "page",
      path: "/founder/",
      vid: "visitor_kasur_001",
      token: "token_kasur_0001",
      device: "mobile",
      referrer: "https://www.google.com/",
      language: "en-PK",
      screen: "390x844",
      isNew: true,
    },
  });
  assert.equal(postHit.statusCode, 200);
  assert.equal(postHit.payload.recorded, true);
  assert.ok(Number(postHit.payload.onlineNow) >= 1);

  // 2. Public GET never leaks visitor IP addresses
  const publicGet = await callApi({
    method: "GET",
    headers,
    query: {},
  });
  assert.equal(publicGet.statusCode, 200);
  assert.ok(!JSON.stringify(publicGet.payload.events).includes("39.45.102.18"));

  // 3. Unauthenticated ?view=admin is rejected with 401
  const unauthAdmin = await callApi({
    method: "GET",
    headers,
    query: { view: "admin" },
  });
  assert.equal(unauthAdmin.statusCode, 401);

  // 4. Verified dev-admin on localhost receives full live viewers, IP, Kasur/PK geo & counters
  const authAdmin = await callApi({
    method: "GET",
    headers: { ...headers, "x-teknoryn-dev-admin": "1" },
    query: { view: "admin" },
  });
  assert.equal(authAdmin.statusCode, 200);
  assert.equal(authAdmin.payload.ok, true);
  assert.ok(Number(authAdmin.payload.onlineNow) >= 1);
  assert.ok(
    JSON.stringify(authAdmin.payload.liveViewers).includes("39.45.102.18"),
  );
  assert.ok(JSON.stringify(authAdmin.payload.topCities).includes("Kasur"));
});
