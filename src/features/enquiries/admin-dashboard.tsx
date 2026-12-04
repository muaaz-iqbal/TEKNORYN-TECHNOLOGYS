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
  Download,
  Server,
  KeyRound,
} from "lucide-react";
import { useAccount } from "@/features/account/auth-provider";
import { CheckItem } from "@/components/ui";
import { enquiryError } from "@/lib/enquiries";
import { canonicalOrigin } from "@/lib/site";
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
  HybridCloudPanel,
  SessionClaimsPanel,
} from "@/features/admin/admin-panels";

type Entry = { id: string; data: DocumentData };

const tabLabels = [
  ["overview", "Executive Overview", LayoutDashboard],
  ["analytics", "Live Analytics", BarChart3],
  ["quote", "Quote & Proposal Builder", Calculator],
  ["search", "GSC & Sitemaps", Search],
  ["cloud", "Vercel + Firebase", Server],
  ["session", "Session & Claims", KeyRound],
  ["ai", "AI Agent Vault", Sparkles],
  ["variables", "Site Variables", Settings2],
  ["site", "Build Config", Globe2],
] as const;

type TabKey = (typeof tabLabels)[number][0];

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

function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AdminToolkit() {
  const [tab, setTab] = useState<TabKey>("overview");

  return (
    <section
      className="panel admin-toolkit"
      aria-labelledby="admin-toolkit-title"
    >
      <div className="admin-header-bar">
        <div>
          <span className="eyebrow">
            <ShieldCheck size={14} />
            EXECUTIVE ADMIN CONTROL CENTER
          </span>
          <h2 id="admin-toolkit-title">
            Studio Operations &amp; Cloud Command.
          </h2>
          <p style={{ marginBottom: 0 }}>
            Real-time CRM pipeline, regional proposal builder, Mizanora-grade
            Search Console sitemaps, Vercel + Firebase hybrid status, and AI
            runtime controls.
          </p>
        </div>
        <div className="admin-badge-cluster">
          <span className="admin-pill">
            <ShieldCheck size={13} /> Verified Admin Claim
          </span>
          <span className="admin-pill">
            <Globe2 size={13} /> teknoryn.web.app
          </span>
        </div>
      </div>

      <div className="filter-tabs" aria-label="Admin panel sections">
        {tabLabels.map(([key, label, Icon]) => (
          <button
            type="button"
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
      {tab === "search" && <SearchConsolePanel />}
      {tab === "cloud" && <HybridCloudPanel />}
      {tab === "session" && <SessionClaimsPanel />}
      {tab === "ai" && <AiAgentSettings />}
      {tab === "variables" && <VariablesPanel />}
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
              const code = String((e as { code?: string })?.code || "");
              if (code.includes("permission-denied")) {
                setEntries([]);
                setError("");
              } else {
                setError(enquiryError(e));
              }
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

  function exportCsv() {
    const header = [
      "id",
      "status",
      "ownerEmail",
      "clientName",
      "type",
      "budget",
    ];
    const rows = entries.map((e) => [
      e.id,
      String(e.data.status || ""),
      String(e.data.ownerEmail || ""),
      String(e.data.brief?.name || ""),
      String(e.data.brief?.type || ""),
      String(e.data.brief?.budget || ""),
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","))
      .join("\n");
    downloadTextFile("teknoryn-enquiries-export.csv", csv, "text/csv");
  }

  function exportJson() {
    const payload = entries.map((e) => ({
      id: e.id,
      status: e.data.status,
      ownerEmail: e.data.ownerEmail,
      brief: e.data.brief,
    }));
    downloadTextFile(
      "teknoryn-enquiries-export.json",
      JSON.stringify(payload, null, 2),
      "application/json",
    );
  }

  return (
    <div className="admin-overview">
      {loading && <p role="status">Loading the latest enquiry overview…</p>}
      {error && (
        <div className="notice notice-warning" role="alert">
          <Info size={18} />
          <p>
            {error} The overview requires deployed Firestore admin rules;
            without them nothing is fabricated or simulated.
          </p>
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
          <div className="stat-grid">
            <div className="stat-card">
              <strong>{entries.length}</strong>
              <span>Loaded (latest 25)</span>
            </div>
            <div className="stat-card stat-new">
              <strong>{counts.new}</strong>
              <span>New / Needs Triage</span>
            </div>
            <div className="stat-card">
              <strong>{counts.in_review}</strong>
              <span>In Active Review</span>
            </div>
            <div className="stat-card">
              <strong>{counts.closed}</strong>
              <span>Completed / Closed</span>
            </div>
            <div className="stat-card">
              <strong style={{ fontSize: 16 }}>
                {newest ? displayDate(newest) : "—"}
              </strong>
              <span>Latest Submission</span>
            </div>
          </div>

          <div className="admin-ai-actions">
            <button
              type="button"
              className="button button-secondary button-small"
              disabled={entries.length === 0}
              onClick={exportCsv}
            >
              <Download size={14} /> Export CSV
            </button>
            <button
              type="button"
              className="button button-secondary button-small"
              disabled={entries.length === 0}
              onClick={exportJson}
            >
              <Download size={14} /> Export JSON
            </button>
          </div>

          <p className="auth-small">
            All figures stream live from Firestore with server-verified boolean{" "}
            <code>admin</code> claims. Zero sample records are ever injected.
          </p>
        </>
      )}
    </div>
  );
}

function QuoteHelper() {
  const [code, setCode] = useState("PK");
  const [serviceId, setServiceId] = useState(priceServices[0].id);
  const [includeDiscount, setIncludeDiscount] = useState(true);
  const [copied, setCopied] = useState(false);

  const country: Country = countryByCode(code) || international;
  const service =
    priceServices.find((s) => s.id === serviceId) || priceServices[0];
  const { base, final } = priceFor(service, country);
  const activePrice = includeDiscount ? final : base;

  const proposalText = [
    `TEKNORYN TECHNOLOGIES — Regional Scope Estimate`,
    `Service: ${service.label}${service.recurring ? " (monthly)" : ""}`,
    `Region: ${country.flag} ${country.name} (${country.currency})`,
    `Starting Investment: ${formatMoney(activePrice, country)}${
      includeDiscount
        ? ` (includes ${discountPercent}% first-project welcome offer; standard rate ${formatMoney(base, country)})`
        : ""
    }`,
    `Next Step: Written milestone scope & timeline confirmation at https://teknoryn.web.app/start-project/`,
  ].join("\n");

  return (
    <div className="admin-quote">
      <p>
        Generate a clean, ready-to-send regional proposal block for WhatsApp or
        email using TEKNORYN’s published pricing table.
      </p>
      <div className="admin-quote-controls">
        <label>
          Client region &amp; currency
          <select
            className="admin-select"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setCopied(false);
            }}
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
          Service package
          <select
            className="admin-select"
            value={serviceId}
            onChange={(e) => {
              setServiceId(e.target.value);
              setCopied(false);
            }}
          >
            {priceServices.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
                {s.recurring ? " (monthly)" : ""}
              </option>
            ))}
          </select>
        </label>
        <label className="checkbox-field" style={{ marginTop: 28 }}>
          <input
            type="checkbox"
            checked={includeDiscount}
            onChange={(e) => {
              setIncludeDiscount(e.target.checked);
              setCopied(false);
            }}
          />
          <span>Apply {discountPercent}% new-client offer</span>
        </label>
      </div>

      <div className="quote-result" aria-live="polite">
        <div>
          <strong style={{ fontSize: 24 }}>
            {formatMoney(activePrice, country)}
          </strong>
          {includeDiscount && base !== final && (
            <s style={{ marginLeft: 10, opacity: 0.7 }}>
              {formatMoney(base, country)}
            </s>
          )}
          <span
            className="auth-small"
            style={{ display: "block", marginTop: 6 }}
          >
            {country.flag} {country.name} · {country.languages}
          </span>
        </div>
        <button
          type="button"
          className="button button-small"
          onClick={async () => {
            const ok = await copyText(proposalText);
            if (ok) {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 2500);
            }
          }}
        >
          {copied ? (
            <>
              <Check size={14} /> Proposal copied
            </>
          ) : (
            <>
              <Copy size={14} /> Copy proposal block
            </>
          )}
        </button>
      </div>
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
        } catch {
          // Use build-time defaults silently if settings/ai Firestore rules are not yet pushed
        }
      })
      .catch(() => undefined);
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
    }, "Firebase confirmed the AI configuration.");
  }

  async function saveKey() {
    await run(async () => {
      const db = await enquiryDatabase();
      await saveAiSecretKey(db, uid, keyInput);
      setSecret(await readAiSecretStatus(db));
      setKeyInput("");
    }, "Firebase confirmed the key was stored in settings/aiSecret.");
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
          : "Provider did not return an answer. Check App Check & quotas.",
      );
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="admin-ai">
      <p>
        Control live AI availability, model selection, and admin-only vault keys
        without redeploying.
      </p>
      <ul className="check-list">
        <CheckItem>
          <strong>Public AI Help (Firebase AI Logic):</strong> Serving key stays
          server-side behind Firebase App Check.
        </CheckItem>
        <CheckItem>
          <strong>Admin Secret Vault (settings/aiSecret):</strong> Readable only
          by verified admins and never echoed back to browsers.
        </CheckItem>
      </ul>
      <div className="admin-quote-controls">
        <label>
          Provider
          <select
            className="admin-select"
            value={provider}
            onChange={(e) => {
              const next = e.target.value as AiRuntimeSettings["provider"];
              setProvider(next);
              const first = aiModelCatalog[next].models[0];
              if (first) setModel(first);
            }}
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
            className="admin-select"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            disabled={busy}
          >
            {aiModelCatalog[provider].models.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>
        <label className="checkbox-field" style={{ marginTop: 28 }}>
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
          type="button"
          className="button button-small"
          disabled={busy}
          onClick={() => void saveConfig()}
        >
          Save AI configuration
        </button>
        <button
          type="button"
          className="button button-secondary button-small"
          disabled={busy || testing || !enabled || provider !== "firebase-ai"}
          onClick={() => void testInference()}
        >
          {testing ? "Testing…" : "Test live inference"}
        </button>
      </div>
      <p className="auth-small">
        Stored:{" "}
        {saved
          ? `${saved.provider} · ${saved.enabled ? "enabled" : "disabled"} · ${saved.model} · updated ${displayDate(saved.updatedAt)}`
          : "build-time defaults active"}
        {secret?.configured
          ? ` · vault key (${secret.masked})`
          : " · vault empty"}
      </p>
      {testResult && (
        <div className="notice" role="status">
          <Sparkles size={18} />
          <p>{testResult}</p>
        </div>
      )}
      <h3 style={{ marginTop: 18 }}>Direct provider key vault (optional)</h3>
      <div className="admin-ai-key">
        <input
          type="password"
          value={keyInput}
          onChange={(e) => setKeyInput(e.target.value)}
          maxLength={300}
          placeholder="Write-only key vault — never displayed back"
          disabled={busy}
          autoComplete="off"
          aria-label="Direct provider API key"
        />
        <button
          type="button"
          className="button button-secondary button-small"
          disabled={busy || !keyInput.trim()}
          onClick={() => void saveKey()}
        >
          Store key
        </button>
        <button
          type="button"
          className="button button-secondary button-small"
          disabled={busy || !secret?.configured}
          onClick={() => void deleteKey()}
        >
          Remove key
        </button>
      </div>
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
  const aiEnabled = process.env.NEXT_PUBLIC_FIREBASE_AI_ENABLED === "true";
  const businessEmail =
    process.env.NEXT_PUBLIC_BUSINESS_EMAIL || "mezanora.market@gmail.com";

  const rows: [string, string, typeof Mail][] = [
    ["Canonical Production Origin", `${canonicalOrigin}/`, Globe2],
    ["Public Contact Email", businessEmail, Mail],
    ["WhatsApp Direct Line", "+92 306 2015326", MessageSquare],
    [
      "Build-Time AI Flag",
      aiEnabled
        ? "Enabled at build time"
        : "OFF by default (controllable via AI Agent Vault tab)",
      Sparkles,
    ],
    [
      "Sitemap & SEO Architecture",
      "Mizanora-style XML Index + Founder Image Sitemap + RSS 2.0 + llms.txt",
      Search,
    ],
  ];

  return (
    <div className="admin-site-status">
      <p>
        Compiled public environment &amp; architecture summary. No private
        credentials are embedded in browser code.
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
          Admin claim grants and Firestore rule releases run exclusively through
          out-of-band owner scripts (<code>scripts/admin-claims.mjs</code>) and
          GitHub Actions.
        </p>
      </div>
    </div>
  );
}
