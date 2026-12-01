"use client";
import { useEffect, useMemo, useState } from "react";
import {
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
  type DocumentData,
} from "firebase/firestore";
import {
  LayoutDashboard,
  Calculator,
  Settings2,
  Search,
  Copy,
  Check,
  Inbox,
  Globe2,
  Mail,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  RefreshCw,
  Info,
} from "lucide-react";
import { useAccount } from "@/features/account/auth-provider";
import { enquiryError } from "@/lib/enquiries";
import { enquiryDatabase, displayDate } from "./data";
import {
  countries,
  countryByCode,
  discountPercent,
  formatMoney,
  international,
  priceFor,
  priceServices,
  type Country,
} from "@/lib/geo-pricing";

type Entry = { id: string; data: DocumentData };

const tabLabels = [
  ["overview", "Overview", LayoutDashboard],
  ["quote", "Quote helper", Calculator],
  ["site", "Site status", Settings2],
] as const;

type TabKey = (typeof tabLabels)[number][0];

const selectStyle = {
  padding: "9px 12px",
  borderRadius: 10,
  background: "#0a1830",
  color: "#e8f2ff",
  border: "1px solid rgba(120,180,255,.35)",
  fontSize: 14,
} as const;

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * Admin-only toolkit mounted above the enquiry inbox. It reuses the same
 * Firestore admin query the inbox already performs (latest 25, strict boolean
 * claim) — no new collections, rules or privileged backends are introduced.
 */
