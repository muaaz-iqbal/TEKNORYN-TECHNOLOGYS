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
 * Public analytics — bounded page-view tracking.
 *
 * HONEST SCOPE: this records only a page path, a server timestamp, a coarse
 * device class derived from the user agent, and a random client token used for
 * rate limiting. It never records IP addresses, exact locations, personal data
 * or any content. Events are created by the public site and read only by
 * verified administrators. The rate limit is a basic anti-spam control, not
 * complete abuse protection.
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

/** Build a random client token for rate limiting (no personal data). */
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
 * Record one page view. Uses a server timestamp and a per-token rate limit
 * document. Returns true if the event was accepted by Firestore.
 */
export async function recordPageView(
  db: Firestore,
  path: string,
  device: AnalyticsDevice,
  token: string,
): Promise<boolean> {
  if (!validAnalyticsPath(path) || !validAnalyticsToken(token)) return false;
  const eventId = `${token}-${Date.now().toString(36)}`;
  const batch = writeBatch(db);
  batch.set(doc(db, "analytics", "pageViews", eventId), {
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

/** Admin: read the latest page views (bounded). */
export async function readLatestPageViews(
  db: Firestore,
  max = 50,
): Promise<AnalyticsEvent[]> {
  const snap = await getDocs(
    query(
      collection(db, "analytics", "pageViews"),
      orderBy("createdAt", "desc"),
      limit(max),
    ),
  );
  return snap.docs
    .filter((d) => validAnalyticsEvent(d.data()))
    .map((d) => d.data() as AnalyticsEvent);
}
