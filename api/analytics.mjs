/**
 * Vercel Serverless Function — /api/analytics
 *
 * Privacy-first bounded public route telemetry for TEKNORYN TECHNOLOGIES
 * (`https://teknoryn.web.app`). Stores up to 50 recent anonymous public route
 * views in memory (route path + coarse device class + random session token).
 * Never logs or persists IP addresses, cookies, user agents, or personal data.
 */

const ALLOWED_ORIGINS = new Set([
  "https://teknoryn.web.app",
  "https://teknoryn.firebaseapp.com",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
]);

const MAX_EVENTS = 50;
const MIN_INTERVAL_MS = 15_000;

/** @type {{ path: string; device: "desktop" | "mobile" | "tablet" | "unknown"; token: string; createdAt: string }[]} */
const recentEvents = [];
/** @type {Map<string, number>} */
const tokenTimestamps = new Map();

function validPath(path) {
  return (
    typeof path === "string" &&
    path.length >= 1 &&
    path.length <= 200 &&
    path.startsWith("/") &&
    !path.includes("?") &&
    !path.includes("#") &&
    !/^https?:\/\//i.test(path) &&
    !["/portal", "/admin", "/start-project", "/ai-help", "/api"].some(
      (prefix) => path === prefix || path.startsWith(`${prefix}/`),
    )
  );
}

function validDevice(device) {
  return (
    device === "desktop" ||
    device === "mobile" ||
    device === "tablet" ||
    device === "unknown"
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

export default function handler(req, res) {
  const origin = req.headers?.origin || "";
  if (ALLOWED_ORIGINS.has(origin) || origin.endsWith(".e2b.app")) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  } else {
    res.setHeader("Access-Control-Allow-Origin", "https://teknoryn.web.app");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const query = req.query || {};
  const trackPath = typeof query.track === "string" ? query.track.trim() : "";

  if (trackPath) {
    const device = validDevice(query.device) ? query.device : "unknown";
    const token = typeof query.token === "string" ? query.token.trim() : "";

    if (validPath(trackPath) && validToken(token)) {
      const now = Date.now();
      const prev = tokenTimestamps.get(token) || 0;
      if (now - prev >= MIN_INTERVAL_MS) {
        tokenTimestamps.set(token, now);
        if (tokenTimestamps.size > 500) {
          const oldestKey = tokenTimestamps.keys().next().value;
          if (oldestKey) tokenTimestamps.delete(oldestKey);
        }
        recentEvents.unshift({
          path: trackPath,
          device,
          token,
          createdAt: new Date(now).toISOString(),
        });
        if (recentEvents.length > MAX_EVENTS) {
          recentEvents.length = MAX_EVENTS;
        }
      }
    }
  }

  return res.status(200).json({
    ok: true,
    canonicalDomain: "https://teknoryn.web.app",
    privacyScope: "anonymous-route-and-device-only",
    count: recentEvents.length,
    events: recentEvents,
  });
}
