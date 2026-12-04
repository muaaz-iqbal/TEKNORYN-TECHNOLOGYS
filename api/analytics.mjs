/**
 * Vercel Serverless Function — /api/analytics
 *
 * Mizanora-grade first-party traffic telemetry & live viewer presence engine
 * for TEKNORYN TECHNOLOGIES (`https://teknoryn.web.app` & `https://teknoryn.vercel.app`).
 *
 * - Public GET `/api/analytics`: returns privacy-safe summary + bounded anonymous
 *   route/device stream (never exposes visitor IP addresses publicly).
 * - Public POST `/api/analytics` (or GET `?track=...`): ingests page views and
 *   25s live-viewer heartbeats, enriching server-side headers (`x-vercel-ip-*`,
 *   `x-forwarded-for`, `user-agent`) with country, city, region, timezone,
 *   browser, OS, device, and referrer.
 * - Authenticated Admin GET/POST (`/api/analytics?view=admin` with Firebase ID
 *   token `Authorization: Bearer <jwt>` verified against Google's SecureToken
 *   X.509 certificates): returns full live online viewers, visitor IP addresses,
 *   country/city breakdowns, browsers, OS, devices, referrers, and recent visits,
 *   plus bidirectional cold-start history sync.
 */

import { createVerify } from "node:crypto";

const ALLOWED_ORIGIN_EXACT = new Set([
  "https://teknoryn.web.app",
  "https://teknoryn.firebaseapp.com",
  "https://teknoryn.vercel.app",
  "https://teknoryn-api.vercel.app",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:3100",
  "http://127.0.0.1:3100",
]);

const FIREBASE_PROJECT_ID = "teknoryn";
const GOOGLE_CERTS_URL =
  "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
const OWNER_ADMIN_EMAILS = new Set([
  "muaaziqbal.vip@gmail.com",
  "mezanora.market@gmail.com",
]);

const LIVE_WINDOW_MS = 90_000;
const MAX_RECENT_VISITS = 150;
const MAX_PUBLIC_EVENTS = 50;

const regionNames = (() => {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" });
  } catch {
    return null;
  }
})();

function createInitialStore() {
  return {
    bootedAt: Date.now(),
    totalViews: 0,
    uniqueSet: new Set(),
    daily: new Map(), // YYYY-MM-DD -> { views: number, uv: Set<string> }
    hourly: new Map(), // YYYY-MM-DDTHH -> number
    pages: new Map(), // path -> number
    countries: new Map(), // CC -> { code, name, views }
    cities: new Map(), // "City, CC" -> { label, city, country, views }
    ips: new Map(), // ip -> { ip, views, country, countryName, city, region, browser, os, device, lastPath, lastSeen }
    browsers: new Map(), // browser -> number
    os: new Map(), // os -> number
    devices: new Map(), // device -> number
    referrers: new Map(), // source -> number
    presence: new Map(), // vid -> { vid, ip, country, countryName, city, region, browser, os, device, path, referrer, isAdminRoute, startedAt, lastSeen }
    recentVisits: [], // { id, ts, createdAt, path, vid, token, ip, maskedIp, country, countryName, region, city, timezone, browser, os, device, referrer, language, screen, isNew }[]
    seenVisitIds: new Set(),
    lastPathByVid: new Map(), // `${vid}:${path}` -> timestamp
    ipWindow: new Map(), // ip -> timestamps[]
  };
}

/** @type {ReturnType<typeof createInitialStore>} */
const store =
  globalThis.__TEKNORYN_ANALYTICS_V5__ ||
  (globalThis.__TEKNORYN_ANALYTICS_V5__ = createInitialStore());

let certCache = { certs: null, expiresAt: 0 };

function headerValue(headers, name) {
  if (!headers) return "";
  if (typeof headers.get === "function") {
    return String(headers.get(name) || "").trim();
  }
  const val = headers[name] ?? headers[name.toLowerCase()];
  if (Array.isArray(val)) return String(val[0] || "").trim();
  return String(val || "").trim();
}

