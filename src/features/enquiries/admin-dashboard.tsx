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
  BarChart3,
} from "lucide-react";
import { useAccount } from "@/features/account/auth-provider";
import { CheckItem } from "@/components/ui";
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
import {
  readAiSettings,
  readAiSecretStatus,
  saveAiSettings,
  saveAiSecretKey,
  removeAiSecretKey,
  settingsError,
  aiProviders,
  aiModelCatalog,
  providerLabel,
  type AiRuntimeSettings,
} from "@/features/ai/runtime";
import { askFirebaseAi, setAiRuntimeSettings } from "@/features/ai/client";
import {
  AnalyticsPanel,
  VariablesPanel,
  SearchConsolePanel,
} from "@/features/admin/admin-panels";

type Entry = { id: string; data: DocumentData };

const tabLabels = [
  ["overview", "Overview", LayoutDashboard],
  ["analytics", "Analytics", BarChart3],
  ["quote", "Quote helper", Calculator],
  ["ai", "AI agent", Sparkles],
  ["variables", "Variables", Settings2],
  ["search", "Search console", Search],
  ["site", "Site status", Globe2],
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
      {tab === "analytics" && <AnalyticsPanel />}
      {tab === "quote" && <QuoteHelper />}
      {tab === "ai" && <AiAgentSettings />}
      {tab === "variables" && <VariablesPanel />}
      {tab === "search" && <SearchConsolePanel />}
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

function AiAgentSettings() {
  const account = useAccount();
  const uid = account.user?.uid || "";
  const [saved, setSaved] = useState<AiRuntimeSettings | null>(null);
  const [secret, setSecret] = useState<{
    configured: boolean;
    masked?: string;
  } | null>(null);
  const [loadError, setLoadError] = useState("");
  const [provider, setProvider] =
    useState<AiRuntimeSettings["provider"]>("firebase-ai");
  const [model, setModel] = useState("gemini-2.5-flash");
  const [enabled, setEnabled] = useState(false);
  const [keyInput, setKeyInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState("");

  useEffect(() => {
    let active = true;
    enquiryDatabase()
      .then(async (db) => {
        if (!active) return;
        try {
          const settings = await readAiSettings(db);
          const secretStatus = await readAiSecretStatus(db);
          if (!active) return;
          setAiRuntimeSettings(settings);
          setSaved(settings);
          setSecret(secretStatus);
          if (settings) {
            setProvider(settings.provider);
            setEnabled(settings.enabled);
            setModel(settings.model);
          }
        } catch (e) {
          if (active) setLoadError(settingsError(e));
        }
      })
      .catch((e) => {
        if (active) setLoadError(settingsError(e));
      });
    return () => {
      active = false;
    };
  }, []);

  async function run(action: () => Promise<void>, successMessage: string) {
    if (busy || !uid) return;
    if (!navigator.onLine) {
      setError("You are offline. Connect before changing AI settings.");
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
      setNotice(successMessage);
    } catch (e) {
      setError(
        e instanceof Error &&
          e.message &&
          !String((e as { code?: string }).code)
          ? e.message
          : settingsError(e),
      );
    } finally {
      setBusy(false);
    }
  }

  async function saveConfig() {
    await run(async () => {
      const db = await enquiryDatabase();
      await saveAiSettings(db, uid, { provider, enabled, model: model.trim() });
      const db2 = await enquiryDatabase();
      const updated = await readAiSettings(db2);
      setAiRuntimeSettings(updated);
      setSaved(updated);
    }, "Firebase confirmed the AI configuration. Public AI Help honours it for verified users.");
  }

  async function saveKey() {
    await run(async () => {
      const db = await enquiryDatabase();
      await saveAiSecretKey(db, uid, keyInput);
      setSecret(await readAiSecretStatus(db));
      setKeyInput("");
    }, "Firebase confirmed the key was stored in the admin-only secret document.");
  }

  async function deleteKey() {
    await run(async () => {
      const db = await enquiryDatabase();
      await removeAiSecretKey(db);
      setSecret({ configured: false });
    }, "The stored key document was removed.");
  }

  async function testInference() {
    if (testing) return;
    setTesting(true);
    setError("");
    setNotice("");
    setTestResult("");
    try {
      const answer = await askFirebaseAi({
        prompt: "Reply with exactly: READY",
        history: [],
        signal: new AbortController().signal,
        onAttempt: () => {},
      });
      setTestResult(`Provider answered: ${answer.slice(0, 120)}`);
    } catch (e) {
      setTestResult(
        e instanceof Error && e.message
          ? e.message
          : "The provider did not return an answer. Check App Check, quotas and the model name.",
      );
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="admin-ai">
      <p>
        Turn live AI on or off, choose the model, and store an optional direct
        provider key — without redeploying. Two things live in different places
        by design:
      </p>
      <ul className="check-list">
        <CheckItem>
          <strong>Public AI Help (Firebase AI Logic):</strong> the serving
          Gemini key belongs in Firebase Console → AI Logic, kept server-side
          behind App Check. This panel only flips the switch and the model.
        </CheckItem>
        <CheckItem>
          <strong>Direct key (admin-only vault):</strong> stored in
          settings/aiSecret, readable only by verified admins, never displayed
          back. It cannot power public inference in this static build; it is for
          a future trusted backend whose server-side reads bypass client rules.
        </CheckItem>
      </ul>
      {loadError && (
        <div className="notice notice-warning" role="alert">
          <Info size={18} />
          <p>{loadError}</p>
        </div>
      )}
      <div className="admin-quote-controls">
        <label>
          Provider
          <select
            value={provider}
            onChange={(e) => {
              const next = e.target.value as AiRuntimeSettings["provider"];
              setProvider(next);
              // Jump to the first model of the newly selected provider.
              const first = aiModelCatalog[next].models[0];
              if (first) setModel(first);
            }}
            style={selectStyle}
            disabled={busy}
          >
            {aiProviders.map((value) => (
              <option key={value} value={value}>
                {providerLabel(value)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Model
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            disabled={busy}
            style={{ ...selectStyle, maxWidth: 320 }}
          >
            {aiModelCatalog[provider].models.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>
        <label className="checkbox-row" style={{ marginTop: 24 }}>
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            disabled={busy}
          />
          <span>Live AI enabled</span>
        </label>
      </div>
      <div className="admin-ai-actions">
        <button
          className="button button-small"
          disabled={busy}
          onClick={() => void saveConfig()}
        >
          Save AI configuration
        </button>
        <button
          className="button button-secondary button-small"
          disabled={busy || testing || !enabled || provider !== "firebase-ai"}
          onClick={() => void testInference()}
        >
          {testing ? "Asking the provider…" : "Test live inference"}
        </button>
      </div>
      <p className="auth-small">
        Stored configuration:{" "}
        {saved
          ? `${saved.provider} · ${saved.enabled ? "enabled" : "disabled"} · ${saved.model} · updated ${displayDate(saved.updatedAt)}`
          : "no runtime configuration saved yet — the build-time environment applies"}
        {secret?.configured
          ? ` · direct key stored (${secret.masked})`
          : " · no direct key stored"}
      </p>
      {testResult && (
        <div className="notice" role="status">
          <Sparkles size={18} />
          <p>{testResult}</p>
        </div>
      )}
      <h3>Direct provider key (optional)</h3>
      <div className="admin-ai-key">
        <input
          type="password"
          value={keyInput}
          onChange={(e) => setKeyInput(e.target.value)}
          maxLength={300}
          placeholder="AIza… — write-only; existing keys are never shown"
          disabled={busy}
          autoComplete="off"
          aria-label="Direct provider API key"
        />
        <button
          className="button button-secondary button-small"
          disabled={busy || !keyInput.trim()}
          onClick={() => void saveKey()}
        >
          Store key
        </button>
        <button
          className="button button-secondary button-small"
          disabled={busy || !secret?.configured}
          onClick={() => void deleteKey()}
        >
          Remove stored key
        </button>
      </div>
      <p className="auth-small">
        Keys are validated for shape only and never logged or echoed. If this
        key was ever exposed elsewhere, rotate it in Google AI Studio. Storing a
        key here does not route public traffic through it — public inference
        requires the Firebase AI Logic provider.
      </p>
      {notice && (
        <div className="notice" role="status">
          <p>{notice}</p>
        </div>
      )}
      {error && (
        <div className="notice notice-warning" role="alert">
          <p>{error}</p>
        </div>
      )}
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