export function AdminToolkit() {
  const [tab, setTab] = useState<TabKey>("overview");
  return (
    <section
      className="panel admin-toolkit"
      aria-labelledby="admin-toolkit-title"
    >
      <div className="admin-toolkit-heading">
        <div>
          <span className="eyebrow">
            <ShieldCheck size={14} />
            ADMIN CONTROL PANEL
          </span>
          <h2 id="admin-toolkit-title">Everything in one place.</h2>
          <p>
            Live enquiry overview, region-aware quote helper and build-time site
            status — all read-only views over the same protected data.
          </p>
        </div>
      </div>
      <div className="filter-tabs" aria-label="Admin panel sections">
        {tabLabels.map(([key, label, Icon]) => (
          <button
            key={key}
            aria-pressed={tab === key}
            className={tab === key ? "active" : ""}
            onClick={() => setTab(key)}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>
      {tab === "overview" && <AdminOverview />}
      {tab === "quote" && <QuoteHelper />}
      {tab === "site" && <SiteStatus />}
    </section>
  );
}

function AdminOverview() {
  const account = useAccount();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const uid = account.user?.uid;

  useEffect(() => {
    if (!uid || !account.verified || !account.isAdmin) return;
    let active = true;
    let stop: (() => void) | undefined;
    enquiryDatabase()
      .then((db) => {
        if (!active) return;
        stop = onSnapshot(
          query(
            collection(db, "enquiries"),
            orderBy("createdAt", "desc"),
            limit(25),
          ),
          { includeMetadataChanges: true },
          (snapshot) => {
            if (!active || snapshot.metadata.fromCache) return;
            setEntries(
              snapshot.docs
                .filter((d) => !d.metadata.hasPendingWrites)
                .map((d) => ({ id: d.id, data: d.data() })),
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
  }, [uid, account.verified, account.isAdmin, reload]);

  const counts = useMemo(() => {
    const byStatus: Record<string, number> = {
      new: 0,
      in_review: 0,
      closed: 0,
    };
    for (const entry of entries) {
      const status = String(entry.data.status || "new");
      byStatus[status] = (byStatus[status] || 0) + 1;
    }
    return byStatus;
  }, [entries]);

  const newest = entries[0]?.data.createdAt;

  return (
    <div className="admin-overview">
      {loading && <p role="status">Loading the latest enquiry overview…</p>}
      {error && (
        <div className="notice notice-warning" role="alert">
          <Info size={18} />
          <p>
            {error} The overview needs the deployed admin enquiry rules; without
            them nothing is displayed and no data is invented.
          </p>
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
          <div className="stat-grid">
            <div className="stat-card">
              <strong>{entries.length}</strong>
              <span>On this page (latest 25)</span>
            </div>
            <div className="stat-card stat-new">
              <strong>{counts.new}</strong>
              <span>New enquiries</span>
            </div>
            <div className="stat-card">
              <strong>{counts.in_review}</strong>
              <span>In review</span>
            </div>
            <div className="stat-card">
              <strong>{counts.closed}</strong>
              <span>Closed</span>
            </div>
            <div className="stat-card">
              <strong>{newest ? displayDate(newest) : "—"}</strong>
              <span>Newest enquiry</span>
            </div>
          </div>
          <p className="auth-small">
            Counts come live from the same Firestore admin query the inbox uses
            (latest 25, server-verified admin claim). Use inbox pagination for
            older pages. No analytics, IP records or unrelated collections are
            read — those remain denied by the deployed rules.
          </p>
        </>
      )}
    </div>
  );
}

function QuoteHelper() {
  const [code, setCode] = useState("PK");
  const [serviceId, setServiceId] = useState(priceServices[0].id);
  const [copied, setCopied] = useState(false);

  const country: Country = countryByCode(code) || international;
  const service =
    priceServices.find((s) => s.id === serviceId) || priceServices[0];
  const { base, final } = priceFor(service, country);

  const quoteLine = `${service.label}${service.recurring ? " (monthly)" : ""} — ${formatMoney(final, country)} for ${country.flag} ${country.name} (${discountPercent}% first-project discount included; normal rate ${formatMoney(base, country)}). Launch starting point — the final written quote fixes scope, currency and terms.`;

  return (
    <div className="admin-quote">
      <p>
        Prepare an honest regional quote in seconds. Prices come from the same
        published table as the public pricing page — no invented discounts.
      </p>
      <div className="admin-quote-controls">
        <label>
          Client region
          <select
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setCopied(false);
            }}
            style={selectStyle}
          >
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.flag} {c.name} — {c.currency}
              </option>
            ))}
            <option value="INT">🌍 International — USD</option>
          </select>
        </label>
        <label>
          Service
          <select
            value={serviceId}
            onChange={(e) => {
              setServiceId(e.target.value);
              setCopied(false);
            }}
            style={{ ...selectStyle, maxWidth: 340 }}
          >
            {priceServices.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
                {s.recurring ? " (monthly)" : ""}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="quote-result" aria-live="polite">
        <div>
          <strong style={{ fontSize: 22 }}>
            {formatMoney(final, country)}
          </strong>
          {base !== final && (
            <s style={{ marginLeft: 10, opacity: 0.6 }}>
              {formatMoney(base, country)}
            </s>
          )}
          <span
            className="auth-small"
            style={{ display: "block", marginTop: 6 }}
          >
            {country.flag} {country.name} · {country.languages} ·{" "}
            {discountPercent}% first-project discount included
          </span>
        </div>
        <button
          className="button button-small"
          onClick={async () => {
            const ok = await copyText(quoteLine);
            if (ok) {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 2500);
            }
          }}
        >
          {copied ? (
            <>
              <Check size={14} /> Copied
            </>
          ) : (
            <>
              <Copy size={14} /> Copy quote line
            </>
          )}
        </button>
      </div>
      <p className="auth-small">
        Currency amounts are approximations at December 2026 reference rates for
        planning; the agreed quote currency governs. Renewals (domain, hosting,
        maintenance) must be disclosed before any renewal.
      </p>
    </div>
  );
}

function SiteStatus() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const aiEnabled = process.env.NEXT_PUBLIC_FIREBASE_AI_ENABLED === "true";
  const gsc = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
  const businessEmail =
    process.env.NEXT_PUBLIC_BUSINESS_EMAIL ||
    "mezanora.market@gmail.com (default)";
  const rows: [string, string, typeof Mail][] = [
    ["Business email (public contact)", businessEmail, Mail],
    ["WhatsApp channel", "+92 306 2015326 (wa.me link)", MessageSquare],
    [
      "Production origin",
      siteUrl
        ? `${siteUrl} — approved origin, indexable`
        : "Not set — preview mode: noindex, blocked robots, empty sitemap",
      Globe2,
    ],
    [
      "AI Help live inference",
      aiEnabled
        ? "Enabled at build time — verify App Check, quotas and consent gate before relying on it"
        : "OFF by default — written planning guides only; owner must enable with provider review",
      Sparkles,
    ],
    [
      "Google Search Console",
      gsc
        ? "Verification tag embedded at build time"
        : "Not set — set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION and rebuild, then verify in Search Console",
      Search,
    ],
  ];
  return (
    <div className="admin-site-status">
      <p>
        Build-time public configuration of this deployment. These values are
        compiled into the static export — update `.env.local` or the deploy
        workflow variables and redeploy to change them. No secrets are shown or
        stored here.
      </p>
      <dl className="settings-list">
        {rows.map(([label, value, Icon]) => (
          <div className="settings-row" key={label}>
            <dt>
              <Icon size={15} />
              {label}
            </dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="notice" style={{ marginBottom: 0 }}>
        <Inbox size={18} />
        <p>
          Owner workflows (admin claim grant/revoke, enquiry rules deployment)
          run through the protected GitHub Actions guides in docs/OWNER-UID.md
          and docs/ENQUIRIES-LAUNCH.md — never through this browser panel.
        </p>
      </div>
    </div>
  );
}