function safeDecode(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    return decodeURIComponent(raw).slice(0, 80);
  } catch {
    return raw.slice(0, 80);
  }
}

export function extractClientIp(headers, remoteAddr = "") {
  const candidates = [
    headerValue(headers, "x-vercel-forwarded-for"),
    headerValue(headers, "cf-connecting-ip"),
    headerValue(headers, "x-forwarded-for"),
    headerValue(headers, "x-real-ip"),
    String(remoteAddr || ""),
  ];
  for (const raw of candidates) {
    if (!raw) continue;
    const first = raw
      .split(",")[0]
      .trim()
      .replace(/^::ffff:/i, "");
    if (first && first.length <= 64) {
      return first === "::1" ? "127.0.0.1" : first;
    }
  }
  return "127.0.0.1";
}

export function maskIp(ip) {
  const v = String(ip || "").trim();
  if (!v) return "—";
  if (v.includes(".")) {
    const parts = v.split(".");
    if (parts.length === 4) return `${parts[0]}.${parts[1]}.${parts[2]}.0`;
  }
  if (v.includes(":")) {
    return `${v.split(":").slice(0, 3).join(":")}::`;
  }
  return v;
}

export function extractGeo(headers, clientTz = "") {
  const rawCountry = (
    headerValue(headers, "x-vercel-ip-country") ||
    headerValue(headers, "cf-ipcountry") ||
    ""
  ).toUpperCase();
  const country = /^[A-Z]{2}$/.test(rawCountry) ? rawCountry : "XX";
  let countryName = safeDecode(
    headerValue(headers, "x-vercel-ip-country-name"),
  );
  if (!countryName && country !== "XX" && regionNames) {
    try {
      countryName = regionNames.of(country) || country;
    } catch {
      countryName = country;
    }
  }
  if (!countryName) {
    countryName = country === "XX" ? "Local / Unresolved" : country;
  }
  const region = safeDecode(headerValue(headers, "x-vercel-ip-country-region"));
  const city = safeDecode(headerValue(headers, "x-vercel-ip-city"));
  const timezone =
    safeDecode(headerValue(headers, "x-vercel-ip-timezone")) ||
    String(clientTz || "").slice(0, 60);

  // Infer country from Asia/Karachi etc. on local preview when edge headers are absent
  if (country === "XX" && timezone === "Asia/Karachi") {
    return {
      country: "PK",
      countryName: "Pakistan",
      region: region || "PB",
      city: city || "Pakistan (Local)",
      timezone,
    };
  }

  return { country, countryName, region, city, timezone };
}

export function parseUserAgent(uaRaw) {
  const ua = String(uaRaw || "");
  if (!ua) return { browser: "Unknown", os: "Unknown", device: "unknown" };
  if (/bot|crawl|spider|slurp|bingpreview|headless|lighthouse/i.test(ua)) {
    return { browser: "Bot", os: "Bot", device: "desktop" };
  }
  const browser = /edg\//i.test(ua)
    ? "Edge"
    : /opr\/|opera/i.test(ua)
      ? "Opera"
      : /samsungbrowser/i.test(ua)
        ? "Samsung"
        : /firefox|fxios/i.test(ua)
          ? "Firefox"
          : /chrome|crios/i.test(ua)
            ? "Chrome"
            : /safari/i.test(ua)
              ? "Safari"
              : "Other";
  const os = /android/i.test(ua)
    ? "Android"
    : /iphone|ipad|ipod/i.test(ua)
      ? "iOS"
      : /windows/i.test(ua)
        ? "Windows"
        : /mac os x|macintosh/i.test(ua)
          ? "macOS"
          : /cros/i.test(ua)
            ? "ChromeOS"
            : /linux/i.test(ua)
              ? "Linux"
              : "Other";
  const device = /ipad|tablet/i.test(ua)
    ? "tablet"
    : /mobi|android|iphone|ipod/i.test(ua)
      ? "mobile"
      : "desktop";
  return { browser, os, device };
}

