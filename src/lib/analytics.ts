import {
  doc,
  serverTimestamp,
  writeBatch,
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  type Firestore,
} from "firebase/firestore";

/**
 * First-party analytics & live viewer telemetry types and helpers.
 *
 * - Browser-to-Firestore `pageViews` keeps strict 4-field anonymous schema
 *   (`path`, `device`, `token`, `createdAt`) matching `firebase/firestore.rules`.
 * - Server-assisted `/api/analytics` enriches live sessions and visits on the
 *   edge (`x-vercel-ip-*`, `x-forwarded-for`, `user-agent`) for verified Admin
 *   inspection only.
 */

export const analyticsLimits = {
  pathMax: 200,
  deviceMax: 40,
  tokenMax: 64,
  minIntervalMs: 30_000,
} as const;

export type AnalyticsDevice = "desktop" | "mobile" | "tablet" | "unknown";

export type AnalyticsEvent = {
  path: string;
  device: AnalyticsDevice;
  token: string;
  createdAt: unknown;
};

export type LiveViewerSession = {
  vid: string;
  ip: string;
  country: string;
  countryName: string;
  city: string;
  region: string;
  timezone?: string;
  browser: string;
  os: string;
  device: AnalyticsDevice;
  path: string;
  referrer: string;
  isAdminRoute?: boolean;
  startedAt: number;
  lastSeen: number;
  agoSeconds: number;
};

export type TrafficVisitRow = {
  id: string;
  ts: number;
  createdAt: string;
  path: string;
  vid: string;
  token: string;
  ip: string;
  maskedIp: string;
  country: string;
  countryName: string;
  region: string;
  city: string;
  timezone: string;
  browser: string;
  os: string;
  device: AnalyticsDevice;
  referrer: string;
  language: string;
  screen: string;
  isNew: boolean;
};

export type IpSummaryRow = {
  ip: string;
  views: number;
  country: string;
  countryName: string;
  city: string;
  region: string;
  browser: string;
  os: string;
  device: AnalyticsDevice;
  lastPath: string;
  lastSeen: number;
};

export type AdminTrafficPayload = {
  ok: boolean;
  mode: string;
  bootedAt: number;
  serverTime: string;
  onlineNow: number;
  publicOnlineNow: number;
  totals: {
    totalViews: number;
    todayViews: number;
    uniqueVisitors: number;
    todayUnique: number;
    countriesCount: number;
    mobileViews: number;
    desktopViews: number;
    tabletViews: number;
  };
  hourlySeries: { hour: string; views: number }[];
  liveViewers: LiveViewerSession[];
  topPages: { key: string; value: number }[];
  topCountries: { code: string; name: string; views: number }[];
  topCities: { label: string; city: string; country: string; views: number }[];
  topIps: IpSummaryRow[];
  browsers: { key: string; value: number }[];
  osList: { key: string; value: number }[];
  devices: { key: string; value: number }[];
  referrers: { key: string; value: number }[];
  recentVisits: TrafficVisitRow[];
};

const PRIVATE_PREFIXES = [
  "/portal",
  "/admin",
  "/start-project",
  "/ai-help",
  "/api",
] as const;

export function countryFlag(code: string): string {
  const upper = (code || "").trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper) || upper === "XX") return "🌍";
  const base = 0x1f1e6;
  return String.fromCodePoint(
    base + (upper.charCodeAt(0) - 65),
    base + (upper.charCodeAt(1) - 65),
  );
}

export function deviceFromUserAgent(ua: string): AnalyticsDevice {
  const value = ua || "";
  if (/iPad|Tablet/i.test(value)) return "tablet";
  if (/Mobi|Android|iPhone/i.test(value)) return "mobile";
  if (value) return "desktop";
  return "unknown";
}

/** Validate a path for analytics: a site-relative path, no query/hash. */
export function validAnalyticsPath(path: string): boolean {
  if (!path || path.length > analyticsLimits.pathMax) return false;
  if (!path.startsWith("/")) return false;
  if (path.includes("?") || path.includes("#")) return false;
  if (/^https?:\/\//i.test(path)) return false;
  return true;
}

/** Public indexable routes only — private/auth/intake routes are never tracked as public pageViews. */
export function isPublicTrackablePath(path: string): boolean {
  if (!validAnalyticsPath(path)) return false;
  return !PRIVATE_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );
}

export function validAnalyticsToken(token: string): boolean {
  return (
    typeof token === "string" &&
    token.length >= 8 &&
    token.length <= analyticsLimits.tokenMax &&
    /^[A-Za-z0-9_-]+$/.test(token)
  );
}

export function validAnalyticsEvent(value: unknown): value is AnalyticsEvent {
  if (typeof value !== "object" || value === null) return false;
  const data = value as Record<string, unknown>;
  return (
    typeof data.path === "string" &&
    validAnalyticsPath(data.path) &&
    (data.device === "desktop" ||
      data.device === "mobile" ||
      data.device === "tablet" ||
      data.device === "unknown") &&
    validAnalyticsToken(String(data.token))
  );
}

/** Build a random client token for session/visitor IDs (no personal data). */
export function newClientToken(): string {
  const rand =
    typeof crypto !== "undefined" && "getRandomValues" in crypto
      ? Array.from(crypto.getRandomValues(new Uint8Array(24)))
          .map((b) => b.toString(36).padStart(2, "0"))
          .join("")
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 18)}`;
  return rand.slice(0, analyticsLimits.tokenMax);
}

/**
 * Record one public page view into top-level `pageViews/{eventId}` with
 * per-token rate limit in `analyticsLimits/{token}`.
 */
export async function recordPageView(
  db: Firestore,
  path: string,
  device: AnalyticsDevice,
  token: string,
): Promise<boolean> {
  if (!isPublicTrackablePath(path) || !validAnalyticsToken(token)) return false;
  const eventId = `${token}-${Date.now().toString(36)}`;
  const batch = writeBatch(db);
  batch.set(doc(db, "pageViews", eventId), {
    path,
    device,
    token,
    createdAt: serverTimestamp(),
  });
  batch.set(doc(db, "analyticsLimits", token), {
    lastId: eventId,
    createdAt: serverTimestamp(),
  });
  await batch.commit();
  return true;
}

/** Admin: read the latest bounded page views from `pageViews`. */
export async function readLatestPageViews(
  db: Firestore,
  max = 50,
): Promise<AnalyticsEvent[]> {
  const snap = await getDocs(
    query(
      collection(db, "pageViews"),
      orderBy("createdAt", "desc"),
      limit(max),
    ),
  );
  return snap.docs
    .filter((d) => validAnalyticsEvent(d.data()))
    .map((d) => d.data() as AnalyticsEvent);
}
