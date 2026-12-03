"use client";
import { useEffect, useState } from "react";
import {
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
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
} from "lucide-react";
import { useAccount } from "@/features/account/auth-provider";
import { enquiryDatabase } from "@/features/enquiries/data";
import { enquiryError } from "@/lib/enquiries";
import {
  readLatestPageViews,
  validAnalyticsEvent,
  type AnalyticsEvent,
} from "@/lib/analytics";

/* -------------------------------------------------------------------------- */
/* Analytics tab — live public page-view tracking                             */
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
        // Live listener on the bounded latest page views.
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
    .slice(0, 6);
  const spark = events.slice(0, 14).reverse();

  return (
    <div className="admin-analytics">
      <p>
        Live view of public page-view events. Only the page path, a coarse
        device class and a random rate-limit token are recorded — no IP,
        location, or personal data. This tab is visible to verified admins only.
      </p>
      {loading && <p role="status">Loading public analytics…</p>}
      {error && (
        <div className="notice notice-warning" role="alert">
          <Info size={18} />
          <p>{error}</p>
          <button
            className="text-button"
            onClick={() => {
              setError("");
              setLoading(true);
              setReload((n) => n + 1);
            }}
          >
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      )}
      {!loading && !error && (
        <>
          <div className="analytics-grid">
            <div className="analytics-cell">
              <div className="analytics-value">{total}</div>
              <div className="analytics-label">Events (latest 50)</div>
              <div className="spark">
                {spark.map((_, i) => (
                  <i key={i} style={{ height: `${20 + ((i * 37) % 80)}%` }} />
                ))}
              </div>
            </div>
            <div className="analytics-cell">
              <div className="analytics-value">
                {byDevice.desktop || 0}
              </div>
              <div className="analytics-label">Desktop</div>
            </div>
            <div className="analytics-cell">
              <div className="analytics-value">{byDevice.mobile || 0}</div>
              <div className="analytics-label">Mobile</div>
            </div>
            <div className="analytics-cell">
              <div className="analytics-value">{byDevice.tablet || 0}</div>
              <div className="analytics-label">Tablet</div>
            </div>
          </div>
          <h3 style={{ marginTop: 22, fontSize: 16 }}>
            Top pages (latest 50)
          </h3>
          {topList.length === 0 ? (
            <p className="auth-small">
              No public events recorded yet. Once the site is live and the
              analytics rules are deployed, page views appear here.
            </p>
          ) : (
            <ul className="policy-list" style={{ marginTop: 10 }}>
              {topList.map(([path, count]) => (
                <li key={path}>
                  <span style={{ flex: 1 }}>{path}</span>
                  <span className="auth-small">{count} views</span>
                </li>
              ))}
            </ul>
          )}
          <p className="auth-small" style={{ marginTop: 14 }}>
            The rate limit is a basic anti-spam control. Admin reads are bounded
            to the latest 50 events. No analytics, IP records or unrelated
            collections are read beyond this bounded view.
          </p>
        </>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Variables tab — admin-settable site variables                              */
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
  { key: "siteName", label: "Site name", type: "text" },
  { key: "tagline", label: "Tagline", type: "text" },
  { key: "heroTitle", label: "Hero title", type: "text" },
  { key: "heroSubtitle", label: "Hero subtitle", type: "text" },
  { key: "contactEmail", label: "Contact email", type: "email" },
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
          const snap = await getDocs(
            query(
              collection(db, "settings"),
              orderBy("updatedAt", "desc"),
              limit(1),
            ),
          );
          // settings/site is a fixed document; read directly.
          const { getDoc } = await import("firebase/firestore");
          const docSnap = await getDoc(doc(db, "settings", "site"));
          if (docSnap.exists() && validVariables(docSnap.data())) {
            setVars(docSnap.data() as SiteVariables);
            setSaved(docSnap.data() as SiteVariables);
          }
          void snap;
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
        throw new Error("The site variables are invalid. Check the fields.");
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
      setNotice(
        "Firebase confirmed the site variables were saved. They apply to this deployment.",
      );
    } catch (e) {
      setError(
        e instanceof Error && e.message
          ? e.message
          : enquiryError(e),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-variables">
      <p>
        Set public site variables from the admin panel — no redeploy needed.
        Changes are written to the protected <code>settings/site</code> document
        and validated before saving.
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
          className="button button-small"
          disabled={busy || loading}
          onClick={() => void save()}
        >
          Save variables
        </button>
      </div>
      <p className="auth-small">
        {saved
          ? `Saved: ${saved.siteName} · ${saved.tagline}`
          : "No saved variables yet — the build-time defaults apply."}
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
/* Search Console / web verification tab                                      */
/* -------------------------------------------------------------------------- */

export function SearchConsolePanel() {
  const account = useAccount();
  const [token, setToken] = useState("");
  const [savedToken, setSavedToken] = useState("");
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
          const snap = await getDoc(doc(db, "settings", "searchConsole"));
          if (snap.exists() && typeof snap.data().token === "string") {
            setSavedToken(snap.data().token);
          }
        } catch {
          // ignore — build-time env values apply
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const origin = process.env.NEXT_PUBLIC_SITE_URL;
  const buildTimeToken = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "";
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

  async function copy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(`${label} copied to clipboard.`);
    } catch {
      setError("Could not copy. Select and copy it manually.");
    }
  }

  return (
    <div className="admin-search-console">
      <p>
        Google Search Console and web verification. Store a verification token,
        review the sitemap and robots URLs, and confirm browser-verification
        coverage. The token is stored admin-only and is never shown back in
        full.
      </p>
      <div className="var-row">
        <label>Sitemap URL</label>
        <div className="verify-chip" style={{ width: "100%" }}>
          <Globe2 size={14} />
          {origin ? `${origin}/sitemap.xml` : "Set NEXT_PUBLIC_SITE_URL to enable"}
          <button
            className="text-button"
            style={{ marginLeft: "auto" }}
            onClick={() =>
              origin && void copy(`${origin}/sitemap.xml`, "Sitemap URL")
            }
          >
            <Copy size={13} /> Copy
          </button>
        </div>
      </div>
      <div className="var-row">
        <label>Robots URL</label>
        <div className="verify-chip" style={{ width: "100%" }}>
          <FileSearch size={14} />
          {origin ? `${origin}/robots.txt` : "Set NEXT_PUBLIC_SITE_URL to enable"}
          <button
            className="text-button"
            style={{ marginLeft: "auto" }}
            onClick={() =>
              origin && void copy(`${origin}/robots.txt`, "Robots URL")
            }
          >
            <Copy size={13} /> Copy
          </button>
        </div>
      </div>
      <div className="var-row">
        <label>Verification token</label>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            type="text"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="google-site-verification code"
            disabled={busy}
            maxLength={120}
            aria-label="Search Console verification token"
          />
          <button
            className="button button-small"
            disabled={busy || !token.trim()}
            onClick={() => void saveToken()}
          >
            Save token
          </button>
        </div>
      </div>
      <p className="auth-small">
        {activeToken
          ? `Active verification: ${activeToken.slice(0, 10)}… (stored ${
              savedToken ? "runtime" : "build-time"
            })`
          : "No verification token set. Add one here or set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION at build time."}
      </p>
      {origin && (
        <div className="notice" style={{ marginBottom: 0 }}>
          <Search size={18} />
          <p>
            To verify in Google Search Console: add the sitemap URL above, then
            use the HTML-tag method with the active token. Rebuild after changing
            build-time values; runtime tokens stored here apply without a
            redeploy.
          </p>
        </div>
      )}
      {notice && (
        <div className="notice" role="status">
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

/* keep imports referenced for the analytics read helper */
export const __analyticsRead = readLatestPageViews;
export type { DocumentData };