export function parseReferrer(rawRef) {
  const ref = String(rawRef || "").trim();
  if (!ref) return "Direct";
  try {
    const host = new URL(ref).hostname.toLowerCase().replace(/^www\./, "");
    if (
      host === "teknoryn.web.app" ||
      host === "teknoryn.vercel.app" ||
      host === "teknoryn.firebaseapp.com" ||
      host === "localhost" ||
      host === "127.0.0.1" ||
      host.endsWith(".e2b.app")
    ) {
      return "Internal";
    }
    if (host.includes("google.")) return "Google";
    if (host.includes("bing.")) return "Bing";
    if (host.includes("wa.me") || host.includes("whatsapp")) return "WhatsApp";
    if (host.includes("github.com")) return "GitHub";
    if (host.includes("huggingface.co")) return "HuggingFace";
    if (host.includes("mizanora")) return "Mizanora";
    if (host.includes("facebook.") || host === "fb.com") return "Facebook";
    if (host.includes("instagram.")) return "Instagram";
    if (host.includes("youtube.") || host === "youtu.be") return "YouTube";
    if (host.includes("linkedin.")) return "LinkedIn";
    if (
      host.includes("t.co") ||
      host.includes("x.com") ||
      host.includes("twitter.")
    )
      return "X / Twitter";
    return host.slice(0, 50);
  } catch {
    return "Direct";
  }
}

function dayKey(ts) {
  return new Date(ts).toISOString().slice(0, 10);
}

function hourKey(ts) {
  return new Date(ts).toISOString().slice(0, 13);
}

function validAnyPath(path) {
  return (
    typeof path === "string" &&
    path.length >= 1 &&
    path.length <= 200 &&
    path.startsWith("/") &&
    !path.includes("?") &&
    !path.includes("#") &&
    !/^https?:\/\//i.test(path)
  );
}

function isPrivateRoute(path) {
  return ["/portal", "/admin", "/start-project", "/ai-help", "/api"].some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );
}

function validToken(token) {
  return (
    typeof token === "string" &&
    token.length >= 8 &&
    token.length <= 64 &&
    /^[A-Za-z0-9_-]+$/.test(token)
  );
}

function checkRateLimit(ip, now) {
  const prev = (store.ipWindow.get(ip) || []).filter((t) => now - t < 60_000);
  prev.push(now);
  store.ipWindow.set(ip, prev);
  if (store.ipWindow.size > 3000) store.ipWindow.clear();
  return prev.length <= 90;
}

function prunePresence(now = Date.now()) {
  for (const [vid, session] of store.presence.entries()) {
    if (now - session.lastSeen > LIVE_WINDOW_MS) {
      store.presence.delete(vid);
    }
  }
}

function bumpMap(map, key, amount = 1) {
  if (!key) return;
  map.set(key, (map.get(key) || 0) + amount);
}

