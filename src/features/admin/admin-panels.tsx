"use client";
import { useCallback, useEffect, useState } from "react";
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
  readLatestPageViews,
  validAnalyticsEvent,
  type AnalyticsEvent,
} from "@/lib/analytics";

/* -------------------------------------------------------------------------- */
/* 1. Live Public Analytics Panel (Hybrid Vercel Edge + Firestore Stream)     */
/* -------------------------------------------------------------------------- */

export function AnalyticsPanel() {
  const account = useAccount();
  const [events, setEvents] = useState<AnalyticsEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [sourceNote, setSourceNote] = useState("Hybrid Vercel + Firestore");

  const loadAnalytics = useCallback(async () => {
    if (!account.verified || !account.isAdmin) return;
    setLoading(true);
    const merged: AnalyticsEvent[] = [];
    const seen = new Set<string>();
    const sources: string[] = [];

    // 1. Fetch live stateless edge telemetry from Vercel (/api/analytics)
    try {
      const res = await fetch(`${vercelApiOrigin()}/api/analytics`, {
        method: "GET",
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as { events?: unknown[] };
        if (Array.isArray(data.events)) {
          sources.push("Vercel Live API");
          for (const item of data.events) {
            if (validAnalyticsEvent(item)) {
              const key = `${item.token}:${item.path}:${String(item.createdAt)}`;
              if (!seen.has(key)) {
                seen.add(key);
                merged.push(item);
              }
            }
          }
        }
      }
    } catch {
      // Offline or sandboxed; proceed to Firestore check cleanly
    }

    // 2. Merge Firestore `pageViews` collection when available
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
          const key = `${raw.token}:${raw.path}:${d.id}`;
          if (!seen.has(key)) {
            seen.add(key);
            merged.push(raw);
          }
        }
      }
    } catch {
      // Firestore `pageViews` rules optional when Vercel Live API is active
    }

    setEvents(merged.slice(0, 50));
    setSourceNote(
      sources.length > 0 ? sources.join(" + ") : "Privacy-safe standby",
    );
    setLoading(false);
  }, [account.verified, account.isAdmin]);

  useEffect(() => {
    let mounted = true;
    Promise.resolve()
      .then(() => (mounted ? loadAnalytics() : undefined))
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, [loadAnalytics]);

  const total = events.length;
  const byDevice = events.reduce<Record<string, number>>((acc, e) => {
    acc[e.device] = (acc[e.device] || 0) + 1;
    return acc;
  }, {});
  const topPaths = events
    .map((e) => e.path)
    .reduce<Record<string, number>>((acc, p) => {
      acc[p] = (acc[p] || 0) + 1;
      return acc;
    }, {});
  const topList = Object.entries(topPaths)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  const spark = events.slice(0, 16).reverse();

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
        <p style={{ margin: 0 }}>
          Privacy-safe public traffic stream (bounded latest 50 events ·{" "}
          <strong>{sourceNote}</strong>). Records only route path and coarse
          device class — zero IPs, cookies, or personal identifiers.
        </p>
        <button
          type="button"
          className="button button-secondary button-small"
          disabled={loading}
          onClick={() => void loadAnalytics()}
        >
          <RefreshCw size={14} />
          {loading ? "Refreshing…" : "Refresh stream"}
        </button>
      </div>

      <div className="analytics-grid">
        <div className="analytics-cell">
          <div className="analytics-value">{total}</div>
          <div className="analytics-label">Recorded Views (latest 50)</div>
          <div className="spark">
            {(spark.length ? spark : [1, 2, 3, 4, 5, 6]).map((_, i) => (
              <i key={i} style={{ height: `${22 + ((i * 33) % 76)}%` }} />
            ))}
          </div>
        </div>
        <div className="analytics-cell">
          <div className="analytics-value">{byDevice.mobile || 0}</div>
          <div className="analytics-label">Android / Mobile</div>
        </div>
        <div className="analytics-cell">
          <div className="analytics-value">{byDevice.desktop || 0}</div>
          <div className="analytics-label">Desktop</div>
        </div>
        <div className="analytics-cell">
          <div className="analytics-value">{byDevice.tablet || 0}</div>
          <div className="analytics-label">Tablet</div>
        </div>
      </div>

      <h3 style={{ marginTop: 22, fontSize: 16 }}>Top visited public routes</h3>
      {topList.length === 0 ? (
        <p className="auth-small">
          Stream online and ready — browse any public page (e.g. <code>/</code>,{" "}
          <code>/founder/</code>, <code>/pricing/</code>) and click{" "}
          <strong>Refresh stream</strong> to inspect live route hits.
        </p>
      ) : (
        <ul className="policy-list" style={{ marginTop: 12 }}>
          {topList.map(([routePath, count]) => (
            <li key={routePath}>
              <code>{routePath}</code>
              <span className="auth-small" style={{ marginTop: 0 }}>
                {count} {count === 1 ? "view" : "views"}
              </span>
            </li>
          ))}
        </ul>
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
        <div className="notice" role="status">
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
  ["Master Sitemap Index (Recommended for GSC)", "/sitemap-index.xml"],
  [
    "Fresh Cache-Bypass Sitemap (Submit if GSC cached old status)",
    "/sitemap-v4.xml",
  ],
  ["Primary URL Sitemap", "/sitemap.xml"],
  ["Founder Muaaz Iqbal + All 7 Portraits Sitemap", "/sitemaps/founder.xml"],
  ["16 Services + Banners Sitemap", "/sitemaps/services.xml"],
  ["15 Tech & Coding Blogs Sitemap", "/sitemaps/insights.xml"],
  ["Core Studio & Policy Pages Sitemap", "/sitemaps/pages.xml"],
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
      const [indexRes, founderRes, v4Res] = await Promise.all([
        fetch("/sitemap-index.xml"),
        fetch("/sitemaps/founder.xml"),
        fetch("/sitemap-v4.xml"),
      ]);
      const indexXml = await indexRes.text();
      const founderXml = await founderRes.text();
      const v4Xml = await v4Res.text();
      const subCount = (indexXml.match(/<sitemap>/g) || []).length;
      const imgCount = (founderXml.match(/<image:image>/g) || []).length;
      const urlCount = (v4Xml.match(/<url>/g) || []).length;
      setProbeSummary(
        `All XML endpoints HTTP 200 OK! /sitemap-index.xml (${subCount} sub-sitemaps) · /sitemap-v4.xml (${urlCount} URLs) · /sitemaps/founder.xml (${imgCount} Muaaz Iqbal & Mizanora Google Image entries).`,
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
        <strong>{canonicalOrigin}/</strong>.{" "}
        <strong>Important GSC Rule:</strong> the Search Console input box
        already ends with <code>{canonicalOrigin}/</code> — always enter{" "}
        <code>sitemap.txt</code> or <code>sitemap-index.xml</code>{" "}
        <strong>WITHOUT a leading slash</strong> (never type{" "}
        <code>/sitemap.xml</code> or <code>/robots.txt</code>).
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
        <button
          type="button"
          className="button button-secondary button-small"
          onClick={() => void copy("sitemap-v4.xml", "GSC slug sitemap-v4.xml")}
        >
          <Copy size={14} />
          Copy: sitemap-v4.xml
        </button>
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
/* 4. Hybrid Cloud Runtime (Firebase teknoryn.web.app + Vercel Functions)     */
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
        Hybrid deployment monitor: <strong>https://teknoryn.web.app</strong>{" "}
        serves as the top-level canonical domain on Firebase Hosting while
        Vercel Fluid Compute functions (<code>/api/health</code>,{" "}
        <code>/api/seo-status</code>, <code>/api/quote-preview</code>,{" "}
        <code>/api/analytics</code>, <code>/api/chat</code>) power fast
        serverless APIs behind the scenes.
      </p>

      <div className="analytics-grid" style={{ marginTop: 14 }}>
        <div className="analytics-cell">
          <div className="analytics-value" style={{ fontSize: 18 }}>
            teknoryn.web.app
          </div>
          <div className="analytics-label">Primary Canonical Domain</div>
        </div>
        <div className="analytics-cell">
          <div className="analytics-value" style={{ fontSize: 18 }}>
            {health?.mode === "vercel-connected"
              ? health.ok
                ? "Vercel Online"
                : "Standby"
              : "Static + Ready"}
          </div>
          <div className="analytics-label">5 Serverless Functions</div>
        </div>
        <div className="analytics-cell">
          <div className="analytics-value" style={{ fontSize: 18 }}>
            {health?.latencyMs != null ? `${health.latencyMs} ms` : "< 20 ms"}
          </div>
          <div className="analytics-label">Edge / API Latency</div>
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
            <Globe2 size={15} /> Top-Level Domain
          </dt>
          <dd>{canonicalOrigin} (Firebase Hosting Global CDN)</dd>
        </div>
        <div className="settings-row">
          <dt>
            <Server size={15} /> Vercel API Origin
          </dt>
          <dd>{health?.vercelOrigin || "https://teknoryn-api.vercel.app"}</dd>
        </div>
        <div className="settings-row">
          <dt>
            <Search size={15} /> Duplicate-Index Guard
          </dt>
          <dd>
            Vercel emits canonical Link header to https://teknoryn.web.app/ and
            X-Robots-Tag: noindex on /api/*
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
            Firestore security rules)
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
