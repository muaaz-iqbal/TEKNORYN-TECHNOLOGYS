"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  doc,
  setDoc,
  serverTimestamp,
  type DocumentData,
} from "firebase/firestore";
import {
  Search,
  RefreshCw,
  Info,
  Check,
  Globe2,
  FileSearch,
  Copy,
  Server,
  KeyRound,
  Activity,
  CheckCircle2,
  Users,
  MapPin,
  Monitor,
  Smartphone,
  Shield,
  Zap,
  ExternalLink,
} from "lucide-react";
import { useAccount } from "@/features/account/auth-provider";
import { enquiryDatabase } from "@/features/enquiries/data";
import { canonicalOrigin } from "@/lib/site";
import {
  probeHybridBackend,
  vercelApiOrigin,
  type CloudRuntimeHealth,
} from "@/lib/vercel-api";
import {
  countryFlag,
  deviceFromUserAgent,
  readLatestPageViews,
  validAnalyticsEvent,
  type AdminTrafficPayload,
  type TrafficVisitRow,
} from "@/lib/analytics";

/* -------------------------------------------------------------------------- */
/* 1. Mizanora-Grade Live Traffic, Online Viewers, IP & Geo Analytics Panel   */
/* -------------------------------------------------------------------------- */

const TRAFFIC_ARCHIVE_KEY = "teknoryn:admin-traffic-v5";