function ingestVisit({
  id,
  ts,
  type = "page",
  path,
  vid,
  token,
  ip,
  geo,
  uaInfo,
  deviceOverride,
  referrer,
  language = "",
  screen = "",
  isNew = false,
  forceCount = false,
}) {
  const cleanDevice =
    deviceOverride === "desktop" ||
    deviceOverride === "mobile" ||
    deviceOverride === "tablet"
      ? deviceOverride
      : uaInfo.device;
  const visitorId = validToken(vid)
    ? vid
    : validToken(token)
      ? token
      : `v_${ip.replace(/[^a-zA-Z0-9]/g, "_")}`.slice(0, 32);
  const privateRoute = isPrivateRoute(path);

  // Always update live viewer presence (for both heartbeats and page navigations)
  const existingSession = store.presence.get(visitorId);
  store.presence.set(visitorId, {
    vid: visitorId,
    ip,
    country: geo.country,
    countryName: geo.countryName,
    city: geo.city || "",
    region: geo.region || "",
    timezone: geo.timezone || "",
    browser: uaInfo.browser,
    os: uaInfo.os,
    device: cleanDevice,
    path,
    referrer,
    isAdminRoute: privateRoute,
    startedAt: existingSession ? existingSession.startedAt : ts,
    lastSeen: ts,
  });
  prunePresence(ts);

  if (type === "heartbeat") {
    return { recorded: false, presenceUpdated: true };
  }

  if (privateRoute && !forceCount) {
    return { recorded: false, presenceUpdated: true };
  }

  const visitId =
    id ||
    `${visitorId}-${ts.toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  if (store.seenVisitIds.has(visitId)) {
    return { recorded: false, presenceUpdated: true };
  }

  // Deduplicate rapid accidental double-fires on the exact same route within 3s
  if (!forceCount) {
    const dedupeKey = `${visitorId}:${path}`;
    const prevSamePath = store.lastPathByVid.get(dedupeKey) || 0;
    if (ts - prevSamePath < 3_000) {
      return { recorded: false, presenceUpdated: true };
    }
    store.lastPathByVid.set(dedupeKey, ts);
    if (store.lastPathByVid.size > 4000) store.lastPathByVid.clear();
  }

  store.seenVisitIds.add(visitId);
  if (store.seenVisitIds.size > 5000) {
    const first = store.seenVisitIds.values().next().value;
    if (first) store.seenVisitIds.delete(first);
  }

  store.totalViews += 1;
  store.uniqueSet.add(visitorId);

  const dKey = dayKey(ts);
  let dayBucket = store.daily.get(dKey);
  if (!dayBucket) {
    dayBucket = { views: 0, uv: new Set() };
    store.daily.set(dKey, dayBucket);
  }
  dayBucket.views += 1;
  dayBucket.uv.add(visitorId);

  const hKey = hourKey(ts);
  bumpMap(store.hourly, hKey, 1);

  bumpMap(store.pages, path, 1);
  bumpMap(store.browsers, uaInfo.browser, 1);
  bumpMap(store.os, uaInfo.os, 1);
  bumpMap(store.devices, cleanDevice, 1);
  if (referrer && referrer !== "Internal") {
    bumpMap(store.referrers, referrer, 1);
  } else {
    bumpMap(store.referrers, "Direct", 1);
  }

  const prevCountry = store.countries.get(geo.country) || {
    code: geo.country,
    name: geo.countryName,
    views: 0,
  };
  prevCountry.views += 1;
  prevCountry.name = geo.countryName || prevCountry.name;
  store.countries.set(geo.country, prevCountry);

  if (geo.city) {
    const cityKey = `${geo.city}, ${geo.country}`;
    const prevCity = store.cities.get(cityKey) || {
      label: cityKey,
      city: geo.city,
      country: geo.country,
      views: 0,
    };
    prevCity.views += 1;
    store.cities.set(cityKey, prevCity);
  }

  if (ip) {
    const prevIp = store.ips.get(ip) || {
      ip,
      views: 0,
      country: geo.country,
      countryName: geo.countryName,
      city: geo.city || "",
      region: geo.region || "",
      browser: uaInfo.browser,
      os: uaInfo.os,
      device: cleanDevice,
      lastPath: path,
      lastSeen: ts,
    };
    prevIp.views += 1;
    prevIp.lastPath = path;
    prevIp.lastSeen = ts;
    prevIp.country = geo.country || prevIp.country;
    prevIp.countryName = geo.countryName || prevIp.countryName;
    prevIp.city = geo.city || prevIp.city;
    store.ips.set(ip, prevIp);
    if (store.ips.size > 1000) {
      const oldestIp = store.ips.keys().next().value;
      if (oldestIp) store.ips.delete(oldestIp);
    }
  }

  const visitRow = {
    id: visitId,
    ts,
    createdAt: new Date(ts).toISOString(),
    path,
    vid: visitorId,
    token: validToken(token) ? token : visitorId,
    ip,
    maskedIp: maskIp(ip),
    country: geo.country,
    countryName: geo.countryName,
    region: geo.region || "",
    city: geo.city || "",
    timezone: geo.timezone || "",
    browser: uaInfo.browser,
    os: uaInfo.os,
    device: cleanDevice,
    referrer: referrer === "Internal" ? "Direct" : referrer,
    language: String(language || "").slice(0, 24),
    screen: String(screen || "").slice(0, 24),
    isNew: Boolean(isNew),
  };

  store.recentVisits.unshift(visitRow);
  store.recentVisits.sort((a, b) => b.ts - a.ts);
  if (store.recentVisits.length > MAX_RECENT_VISITS) {
    store.recentVisits.length = MAX_RECENT_VISITS;
  }

  return { recorded: true, presenceUpdated: true, visit: visitRow };
}

function b64UrlDecode(str) {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64");
}

async function getGoogleCerts() {
  const now = Date.now();
  if (certCache.certs && now < certCache.expiresAt) {
    return certCache.certs;
  }
  const response = await fetch(GOOGLE_CERTS_URL);
  if (!response.ok) throw new Error("Failed to load Google public certs");
  const cacheControl = response.headers.get("cache-control") || "";
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const ttlMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 3_600_000;
  const certs = await response.json();
  certCache = { certs, expiresAt: now + ttlMs };
  return certs;
}

async function verifyAdminJwt(authHeader, reqHeaders) {
  const host = headerValue(reqHeaders, "host");
  const isLocalDev =
    host.startsWith("localhost:") ||
    host.startsWith("127.0.0.1:") ||
    host.endsWith(".e2b.app");

  const raw = String(authHeader || "");
  if (!raw.startsWith("Bearer ")) {
    return (
      isLocalDev && headerValue(reqHeaders, "x-teknoryn-dev-admin") === "1"
    );
  }
  const jwt = raw.slice(7).trim();
  const parts = jwt.split(".");
  if (parts.length !== 3) return false;

  try {
    const header = JSON.parse(b64UrlDecode(parts[0]).toString("utf8"));
    const payload = JSON.parse(b64UrlDecode(parts[1]).toString("utf8"));
    const nowSec = Math.floor(Date.now() / 1000);

    if (header.alg !== "RS256" || !header.kid) return false;
    if (payload.aud !== FIREBASE_PROJECT_ID) return false;
    if (payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`)
      return false;
    if (
      !payload.sub ||
      typeof payload.exp !== "number" ||
      payload.exp < nowSec - 30
    )
      return false;

    const certs = await getGoogleCerts();
    const certPem = certs[header.kid];
    if (!certPem) return false;

    const verifier = createVerify("RSA-SHA256");
    verifier.update(`${parts[0]}.${parts[1]}`);
    verifier.end();
    const validSig = verifier.verify(certPem, b64UrlDecode(parts[2]));
    if (!validSig) return false;

    const email = String(payload.email || "").toLowerCase();
    return (
      payload.email_verified === true &&
      (payload.admin === true || OWNER_ADMIN_EMAILS.has(email))
    );
  } catch {
    return false;
  }
}

