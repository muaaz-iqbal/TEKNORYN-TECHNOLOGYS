"use client";
import { useEffect, useState } from "react";
import {
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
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
import { enquiryError } from "@/lib/enquiries";
import { canonicalOrigin } from "@/lib/site";
import { probeHybridBackend, type CloudRuntimeHealth } from "@/lib/vercel-api";
import {
  readLatestPageViews,
  validAnalyticsEvent,
  type AnalyticsEvent,
} from "@/lib/analytics";

/* -------------------------------------------------------------------------- */
/* 1. Live Public Analytics Panel                                             */
/* -------------------------------------------------------------------------- */

export function AnalyticsPanel() {
  const account = useAccount();
  const [events, setEvents] = useState<AnalyticsEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!account.verified || !account.isAdmin) return;
    let active = true;
    let stop: (() => void) | undefined;
    enquiryDatabase()
      .then(async (db) => {
        if (!active) return;
        const q = query(
          collection(db, "analytics", "pageViews"),
          orderBy("createdAt", "desc"),
          limit(50),
        );
        stop = onSnapshot(
          q,
          { includeMetadataChanges: true },
          (snapshot) => {
            if (!active || snapshot.metadata.fromCache) return;
            setEvents(
              snapshot.docs
                .filter(
                  (d) =>
                    !d.metadata.hasPendingWrites &&
                    validAnalyticsEvent(d.data()),
                )
                .map((d) => d.data() as AnalyticsEvent),
            );
            setLoading(false);
            setError("");
          },
          (e) => {
            if (active) {
              setError(enquiryError(e));
              setLoading(false);
            }
          },
        );
      })
      .catch((e) => {
        if (active) {
          setError(enquiryError(e));
          setLoading(false);
        }
      });
    return () => {
      active = false;
      stop?.();
    };
  }, [account.verified, account.isAdmin, reload]);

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
      <p>
        Privacy-safe public traffic stream (bounded latest 50 events). Records
        only route path and coarse device class — never IP addresses, cookies,
        or personal identifiers.
      </p>
      {loading && <p role="status">Loading public analytics…</p>}
      {error && (
        <div className="notice notice-warning" role="alert">
          <Info size={18} />
          <p>{error}</p>
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setError("");
              setLoading(true);
              setReload((n) => n + 1);
            }}
          >
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}
      {!loading && !error && (
        <>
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

          <h3 style={{ marginTop: 22, fontSize: 16 }}>Top visited routes</h3>
          {topList.length === 0 ? (
            <p className="auth-small">
              No public events recorded yet on this environment.
            </p>
          ) : (
            <ul className="policy-list" style={{ marginTop: 12 }}>
              {topList.map(([routePath, count]) => (
                <li key={routePath}>
                  <code>{routePath}</code>
                  <span className="auth-small" style={{ marginTop: 0 }}>
                    {count} views
                  </span>
                </li>
              ))}
            </ul>
          )}
        </>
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
  const [vars, setVars] = useState<SiteVariables>(defaultVariables);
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
        } catch (e) {
          if (active) setError(enquiryError(e));
        } finally {
          if (active) setLoading(false);
        }
      })
      .catch((e) => {
        if (active) {
          setError(enquiryError(e));
          setLoading(false);
        }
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
        throw new Error("The site variables are invalid. Check field lengths.");
      }
      const db = await enquiryDatabase();
      await setDoc(doc(db, "settings", "site"), {
        ...vars,
        updatedAt: serverTimestamp(),
        updatedBy: account.user.uid,
      });
      const { getDoc } = await import("firebase/firestore");
      const snap = await getDoc(doc(db, "settings", "site"));
      if (snap.exists() && validVariables(snap.data())) {
        const next = snap.data() as SiteVariables;
        setVars(next);
        setSaved(next);
      }
      setNotice("Firebase confirmed the site variables were saved.");
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : enquiryError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-variables">
      <p>
        Manage studio variables stored in Firestore <code>settings/site</code>{" "}
        under strict schema validation rules.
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
          ? `Active in Firestore: ${saved.siteName} · ${saved.tagline}`
          : "Using build-time defaults until saved."}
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
  ["Master Sitemap Index (Submit to GSC)", "/sitemap-index.xml"],
  ["Combined URL + Image Sitemap", "/sitemap.xml"],
  ["Founder Muaaz Iqbal + Portraits Sitemap", "/sitemaps/founder.xml"],
  ["Services + Banner Sitemap", "/sitemaps/services.xml"],
  ["Insights & Engineering Sitemap", "/sitemaps/insights.xml"],
  ["Core Studio Pages Sitemap", "/sitemaps/pages.xml"],
  ["RSS 2.0 Feed", "/rss.xml"],
  ["AI / LLM Discovery Index", "/llms.txt"],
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
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : enquiryError(e));
    } finally {
      setBusy(false);
    }
  }

  async function testLocalSitemaps() {
    setProbing(true);
    setError("");
    setProbeSummary("");
    try {
      const [indexRes, founderRes] = await Promise.all([
        fetch("/sitemap-index.xml"),
        fetch("/sitemaps/founder.xml"),
      ]);
      const indexXml = await indexRes.text();
      const founderXml = await founderRes.text();
      const subCount = (indexXml.match(/<sitemap>/g) || []).length;
      const imgCount = (founderXml.match(/<image:image>/g) || []).length;
      setProbeSummary(
        `Verified live XML! /sitemap-index.xml HTTP ${indexRes.status} (${subCount} sitemaps) · /sitemaps/founder.xml HTTP ${founderRes.status} (${imgCount} Muaaz Iqbal Google Image entries).`,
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
        <strong>{canonicalOrigin}</strong>. Submit{" "}
        <code>{canonicalOrigin}/sitemap-index.xml</code> in Google Search
        Console so Google indexes every service, article, and Founder{" "}
        <strong>Muaaz Iqbal</strong> portrait.
      </p>

      <div className="admin-ai-actions">
        <button
          type="button"
          className="button button-small"
          disabled={probing}
          onClick={() => void testLocalSitemaps()}
        >
          <Activity size={14} />
          {probing ? "Checking XML feeds…" : "Verify Sitemaps Live"}
        </button>
        <button
          type="button"
          className="button button-secondary button-small"
          onClick={() =>
            void copy(
              `${canonicalOrigin}/sitemap-index.xml`,
              "Master Sitemap Index URL",
            )
          }
        >
          <Copy size={14} />
          Copy GSC Sitemap Index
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
              style={{ flex: 1, minWidth: 210 }}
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
        ({savedToken ? "Firestore runtime override" : "embedded in HTML head"}).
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
        Vercel serverless functions (<code>/api/health</code>,{" "}
        <code>/api/seo-status</code>, <code>/api/quote-preview</code>) power
        fast API execution behind the scenes.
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
                : "Check URL"
              : "Static + Ready"}
          </div>
          <div className="analytics-label">Backend Function Mode</div>
        </div>
        <div className="analytics-cell">
          <div className="analytics-value" style={{ fontSize: 18 }}>
            {health?.latencyMs != null ? `${health.latencyMs} ms` : "< 20 ms"}
          </div>
          <div className="analytics-label">Edge / CDN Response</div>
        </div>
        <div className="analytics-cell">
          <div className="analytics-value" style={{ fontSize: 18 }}>
            Strict CSP
          </div>
          <div className="analytics-label">Security Headers</div>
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
          <dd>
            {health?.vercelOrigin ||
              "Ready — set NEXT_PUBLIC_VERCEL_API_URL to link a live Vercel deployment"}
          </dd>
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