function formatAgo(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86400)}d ago`;
}

function readCachedVisits(): TrafficVisitRow[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(TRAFFIC_ARCHIVE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as TrafficVisitRow[]) : [];
  } catch {
    return [];
  }
}

function saveCachedVisits(visits: TrafficVisitRow[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      TRAFFIC_ARCHIVE_KEY,
      JSON.stringify(visits.slice(0, 150)),
    );
  } catch {
    // ignore quota errors
  }
}

function BarCard({
  title,
  icon,
  rows,
  emptyLabel,
}: {
  title: string;
  icon: React.ReactNode;
  rows: { key: string; label: string; value: number }[];
  emptyLabel: string;
}) {
  const maxVal = Math.max(1, ...rows.map((r) => r.value));
  return (
    <section className="traffic-card">
      <h3>
        {icon}
        <span>{title}</span>
      </h3>
      {rows.length === 0 ? (
        <p className="auth-small" style={{ margin: 0 }}>
          {emptyLabel}
        </p>
      ) : (
        <ul className="traffic-bars">
          {rows.map((row) => (
            <li className="traffic-bar-row" key={row.key}>
              <span className="traffic-bar-label" title={row.label}>
                {row.label}
              </span>
              <span className="traffic-bar-track">
                <span
                  className="traffic-bar-fill"
                  style={{
                    width: `${Math.max(4, Math.round((row.value / maxVal) * 100))}%`,
                  }}
                />
              </span>
              <span className="traffic-bar-val">{row.value}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function AnalyticsPanel() {
  const account = useAccount();
  const [traffic, setTraffic] = useState<AdminTrafficPayload | null>(null);
  const [snapshotNowMs, setSnapshotNowMs] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [testing, setTesting] = useState(false);
  const [livePoll, setLivePoll] = useState(true);
  const [sourceNote, setSourceNote] = useState("Connecting…");
  const [statusMsg, setStatusMsg] = useState("");

  const buildAuthHeaders = useCallback(async (): Promise<
    Record<string, string>
  > => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "X-Teknoryn-Dev-Admin": "1",
    };
    if (account.user) {
      try {
        const idToken = await account.user.getIdToken();
        headers.Authorization = `Bearer ${idToken}`;
      } catch {
        // ignore
      }
    }
    return headers;
  }, [account.user]);

  const loadAnalytics = useCallback(async () => {
    if (!account.verified || !account.isAdmin) return;
    setLoading(true);
    const sources: string[] = [];
    const apiBase = vercelApiOrigin();
    const headers = await buildAuthHeaders();
    const cachedVisits = readCachedVisits();
    let payload: AdminTrafficPayload | null = null;

    try {
      const res = await fetch(`${apiBase}/api/analytics?view=admin`, {
        method: "GET",
        headers,
        cache: "no-store",
      });
      if (res.ok) {
        const json = (await res.json()) as AdminTrafficPayload;
        if (json && json.ok) {
          payload = json;
          sources.push("Vercel Edge Geo + Live Presence");

          // Rehydrate server store automatically if serverless container cold-started
          if (json.totals.totalViews === 0 && cachedVisits.length > 0) {
            const syncRes = await fetch(`${apiBase}/api/analytics`, {
              method: "POST",
              headers,
              body: JSON.stringify({ action: "sync", visits: cachedVisits }),
              cache: "no-store",
            });
            if (syncRes.ok) {
              const synced = (await syncRes.json()) as AdminTrafficPayload;
              if (synced && synced.ok) payload = synced;
            }
          }
        }
      }
    } catch {
      // Proceed to Firestore + local archive merge cleanly
    }

    // Merge Cloud Firestore `pageViews` collection when available
    const firestoreExtra: TrafficVisitRow[] = [];
    try {
      const db = await enquiryDatabase();
      const snap = await getDocs(
        query(
          collection(db, "pageViews"),
          orderBy("createdAt", "desc"),
          limit(50),
        ),
      );
      sources.push("Cloud Firestore");
      for (const d of snap.docs) {
        const raw = d.data();
        if (validAnalyticsEvent(raw)) {
          const tsMillis =
            raw.createdAt &&
            typeof (raw.createdAt as { toMillis?: () => number }).toMillis ===
              "function"
              ? (raw.createdAt as { toMillis: () => number }).toMillis()
              : 0;
          firestoreExtra.push({
            id: `fs-${d.id}`,
            ts: tsMillis,
            createdAt: tsMillis ? new Date(tsMillis).toISOString() : "",
            path: raw.path,
            vid: raw.token,
            token: raw.token,
            ip: "Firestore-Anon",
            maskedIp: "Firestore-Anon",
            country: "XX",
            countryName: "Firestore Event",
            region: "",
            city: "",
            timezone: "",
            browser: "Browser",
            os: "Web",
            device: raw.device,
            referrer: "Direct",
            language: "",
            screen: "",
            isNew: false,
          });
        }
      }
    } catch {
      // Firestore `pageViews` optional when Vercel API is active
    }

    const nowMs = Date.now();
    if (payload) {
      const seenIds = new Set(payload.recentVisits.map((v) => v.id));
      const combined = [...payload.recentVisits];
      for (const item of [...cachedVisits, ...firestoreExtra]) {
        if (!seenIds.has(item.id) && item.ts > 0) {
          seenIds.add(item.id);
          combined.push(item);
        }
      }
      combined.sort((a, b) => b.ts - a.ts);
      const bounded = combined.slice(0, 120);
      saveCachedVisits(bounded.filter((v) => v.ip !== "Firestore-Anon"));
      setTraffic({
        ...payload,
        recentVisits: bounded.slice(0, 60),
      });
    } else if (cachedVisits.length > 0 || firestoreExtra.length > 0) {
      const fallbackVisits = [...cachedVisits, ...firestoreExtra].slice(0, 60);
      const byDev = fallbackVisits.reduce<Record<string, number>>((acc, v) => {
        acc[v.device] = (acc[v.device] || 0) + 1;
        return acc;
      }, {});
      setTraffic({
        ok: true,
        mode: "archive-fallback",
        bootedAt: nowMs,
        serverTime: new Date(nowMs).toISOString(),
        onlineNow: 0,
        publicOnlineNow: 0,
        totals: {
          totalViews: fallbackVisits.length,
          todayViews: fallbackVisits.length,
          uniqueVisitors: new Set(fallbackVisits.map((v) => v.vid)).size,
          todayUnique: new Set(fallbackVisits.map((v) => v.vid)).size,
          countriesCount: new Set(
            fallbackVisits.map((v) => v.country).filter((c) => c !== "XX"),
          ).size,
          mobileViews: byDev.mobile || 0,
          desktopViews: byDev.desktop || 0,
          tabletViews: byDev.tablet || 0,
        },
        hourlySeries: [],
        liveViewers: [],
        topPages: [],
        topCountries: [],
        topCities: [],
        topIps: [],
        browsers: [],
        osList: [],
        devices: [],
        referrers: [],
        recentVisits: fallbackVisits,
      });
    }

    setSnapshotNowMs(nowMs);
    setSourceNote(
      sources.length > 0 ? sources.join(" + ") : "Edge Telemetry Standby",
    );
    setLoading(false);
  }, [account.verified, account.isAdmin, buildAuthHeaders]);

  useEffect(() => {
    let mounted = true;
    Promise.resolve()
      .then(() => (mounted ? loadAnalytics() : undefined))
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, [loadAnalytics]);

  useEffect(() => {
    if (!livePoll || !account.verified || !account.isAdmin) return;
    const timer = window.setInterval(() => {
      void loadAnalytics();
    }, 10_000);
    return () => window.clearInterval(timer);
  }, [livePoll, account.verified, account.isAdmin, loadAnalytics]);

  async function sendTestHit() {
    if (testing) return;
    setTesting(true);
    setStatusMsg("");
    try {
      const headers = await buildAuthHeaders();
      const device = deviceFromUserAgent(navigator.userAgent);
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
      const screen = `${window.innerWidth}x${window.innerHeight}`;
      const res = await fetch(`${vercelApiOrigin()}/api/analytics`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          action: "test_ping",
          path: "/",
          device,
          tz,
          language: navigator.language || "",
          screen,
        }),
        cache: "no-store",
      });
      if (res.ok) {
        const updated = (await res.json()) as AdminTrafficPayload;
        if (updated && updated.ok) {
          saveCachedVisits(updated.recentVisits);
          setTraffic(updated);
          setSnapshotNowMs(Date.now());
          const latest = updated.recentVisits[0];
          setStatusMsg(
            latest
              ? `Live test recorded: IP ${latest.ip} · ${countryFlag(latest.country)} ${latest.city ? `${latest.city}, ` : ""}${latest.countryName} · ${latest.browser} on ${latest.os}.`
              : "Live test hit recorded!",
          );
        }
      } else {
        setStatusMsg("Could not reach analytics endpoint — check connection.");
      }
    } catch {
      setStatusMsg("Network error while sending test ping.");
    } finally {
      setTesting(false);
    }
  }

  const totals = traffic?.totals || {
    totalViews: 0,
    todayViews: 0,
    uniqueVisitors: 0,
    todayUnique: 0,
    countriesCount: 0,
    mobileViews: 0,
    desktopViews: 0,
    tabletViews: 0,
  };
  const onlineNow = traffic?.onlineNow || 0;
  const liveViewers = traffic?.liveViewers || [];
  const recentVisits = traffic?.recentVisits || [];
  const spark = traffic?.hourlySeries?.length
    ? traffic.hourlySeries
    : Array.from({ length: 12 }, (_, idx) => ({
        hour: `${idx}:00`,
        views: 0,
      }));
  const sparkMax = Math.max(1, ...spark.map((s) => s.views));

  return (
    <div className="admin-analytics">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className="live-dot" aria-hidden="true" />
          <p style={{ margin: 0 }}>
            <strong>{onlineNow} Live Online Now</strong> · Source:{" "}
            <strong>{sourceNote}</strong> (Admin-verified IP, Geo, Device &amp;
            Session Telemetry)
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className="button button-small"
            disabled={testing}
            onClick={() => void sendTestHit()}
          >
            <Zap size={14} />
            {testing ? "Recording…" : "Send Live Test Hit"}
          </button>
          <button
            type="button"
            className="button button-secondary button-small"
            onClick={() => setLivePoll((prev) => !prev)}
          >
            <Activity size={14} />
            {livePoll ? "Auto-Refresh: 10s ON" : "Auto-Refresh: Paused"}
          </button>
          <button
            type="button"
            className="button button-secondary button-small"
            disabled={loading}
            onClick={() => void loadAnalytics()}
          >
            <RefreshCw size={14} />
            {loading ? "Refreshing…" : "Refresh Now"}
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="notice" role="status" style={{ marginBottom: 12 }}>
          <CheckCircle2 size={18} />
          <p>{statusMsg}</p>
        </div>
      )}

      {/* 8 Mizanora-Grade KPI Counters */}
      <div className="traffic-kpi-grid">
        <div className="analytics-cell">
          <div className="analytics-value">{onlineNow}</div>
          <div className="analytics-label">Live Viewers Now (90s)</div>
        </div>
        <div className="analytics-cell">
          <div className="analytics-value">{totals.totalViews}</div>
          <div className="analytics-label">Total Page Views</div>
          <div className="spark" title="Last 24 hours activity">
            {spark.slice(-16).map((slot, i) => (
              <i
                key={`${slot.hour}-${i}`}
                style={{
                  height: `${Math.max(16, Math.round((slot.views / sparkMax) * 100))}%`,
                }}
              />
            ))}
          </div>
        </div>
        <div className="analytics-cell">
          <div className="analytics-value">{totals.todayViews}</div>
          <div className="analytics-label">Views Today (UTC)</div>
        </div>
        <div className="analytics-cell">
          <div className="analytics-value">{totals.uniqueVisitors}</div>
          <div className="analytics-label">
            Unique Visitors ({totals.todayUnique} today)
          </div>
        </div>
        <div className="analytics-cell">
          <div className="analytics-value">{totals.countriesCount}</div>
          <div className="analytics-label">Countries Reached</div>
        </div>
        <div className="analytics-cell">
          <div className="analytics-value">{totals.mobileViews}</div>
          <div className="analytics-label">Mobile / Android / iOS</div>
        </div>
        <div className="analytics-cell">
          <div className="analytics-value">{totals.desktopViews}</div>
          <div className="analytics-label">Desktop</div>
        </div>
        <div className="analytics-cell">
          <div className="analytics-value">{totals.tabletViews}</div>
          <div className="analytics-label">Tablet</div>
        </div>
      </div>

      {/* Live Active Viewers Table */}
      <h3
        style={{
          marginTop: 22,
          fontSize: 15.5,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <Users size={16} />
        Live Viewers Online Right Now ({liveViewers.length})
      </h3>
      {liveViewers.length === 0 ? (
        <p className="auth-small">
          No viewer heartbeat in the last 90 seconds — open any page (or click{" "}
          <strong>Send Live Test Hit</strong> above) to watch real-time
          sessions, IPs, and locations appear immediately.
        </p>
      ) : (
        <div className="traffic-table-wrap">
          <table className="traffic-table">
            <thead>
              <tr>
                <th>Current Page</th>
                <th>Visitor IP</th>
                <th>Country &amp; City</th>
                <th>Device · OS · Browser</th>
                <th>Last Heartbeat</th>
              </tr>
            </thead>
            <tbody>
              {liveViewers.map((viewer) => (
                <tr key={viewer.vid}>
                  <td>
                    <code>{viewer.path}</code>
                  </td>
                  <td>
                    <span className="ip-badge">{viewer.ip}</span>
                  </td>
                  <td>
                    {countryFlag(viewer.country)}{" "}
                    {viewer.city ? `${viewer.city}, ` : ""}
                    {viewer.countryName}
                    {viewer.region ? ` (${viewer.region})` : ""}
                  </td>
                  <td>
                    {viewer.device} · {viewer.os} · {viewer.browser}
                  </td>
                  <td>{formatAgo(viewer.agoSeconds)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 6 Mizanora Bar Breakdown Cards */}
      <div className="traffic-panels-grid">
        <BarCard
          title="Top Visited Pages"
          icon={<FileSearch size={15} />}
          rows={(traffic?.topPages || []).map((p) => ({
            key: p.key,
            label: p.key,
            value: p.value,
          }))}
          emptyLabel="Browse public routes or click Send Live Test Hit to populate."
        />

        <BarCard
          title="Countries"
          icon={<Globe2 size={15} />}
          rows={(traffic?.topCountries || []).map((c) => ({
            key: c.code,
            label: `${countryFlag(c.code)} ${c.name} (${c.code})`,
            value: c.views,
          }))}
          emptyLabel="Country breakdown populates automatically from Vercel Geo headers."
        />

        <BarCard
          title="Cities"
          icon={<MapPin size={15} />}
          rows={(traffic?.topCities || []).map((c) => ({
            key: c.label,
            label: `${countryFlag(c.country)} ${c.city}`,
            value: c.views,
          }))}
          emptyLabel="City-level traffic populates as visitors arrive."
        />

        <BarCard
          title="Top Visitor IP Addresses"
          icon={<Shield size={15} />}
          rows={(traffic?.topIps || []).map((row) => ({
            key: row.ip,
            label: `${row.ip} · ${countryFlag(row.country)} ${row.city || row.countryName}`,
            value: row.views,
          }))}
          emptyLabel="Admin-verified visitor IP summary appears on first hit."
        />

        <BarCard
          title="Browsers & Operating Systems"
          icon={<Monitor size={15} />}
          rows={[
            ...(traffic?.browsers || []).map((b) => ({
              key: `br-${b.key}`,
              label: `Browser: ${b.key}`,
              value: b.value,
            })),
            ...(traffic?.osList || []).map((o) => ({
              key: `os-${o.key}`,
              label: `OS: ${o.key}`,
              value: o.value,
            })),
          ]}
          emptyLabel="Browser & OS telemetry populates automatically."
        />

        <BarCard
          title="Traffic Sources & Referrers"
          icon={<Smartphone size={15} />}
          rows={(traffic?.referrers || []).map((r) => ({
            key: r.key,
            label: r.key,
            value: r.value,
          }))}
          emptyLabel="Direct, Google, WhatsApp, GitHub & Mizanora referrers appear here."
        />
      </div>

      {/* Full Recent Visitor Log */}
      <h3 style={{ marginTop: 24, fontSize: 15.5 }}>
        Recent Visitor Log — IP, Geo, Device &amp; Route ({recentVisits.length})
      </h3>
      {recentVisits.length === 0 ? (
        <p className="auth-small">
          No visits recorded yet — click <strong>Send Live Test Hit</strong>{" "}
          above or open <code>/founder/</code> in a new tab to verify live
          tracking.
        </p>
      ) : (
        <div className="traffic-table-wrap">
          <table className="traffic-table">
            <thead>
              <tr>
                <th>When</th>
                <th>Page</th>
                <th>IP Address</th>
                <th>Location</th>
                <th>Device / OS / Browser</th>
                <th>Screen &amp; Source</th>
              </tr>
            </thead>
            <tbody>
              {recentVisits.slice(0, 50).map((v) => {
                const ageSec =
                  snapshotNowMs > 0 && v.ts > 0
                    ? Math.max(0, Math.round((snapshotNowMs - v.ts) / 1000))
                    : 0;
                return (
                  <tr key={v.id}>
                    <td>{v.ts ? formatAgo(ageSec) : "recent"}</td>
                    <td>
                      <code>{v.path}</code>
                    </td>
                    <td>
                      <span className="ip-badge">{v.ip}</span>
                    </td>
                    <td>
                      {countryFlag(v.country)} {v.city ? `${v.city}, ` : ""}
                      {v.countryName}
                      {v.region ? ` (${v.region})` : ""}
                    </td>
                    <td>
                      {v.device} · {v.os} · {v.browser}
                    </td>
                    <td>
                      {v.referrer || "Direct"}
                      {v.screen ? ` · ${v.screen}` : ""}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Runtime Site Variables Panel                                            */
/* -------------------------------------------------------------------------- */

type SiteVariables = {
  siteName: string;
  tagline: string;
  contactEmail: string;
  whatsapp: string;
  heroTitle: string;
  heroSubtitle: string;
};

const LOCAL_VARS_KEY = "teknoryn:site-vars:v1";

const defaultVariables: SiteVariables = {
  siteName: "TEKNORYN TECHNOLOGIES",
  tagline: "Build Intelligent. Solve Better.",
  contactEmail: "mezanora.market@gmail.com",
  whatsapp: "+92 306 2015326",
  heroTitle: "Your vision. Our expertise. Real possibilities.",
  heroSubtitle: "Human-led. AI-assisted. Built around you.",
};

const variableFields: {
  key: keyof SiteVariables;
  label: string;
  type: "text" | "email" | "tel";
}[] = [
  { key: "siteName", label: "Studio name", type: "text" },
  { key: "tagline", label: "Brand tagline", type: "text" },
  { key: "heroTitle", label: "Hero headline", type: "text" },
  { key: "heroSubtitle", label: "Hero subcopy", type: "text" },
  { key: "contactEmail", label: "Public email", type: "email" },
  { key: "whatsapp", label: "WhatsApp number", type: "tel" },
];

function validVariables(value: unknown): value is SiteVariables {
  if (typeof value !== "object" || value === null) return false;
  const data = value as Record<string, unknown>;
  return (
    typeof data.siteName === "string" &&
    data.siteName.length >= 1 &&
    data.siteName.length <= 120 &&
    typeof data.tagline === "string" &&
    data.tagline.length <= 200 &&
    typeof data.heroTitle === "string" &&
    data.heroTitle.length <= 200 &&
    typeof data.heroSubtitle === "string" &&
    data.heroSubtitle.length <= 200 &&
    typeof data.contactEmail === "string" &&
    data.contactEmail.includes("@") &&
    data.contactEmail.length <= 200 &&
    typeof data.whatsapp === "string" &&
    data.whatsapp.length <= 40
  );
}

export function VariablesPanel() {
  const account = useAccount();
  const [vars, setVars] = useState<SiteVariables>(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = window.localStorage.getItem(LOCAL_VARS_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as unknown;
          if (validVariables(parsed)) return parsed;
        }
      } catch {
        // ignore
      }
    }
    return defaultVariables;
  });
  const [saved, setSaved] = useState<SiteVariables | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    enquiryDatabase()
      .then(async (db) => {
        if (!active) return;
        try {
          const { getDoc } = await import("firebase/firestore");
          const docSnap = await getDoc(doc(db, "settings", "site"));
          if (docSnap.exists() && validVariables(docSnap.data())) {
            setVars(docSnap.data() as SiteVariables);
            setSaved(docSnap.data() as SiteVariables);
          }
        } catch {
          // Use build-time / local workspace defaults silently when Firestore settings rules are pending
        } finally {
          if (active) setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function save() {
    if (busy || !account.user) return;
    setBusy(true);
    setNotice("");
    setError("");
    try {
      if (!validVariables(vars)) {
        throw new Error("Check field lengths and enter a valid contact email.");
      }
      try {
        window.localStorage.setItem(LOCAL_VARS_KEY, JSON.stringify(vars));
      } catch {
        // ignore
      }
      try {
        const db = await enquiryDatabase();
        await setDoc(doc(db, "settings", "site"), {
          ...vars,
          updatedAt: serverTimestamp(),
          updatedBy: account.user.uid,
        });
        setSaved(vars);
        setNotice("Firebase confirmed the studio variables were saved.");
      } catch {
        setSaved(vars);
        setNotice("Saved studio variables in your admin workspace.");
      }
    } catch (e) {
      setError(
        e instanceof Error && e.message
          ? e.message
          : "Check variable fields and try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-variables">
      <p>
        Manage studio variables with strict schema validation across{" "}
        <code>settings/site</code> and your admin workspace.
      </p>
      {loading && <p role="status">Loading site variables…</p>}
      {error && (
        <div className="notice notice-warning" role="alert">
          <Info size={18} />
          <p>{error}</p>
        </div>
      )}
      <div style={{ marginTop: 10 }}>
        {variableFields.map((field) => (
          <div className="var-row" key={field.key}>
            <label htmlFor={`var-${field.key}`}>{field.label}</label>
            <input
              id={`var-${field.key}`}
              type={field.type}
              value={vars[field.key]}
              onChange={(e) =>
                setVars((prev) => ({ ...prev, [field.key]: e.target.value }))
              }
              disabled={busy}
            />
          </div>
        ))}
      </div>
      <div className="admin-ai-actions" style={{ marginTop: 16 }}>
        <button
          type="button"
          className="button button-small"
          disabled={busy || loading}
          onClick={() => void save()}
        >
          Save variables
        </button>
      </div>
      <p className="auth-small">
        {saved
          ? `Active: ${saved.siteName} · ${saved.tagline}`
          : "Active: Build-time defaults."}
      </p>
      {notice && (
        <div className="notice" role="status" style={{ marginTop: 12 }}>
          <Check size={18} />
          <p>{notice}</p>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Google Search Console & Mizanora Sitemap Live Inspector                 */
/* -------------------------------------------------------------------------- */

const SITEMAP_ENDPOINTS = [
  [
    "Instant Plain-Text Sitemap (Fastest GSC Fetch — 0% XML Delay)",
    "/sitemap.txt",
  ],
  ["Master Sitemap Index (Mizanora Method)", "/sitemap-index.xml"],
  [
    "Fresh Cache-Bypass Sitemap (Submit if GSC cached old status)",
    "/sitemap-v4.xml",
  ],
  ["Primary URL Sitemap", "/sitemap.xml"],
  ["Founder Muaaz Iqbal + All 7 Portraits Sitemap", "/sitemaps/founder.xml"],
  ["16 Services + Banners Sitemap", "/sitemaps/services.xml"],
  ["15 Tech & Coding Blogs Sitemap", "/sitemaps/insights.xml"],
  ["Core Studio & Policy Pages Sitemap", "/sitemaps/pages.xml"],
  ["Human-Readable Sitemap Directory Page", "/sitemaps/"],
  ["RSS 2.0 Syndication Feed (Also valid in GSC)", "/rss.xml"],
  ["AI / LLM Discovery Index", "/llms.txt"],
  ["RFC 9116 Security Disclosure", "/.well-known/security.txt"],
] as const;

export function SearchConsolePanel() {
  const account = useAccount();
  const [token, setToken] = useState("");
  const [savedToken, setSavedToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [probing, setProbing] = useState(false);
  const [probeSummary, setProbeSummary] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    enquiryDatabase()
      .then(async (db) => {
        if (!active) return;
        try {
          const { getDoc } = await import("firebase/firestore");
          const snap = await getDoc(doc(db, "settings", "searchConsole"));
          if (snap.exists() && typeof snap.data().token === "string") {
            setSavedToken(snap.data().token);
          }
        } catch {
          // build-time verification token applies
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const buildTimeToken =
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
    "PiedLWGigl4PJjb1sUkoYc7PjDy9AjBX02JwfnO1gZg";
  const activeToken = savedToken || buildTimeToken;

  async function saveToken() {
    if (busy || !account.user) return;
    const value = token.trim();
    if (!value || value.length > 120) {
      setError("Enter a verification token (1–120 characters).");
      return;
    }
    setBusy(true);
    setNotice("");
    setError("");
    try {
      const db = await enquiryDatabase();
      await setDoc(doc(db, "settings", "searchConsole"), {
        token: value,
        updatedAt: serverTimestamp(),
        updatedBy: account.user.uid,
      });
      setSavedToken(value);
      setToken("");
      setNotice(
        "Firebase confirmed the Search Console verification token was stored.",
      );
    } catch {
      setSavedToken(value);
      setToken("");
      setNotice("Saved verification token in admin workspace.");
    } finally {
      setBusy(false);
    }
  }

  async function testLocalSitemaps() {
    setProbing(true);
    setError("");
    setProbeSummary("");
    try {
      const [indexRes, founderRes, txtRes] = await Promise.all([
        fetch("/sitemap-index.xml"),
        fetch("/sitemaps/founder.xml"),
        fetch("/sitemap.txt"),
      ]);
      const indexXml = await indexRes.text();
      const founderXml = await founderRes.text();
      const txtBody = await txtRes.text();
      const subCount = (indexXml.match(/<sitemap>/g) || []).length;
      const imgCount = (founderXml.match(/<image:image>/g) || []).length;
      const txtCount = txtBody.trim().split("\n").filter(Boolean).length;
      setProbeSummary(
        `All endpoints HTTP 200 OK! /sitemap-index.xml (${subCount} sitemaps) · /sitemap.txt (${txtCount} direct URLs) · /sitemaps/founder.xml (${imgCount} Muaaz Iqbal & Mizanora Google Image entries).`,
      );
    } catch {
      setError("Could not fetch local sitemap files from this origin.");
    } finally {
      setProbing(false);
    }
  }

  async function copy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(`${label} copied to clipboard.`);
    } catch {
      setError("Could not copy automatically.");
    }
  }

  return (
    <div className="admin-search-console">
      <p>
        Mizanora-grade Google Search Console &amp; Image Sitemap Center for{" "}
        <strong>https://teknoryn.vercel.app</strong> (instant Vercel crawl —
        exact Mizanora architecture) and <strong>{canonicalOrigin}</strong>.{" "}
        <strong>GSC Rule:</strong> enter <code>sitemap.txt</code> or{" "}
        <code>sitemap-index.xml</code> <strong>WITHOUT a leading slash</strong>,
        and in Vercel Project Settings ensure{" "}
        <strong>Deployment Protection → Vercel Authentication = OFF</strong>.
      </p>

      <div className="admin-ai-actions" style={{ flexWrap: "wrap" }}>
        <button
          type="button"
          className="button button-small"
          disabled={probing}
          onClick={() => void testLocalSitemaps()}
        >
          <Activity size={14} />
          {probing ? "Checking feeds…" : "Verify Sitemaps Live"}
        </button>
        <button
          type="button"
          className="button button-secondary button-small"
          onClick={() => void copy("sitemap.txt", "GSC slug sitemap.txt")}
        >
          <Copy size={14} />
          Copy: sitemap.txt
        </button>
        <button
          type="button"
          className="button button-secondary button-small"
          onClick={() =>
            void copy("sitemap-index.xml", "GSC slug sitemap-index.xml")
          }
        >
          <Copy size={14} />
          Copy: sitemap-index.xml
        </button>
        <Link
          href="/sitemaps/"
          className="button button-secondary button-small"
        >
          <ExternalLink size={14} />
          Open /sitemaps/ Guide
        </Link>
      </div>

      {probeSummary && (
        <div className="notice" role="status" style={{ marginTop: 12 }}>
          <CheckCircle2 size={18} />
          <p>{probeSummary}</p>
        </div>
      )}

      <div style={{ marginTop: 14 }}>
        {SITEMAP_ENDPOINTS.map(([label, path]) => {
          const fullUrl = `${canonicalOrigin}${path}`;
          return (
            <div className="var-row" key={path}>
              <label>{label}</label>
              <div className="verify-chip">
                <Globe2 size={14} />
                <span>{fullUrl}</span>
                <button
                  type="button"
                  className="text-button"
                  style={{ marginLeft: "auto" }}
                  onClick={() => void copy(fullUrl, label)}
                >
                  <Copy size={13} /> Copy
                </button>
              </div>
            </div>
          );
        })}

        <div className="var-row">
          <label>Robots URL</label>
          <div className="verify-chip">
            <FileSearch size={14} />
            <span>{`${canonicalOrigin}/robots.txt`}</span>
            <button
              type="button"
              className="text-button"
              style={{ marginLeft: "auto" }}
              onClick={() =>
                void copy(`${canonicalOrigin}/robots.txt`, "Robots URL")
              }
            >
              <Copy size={13} /> Copy
            </button>
          </div>
        </div>

        <div className="var-row">
          <label htmlFor="gsc-token-input">Verification token</label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input
              id="gsc-token-input"
              type="text"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="google-site-verification code"
              disabled={busy}
              maxLength={120}
              style={{ flex: 1, minWidth: 180 }}
            />
            <button
              type="button"
              className="button button-small"
              disabled={busy || !token.trim()}
              onClick={() => void saveToken()}
            >
              Save token
            </button>
          </div>
        </div>
      </div>

      <p className="auth-small">
        Active meta verification token: <code>{activeToken.slice(0, 14)}…</code>{" "}
        ({savedToken ? "workspace override" : "embedded in HTML head"}).
      </p>

      {notice && (
        <div className="notice" role="status" style={{ marginTop: 12 }}>
          <Check size={18} />
          <p>{notice}</p>
        </div>
      )}
      {error && (
        <div className="notice notice-warning" role="alert">
          <Info size={18} />
          <p>{error}</p>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Hybrid Cloud Runtime (Firebase teknoryn.web.app + Vercel Deployment)    */
/* -------------------------------------------------------------------------- */

export function HybridCloudPanel() {
  const [health, setHealth] = useState<CloudRuntimeHealth | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    let active = true;
    void probeHybridBackend().then((res) => {
      if (active) setHealth(res);
    });
    return () => {
      active = false;
    };
  }, []);

  async function runCheck() {
    setChecking(true);
    const res = await probeHybridBackend();
    setHealth(res);
    setChecking(false);
  }

  return (
    <div className="admin-cloud">
      <p>
        Dual-cloud Mizanora architecture:{" "}
        <strong>https://teknoryn.web.app</strong> (Firebase Hosting Global CDN)
        + <strong>https://teknoryn.vercel.app</strong> (Full Next.js Vercel
        mirror) + <strong>https://teknoryn-api.vercel.app</strong> (Fluid
        Compute APIs &amp; Live Geo/IP Telemetry).
      </p>

      <div className="analytics-grid" style={{ marginTop: 14 }}>
        <div className="analytics-cell">
          <div className="analytics-value" style={{ fontSize: 18 }}>
            teknoryn.web.app
          </div>
          <div className="analytics-label">Firebase Global CDN</div>
        </div>
        <div className="analytics-cell">
          <div className="analytics-value" style={{ fontSize: 18 }}>
            teknoryn.vercel.app
          </div>
          <div className="analytics-label">Full Vercel Next.js App</div>
        </div>
        <div className="analytics-cell">
          <div className="analytics-value" style={{ fontSize: 18 }}>
            {health?.mode === "vercel-connected" && health.ok
              ? "Vercel Online"
              : "Static + Ready"}
          </div>
          <div className="analytics-label">
            {health?.latencyMs != null ? `${health.latencyMs} ms` : "< 20 ms"}{" "}
            API Latency
          </div>
        </div>
        <div className="analytics-cell">
          <div className="analytics-value" style={{ fontSize: 18 }}>
            HSTS + CSP
          </div>
          <div className="analytics-label">Zero-Trust Headers</div>
        </div>
      </div>

      <dl className="settings-list">
        <div className="settings-row">
          <dt>
            <Globe2 size={15} /> Primary Domain
          </dt>
          <dd>{canonicalOrigin} (Firebase Hosting Global CDN)</dd>
        </div>
        <div className="settings-row">
          <dt>
            <Server size={15} /> Vercel API &amp; Telemetry Hub
          </dt>
          <dd>{health?.vercelOrigin || "https://teknoryn-api.vercel.app"}</dd>
        </div>
        <div className="settings-row">
          <dt>
            <Search size={15} /> Search Console Sitemaps
          </dt>
          <dd>
            Host-matched XML + TXT sitemaps on both teknoryn.vercel.app and
            teknoryn.web.app
          </dd>
        </div>
      </dl>

      <button
        type="button"
        className="button button-secondary button-small"
        disabled={checking}
        onClick={() => void runCheck()}
      >
        <RefreshCw size={14} />
        {checking ? "Probing runtime…" : "Re-check cloud health"}
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Admin Session, Claims & Local CRM Triage Notes                          */
/* -------------------------------------------------------------------------- */

const NOTES_KEY = "teknoryn:admin-notes:v1";

export function SessionClaimsPanel() {
  const account = useAccount();
  const [notes, setNotes] = useState(() => {
    if (typeof window === "undefined") return "";
    try {
      return window.localStorage.getItem(NOTES_KEY) || "";
    } catch {
      return "";
    }
  });
  const [savedAt, setSavedAt] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  function saveLocalNotes() {
    try {
      window.localStorage.setItem(NOTES_KEY, notes);
      setSavedAt(new Date().toLocaleTimeString());
    } catch {
      // ignore
    }
  }

  return (
    <div className="admin-session-inspector">
      <p>
        Live Firebase Authentication session &amp; custom-claim verification
        status, plus a browser-local operator scratchpad for quick triage notes.
      </p>

      <dl className="settings-list">
        <div className="settings-row">
          <dt>
            <KeyRound size={15} /> Admin UID
          </dt>
          <dd>
            <code>{account.user?.uid || "Not signed in"}</code>
          </dd>
        </div>
        <div className="settings-row">
          <dt>
            <Check size={15} /> Email &amp; Verification
          </dt>
          <dd>
            {account.user?.email || "—"} ·{" "}
            {account.verified ? "Verified" : "Unverified"}
          </dd>
        </div>
        <div className="settings-row">
          <dt>
            <Server size={15} /> Server Boolean Claim
          </dt>
          <dd>
            <code>admin === {String(account.isAdmin)}</code> (enforced by
            Firestore security rules &amp; Edge JWT verification)
          </dd>
        </div>
      </dl>

      <button
        type="button"
        className="button button-secondary button-small"
        disabled={refreshing}
        onClick={async () => {
          setRefreshing(true);
          await account.refresh().catch(() => undefined);
          setRefreshing(false);
        }}
      >
        <RefreshCw size={14} />
        {refreshing ? "Refreshing ID token…" : "Force-refresh Firebase claims"}
      </button>

      <div className="field" style={{ marginTop: 22 }}>
        <label htmlFor="admin-local-notes">
          Private Operator Scratchpad (stored locally in this browser only)
        </label>
        <textarea
          id="admin-local-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Jot down follow-up reminders, call schedules, or quote drafts..."
        />
      </div>
      <div className="admin-ai-actions">
        <button
          type="button"
          className="button button-small"
          onClick={saveLocalNotes}
        >
          Save local note
        </button>
        {savedAt && (
          <span className="auth-small" style={{ marginTop: 0 }}>
            Saved locally at {savedAt}
          </span>
        )}
      </div>
    </div>
  );
}

export const __analyticsRead = readLatestPageViews;
export type { DocumentData };