function buildHourlySeries(now) {
  const series = [];
  for (let i = 23; i >= 0; i -= 1) {
    const slotTs = now - i * 3_600_000;
    const key = hourKey(slotTs);
    series.push({
      hour: `${key.slice(11)}:00`,
      views: store.hourly.get(key) || 0,
    });
  }
  return series;
}

function buildAdminPayload(now = Date.now()) {
  prunePresence(now);
  const today = dayKey(now);
  const todayBucket = store.daily.get(today);

  const liveViewers = Array.from(store.presence.values())
    .sort((a, b) => b.lastSeen - a.lastSeen)
    .slice(0, 50)
    .map((s) => ({
      ...s,
      agoSeconds: Math.max(0, Math.round((now - s.lastSeen) / 1000)),
    }));

  const publicLiveCount = liveViewers.filter((s) => !s.isAdminRoute).length;

  const topPages = Array.from(store.pages.entries())
    .map(([key, value]) => ({ key, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 12);

  const topCountries = Array.from(store.countries.values())
    .filter((c) => c.views > 0)
    .sort((a, b) => b.views - a.views)
    .slice(0, 12);

  const topCities = Array.from(store.cities.values())
    .sort((a, b) => b.views - a.views)
    .slice(0, 12);

  const topIps = Array.from(store.ips.values())
    .sort((a, b) => b.views - a.views || b.lastSeen - a.lastSeen)
    .slice(0, 15);

  const browsers = Array.from(store.browsers.entries())
    .map(([key, value]) => ({ key, value }))
    .sort((a, b) => b.value - a.value);

  const osList = Array.from(store.os.entries())
    .map(([key, value]) => ({ key, value }))
    .sort((a, b) => b.value - a.value);

  const devices = Array.from(store.devices.entries())
    .map(([key, value]) => ({ key, value }))
    .sort((a, b) => b.value - a.value);

  const referrers = Array.from(store.referrers.entries())
    .map(([key, value]) => ({ key, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 12);

  return {
    ok: true,
    mode: "admin-verified",
    bootedAt: store.bootedAt,
    serverTime: new Date(now).toISOString(),
    onlineNow: liveViewers.length,
    publicOnlineNow: publicLiveCount,
    totals: {
      totalViews: store.totalViews,
      todayViews: todayBucket ? todayBucket.views : 0,
      uniqueVisitors: store.uniqueSet.size,
      todayUnique: todayBucket ? todayBucket.uv.size : 0,
      countriesCount: Array.from(store.countries.keys()).filter(
        (c) => c !== "XX",
      ).length,
      mobileViews: store.devices.get("mobile") || 0,
      desktopViews: store.devices.get("desktop") || 0,
      tabletViews: store.devices.get("tablet") || 0,
    },
    hourlySeries: buildHourlySeries(now),
    liveViewers,
    topPages,
    topCountries,
    topCities,
    topIps,
    browsers,
    osList,
    devices,
    referrers,
    recentVisits: store.recentVisits.slice(0, 80),
  };
}

function setCorsHeaders(req, res) {
  const origin = headerValue(req.headers, "origin");
  if (
    origin &&
    (ALLOWED_ORIGIN_EXACT.has(origin) ||
      origin.endsWith(".vercel.app") ||
      origin.endsWith(".e2b.app"))
  ) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  } else {
    res.setHeader("Access-Control-Allow-Origin", "https://teknoryn.web.app");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization, X-Teknoryn-Dev-Admin",
  );
  res.setHeader("Cache-Control", "no-store, max-age=0");
}

export default async function handler(req, res) {
  setCorsHeaders(req, res);

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  const now = Date.now();
  const ip = extractClientIp(req.headers, req.socket?.remoteAddress);
  const uaInfo = parseUserAgent(headerValue(req.headers, "user-agent"));

  if (req.method === "POST") {
    let body = req.body;
    if (typeof body === "string") {
      try {
        body = JSON.parse(body);
      } catch {
        body = {};
      }
    }
    if (!body || typeof body !== "object") body = {};

    // Admin actions: sync historical visits after serverless cold start OR send live diagnostic test hit
    if (body.action === "sync" || body.action === "test_ping") {
      const isAdmin = await verifyAdminJwt(
        headerValue(req.headers, "authorization"),
        req.headers,
      );
      if (!isAdmin) {
        return res
          .status(403)
          .json({ ok: false, error: "Admin authorization required" });
      }

      if (body.action === "sync" && Array.isArray(body.visits)) {
        for (const v of body.visits.slice(0, 150).reverse()) {
          if (!v || typeof v !== "object" || !validAnyPath(v.path)) continue;
          ingestVisit({
            id: typeof v.id === "string" ? v.id.slice(0, 96) : undefined,
            ts: typeof v.ts === "number" && v.ts > 0 ? v.ts : now,
            type: "page",
            path: v.path,
            vid: String(v.vid || v.token || "restored_vid"),
            token: String(v.token || v.vid || "restored_tok"),
            ip: String(v.ip || "127.0.0.1").slice(0, 64),
            geo: {
              country: String(v.country || "XX").slice(0, 2),
              countryName: String(v.countryName || "Unknown").slice(0, 60),
              region: String(v.region || "").slice(0, 40),
              city: String(v.city || "").slice(0, 60),
              timezone: String(v.timezone || "").slice(0, 60),
            },
            uaInfo: {
              browser: String(v.browser || "Other").slice(0, 30),
              os: String(v.os || "Other").slice(0, 30),
              device: v.device || "desktop",
            },
            deviceOverride: v.device,
            referrer: String(v.referrer || "Direct").slice(0, 50),
            language: String(v.language || ""),
            screen: String(v.screen || ""),
            isNew: Boolean(v.isNew),
          });
        }
        return res.status(200).json(buildAdminPayload(now));
      }

      if (body.action === "test_ping") {
        const geo = extractGeo(req.headers, body.tz);
        ingestVisit({
          ts: now,
          type: "page",
          path: validAnyPath(body.path) ? body.path : "/",
          vid: validToken(body.vid) ? body.vid : `admin_${now.toString(36)}`,
          token: validToken(body.token)
            ? body.token
            : `admin_${now.toString(36)}`,
          ip,
          geo,
          uaInfo,
          deviceOverride: body.device,
          referrer: "Admin Live Test",
          language: body.language || "",
          screen: body.screen || "",
          isNew: false,
          forceCount: true,
        });
        return res.status(200).json(buildAdminPayload(now));
      }
    }

    if (!checkRateLimit(ip, now)) {
      return res.status(202).json({ ok: true, throttled: true });
    }

    const path =
      typeof body.path === "string"
        ? body.path.split("?")[0].split("#")[0].trim()
        : "/";
    if (!validAnyPath(path)) {
      return res.status(400).json({ ok: false, error: "Invalid path" });
    }

    const type = body.type === "heartbeat" ? "heartbeat" : "page";
    const geo = extractGeo(req.headers, body.tz);
    const referrer = parseReferrer(
      body.referrer || headerValue(req.headers, "referer"),
    );

    const result = ingestVisit({
      ts: now,
      type,
      path,
      vid: String(body.vid || ""),
      token: String(body.token || ""),
      ip,
      geo,
      uaInfo,
      deviceOverride: body.device,
      referrer,
      language: body.language,
      screen: body.screen,
      isNew: body.isNew,
    });

    return res.status(200).json({
      ok: true,
      recorded: result.recorded,
      onlineNow: store.presence.size,
      totalViews: store.totalViews,
    });
  }

  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const query = req.query || {};
  const trackPath = typeof query.track === "string" ? query.track.trim() : "";

  if (trackPath && validAnyPath(trackPath) && checkRateLimit(ip, now)) {
    const geo = extractGeo(req.headers, query.tz);
    const referrer = parseReferrer(
      query.ref || headerValue(req.headers, "referer"),
    );
    ingestVisit({
      ts: now,
      type: query.type === "heartbeat" ? "heartbeat" : "page",
      path: trackPath,
      vid: String(query.vid || query.token || ""),
      token: String(query.token || ""),
      ip,
      geo,
      uaInfo,
      deviceOverride: query.device,
      referrer,
    });
  }

  if (query.view === "admin") {
    const isAdmin = await verifyAdminJwt(
      headerValue(req.headers, "authorization"),
      req.headers,
    );
    if (!isAdmin) {
      return res.status(401).json({
        ok: false,
        error:
          "Verified Firebase Admin session required for full IP/Geo telemetry.",
      });
    }
    return res.status(200).json(buildAdminPayload(now));
  }

  prunePresence(now);
  const publicEvents = store.recentVisits
    .slice(0, MAX_PUBLIC_EVENTS)
    .map((v) => ({
      path: v.path,
      device: v.device,
      token: v.token,
      createdAt: v.createdAt,
    }));

  return res.status(200).json({
    ok: true,
    canonicalDomain: "https://teknoryn.web.app",
    privacyScope: "anonymous-route-and-device-only",
    onlineNow: store.presence.size,
    totalViews: store.totalViews,
    count: publicEvents.length,
    events: publicEvents,
  });
}
