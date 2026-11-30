"use client";
import { useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
function subscribeNetwork(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}
const networkSnapshot = () => !navigator.onLine;
const serverNetworkSnapshot = () => false;
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Download,
  Upload,
  ShieldCheck,
  Info,
  Save,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { SubmitBrief } from "@/features/enquiries/submit-brief";
import { services } from "@/lib/content";
import {
  emptyBrief,
  parseDraft,
  DRAFT_KEY,
  type Brief,
  briefExport,
  validateBrief,
  suggestCurrency,
} from "@/lib/intake";
export function IntakeForm() {
  const search = useSearchParams();
  const [brief, setBrief] = useState<Brief>(() => ({
    ...emptyBrief,
    currency: search.get("currency") === "USD" ? "USD" : "PKR",
  }));
  const [step, setStep] = useState(1);
  const [status, setStatus] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const offline = useSyncExternalStore(
    subscribeNetwork,
    networkSnapshot,
    serverNetworkSnapshot,
  );
  const [consent, setConsent] = useState(false);
  const update = <K extends keyof Brief>(key: K, value: Brief[K]) =>
    setBrief((prev) => ({ ...prev, [key]: value }));
  function announce(message: string) {
    setStatus(message);
    setErrors([]);
  }
  function save() {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(brief));
      announce("Draft saved on this device only. Nothing has been sent.");
    } catch {
      setErrors([
        "Your browser could not save this draft. You can still download it after review.",
      ]);
    }
  }
  function load() {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (!saved) {
        announce("No saved draft on this device.");
        return;
      }
      setBrief(parseDraft(saved));
      setConsent(false);
      setStep(1);
      announce("Local draft loaded. Review it before downloading.");
    } catch {
      setErrors([
        "The saved draft could not be read. It may be invalid or browser storage may be unavailable.",
      ]);
    }
  }
  function clear() {
    try {
      localStorage.removeItem(DRAFT_KEY);
      setBrief({ ...emptyBrief });
      setConsent(false);
      setStep(1);
      announce("Saved draft removed and form cleared.");
    } catch {
      setErrors([
        "Could not clear browser storage. Clear site data in browser settings.",
      ]);
    }
  }
  function next(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors([]);
    setStatus("");
    if (step === 3) {
      const issues = validateBrief(brief);
      if (!consent)
        issues.push(
          "Confirm you understand this brief is local and not submitted.",
        );
      if (issues.length) {
        setErrors(issues);
        return;
      }
    }
    setStep((s) => Math.min(4, s + 1));
    document.getElementById("brief-heading")?.focus();
  }
  function download() {
    const issues = validateBrief(brief);
    if (issues.length || !consent) {
      setErrors(
        issues.length
          ? issues
          : ["Please confirm the local-only notice before downloading."],
      );
      return;
    }
    const blob = new Blob([briefExport(brief)], { type: "application/json" });
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = "teknoryn-project-brief-LOCAL-COPY.json";
    a.click();
    URL.revokeObjectURL(href);
    announce(
      "Local file prepared. Downloading does not submit or cancel an enquiry; check your portal for submission status.",
    );
  }
  function text(
    key: keyof Brief,
    label: string,
    placeholder = "",
    required = false,
    multiline = false,
  ) {
    const id = `brief-${key}`;
    return (
      <div className="field">
        <label htmlFor={id}>
          {label}
          {required ? " *" : ""}
        </label>
        {multiline ? (
          <textarea
            id={id}
            value={String(brief[key])}
            onChange={(e) => update(key, e.target.value as never)}
            placeholder={placeholder}
            required={required}
            minLength={key === "problem" ? 20 : undefined}
            maxLength={6000}
          />
        ) : (
          <input
            id={id}
            value={String(brief[key])}
            onChange={(e) => update(key, e.target.value as never)}
            placeholder={placeholder}
            required={required}
            maxLength={key === "url" ? 2000 : 200}
            type={
              key === "email"
                ? "email"
                : key === "url"
                  ? "url"
                  : key === "deadline"
                    ? "date"
                    : "text"
            }
            autoComplete={
              key === "name"
                ? "name"
                : key === "email"
                  ? "email"
                  : key === "country"
                    ? "country-name"
                    : "off"
            }
          />
        )}
      </div>
    );
  }
  return (
    <>
      <div className="notice">
        <Info size={20} />
        <p>
          <strong>Your next project starts here.</strong> Prepare and review
          your brief, then choose secure submission with a verified account. A
          reference is issued only after Firebase confirms storage.
          Save/Download remain local-only options. Private attachments and
          automated email delivery are not included.
        </p>
      </div>
      <div className="form-shell">
        <aside className="form-sidebar">
          {["Your idea", "The details", "Your contact", "Review brief"].map(
            (label, i) => (
              <div
                className={`form-step ${step === i + 1 ? "active" : ""}`}
                key={label}
                aria-current={step === i + 1 ? "step" : undefined}
              >
                <span>
                  {step > i + 1 ? (
                    <Check size={13} />
                  ) : (
                    String(i + 1).padStart(2, "0")
                  )}
                </span>
                {label}
              </div>
            ),
          )}
          <p className="aside-note">
            <ShieldCheck size={18} />
            <br />
            Start with a redacted overview. Do not include passwords, identity
            documents, payment credentials, or highly confidential material.
            <br />
            <br />
            <Link className="text-link" href="/policies/privacy">
              Read the privacy draft
            </Link>
          </p>
        </aside>
        <div className="project-form">
          {offline && (
            <div className="offline-note" role="status">
              You’re offline. You can continue preparing this local brief; live
              submissions are unavailable.
            </div>
          )}
          <div className="draft-status" role="status">
            {status}
          </div>
          {errors.length > 0 && (
            <div role="alert" className="notice notice-warning">
              <div>
                {errors.map((e) => (
                  <div key={e}>{e}</div>
                ))}
                {step === 3 && (
                  <button className="text-button" onClick={() => setStep(1)}>
                    Go back and review your idea
                  </button>
                )}
              </div>
            </div>
          )}
          {step < 4 ? (
            <form onSubmit={next}>
              <h2 id="brief-heading" tabIndex={-1}>
                {
                  [
                    "Tell us about your idea.",
                    "A few practical details.",
                    "How should we reach you?",
                  ][step - 1]
                }
              </h2>
              <p className="form-subtitle">
                Step {step} of 4 · Required fields are marked with *
              </p>
              {step === 1 && (
                <>
                  <div className="field">
                    <label htmlFor="brief-type">
                      What would you like to build?
                    </label>
                    <select
                      id="brief-type"
                      value={brief.type}
                      onChange={(e) => update("type", e.target.value)}
                    >
                      <option>Not sure — help me define it</option>
                      {services.map((s) => (
                        <option key={s.slug}>{s.title}</option>
                      ))}
                    </select>
                  </div>
                  {text(
                    "problem",
                    "What problem are you trying to solve?",
                    "Tell us what is difficult today and what prompted your idea. At least 20 characters.",
                    true,
                    true,
                  )}
                  {text(
                    "goals",
                    "What would a useful outcome look like?",
                    "Describe what should become easier or possible.",
                    true,
                    true,
                  )}
                  {text(
                    "users",
                    "Who will use it?",
                    "For example: your customers, a small internal team, or students.",
                  )}
                  {text(
                    "features",
                    "Any features already in mind?",
                    "A short list is enough. We can refine this together.",
                    false,
                    true,
                  )}
                  <div className="field">
                    <label htmlFor="brief-platform">Preferred platform</label>
                    <select
                      id="brief-platform"
                      value={brief.platform}
                      onChange={(e) => update("platform", e.target.value)}
                    >
                      {[
                        "Not sure",
                        "Web",
                        "Android",
                        "Web + mobile",
                        "Other — discuss feasibility",
                      ].map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}
              {step === 2 && (
                <>
                  <div className="field-pair">
                    <div className="field">
                      <label htmlFor="brief-country">Country *</label>
                      <input
                        id="brief-country"
                        value={brief.country}
                        required
                        maxLength={100}
                        autoComplete="country-name"
                        onChange={(e) => {
                          const country = e.target.value;
                          setBrief((b) => ({ ...b, country }));
                        }}
                        onBlur={() =>
                          announce(
                            `Suggested currency: ${suggestCurrency(brief.country)}. You can choose either currency below.`,
                          )
                        }
                      />
                      <small>
                        Used for quote context, not IP-based pricing.
                      </small>
                    </div>
                    <div className="field">
                      <label htmlFor="brief-currency">
                        Preferred quote currency
                      </label>
                      <select
                        id="brief-currency"
                        value={brief.currency}
                        onChange={(e) =>
                          update("currency", e.target.value as "PKR" | "USD")
                        }
                      >
                        <option value="PKR">PKR — Pakistani rupee</option>
                        <option value="USD">USD — US dollar</option>
                      </select>
                      <small>
                        Your selection is always under your control.
                      </small>
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="brief-budget">Estimated budget range</label>
                    <select
                      id="brief-budget"
                      value={brief.budget}
                      onChange={(e) => update("budget", e.target.value)}
                    >
                      {[
                        "Prefer to discuss",
                        "Small, focused engagement",
                        "Multi-milestone project",
                        "Larger project — discovery first",
                      ].map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                    <small>
                      You can add a numeric range to your goals. This is not a
                      quote or price commitment.
                    </small>
                  </div>
                  {text("deadline", "Desired date (optional)")}
                  {text(
                    "url",
                    "Existing website or app URL (optional)",
                    "https://example.com",
                  )}
                  <div className="checkbox-field">
                    <input
                      id="brief-nda"
                      type="checkbox"
                      checked={brief.nda}
                      onChange={(e) => update("nda", e.target.checked)}
                    />
                    <label htmlFor="brief-nda">
                      I would like to discuss an NDA before sharing confidential
                      details. This request does not create an NDA.
                    </label>
                  </div>
                  <div className="upload-unavailable">
                    <span>
                      <Upload size={18} />
                      Private attachments unavailable
                    </span>
                    <p>
                      Secure storage is not configured. No file picker or public
                      image upload is offered for private project material.
                      Share a redacted text description for now.
                    </p>
                  </div>
                </>
              )}
              {step === 3 && (
                <>
                  {text(
                    "name",
                    "Your name",
                    "How should we address you?",
                    true,
                  )}
                  {text("email", "Contact email", "you@company.com", true)}
                  <div className="field">
                    <label htmlFor="brief-contact">
                      Preferred contact method
                    </label>
                    <select
                      id="brief-contact"
                      value={brief.contact}
                      onChange={(e) => update("contact", e.target.value)}
                    >
                      {["Email", "Discuss a call by email"].map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                    <small>
                      These details stay on this page until you explicitly
                      submit the reviewed brief. Save and Download remain
                      local-only.
                    </small>
                  </div>
                  <div className="checkbox-field">
                    <input
                      id="brief-consent"
                      type="checkbox"
                      checked={consent}
                      required
                      onChange={(e) => setConsent(e.target.checked)}
                    />
                    <label htmlFor="brief-consent">
                      I understand that preparation/download alone do not send
                      this brief, and the{" "}
                      <Link className="text-link" href="/policies/privacy">
                        privacy policy is a draft
                      </Link>
                      .
                    </label>
                  </div>
                  <div className="notice">
                    <ShieldCheck size={19} />
                    <p>
                      Review the downloaded file before sharing it. On a shared
                      device, avoid saving personal details and clear any local
                      draft when finished.
                    </p>
                  </div>
                </>
              )}
              <div className="form-actions">
                <button type="button" className="text-button" onClick={save}>
                  <Save size={12} /> Save local draft
                </button>
                <div>
                  {step > 1 && (
                    <button
                      type="button"
                      className="button button-secondary"
                      onClick={() => {
                        setStep((s) => s - 1);
                        setErrors([]);
                      }}
                    >
                      <ArrowLeft size={14} />
                      Back
                    </button>
                  )}
                  <button type="submit" className="button">
                    {step === 3 ? "Review brief" : "Continue"}
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div>
              <h2 id="brief-heading" tabIndex={-1}>
                Your idea, organized.
              </h2>
              <p className="form-subtitle">
                Review copy · Submit below, or save/download locally
              </p>
              <div className="notice notice-warning">
                <Info size={19} />
                <p>
                  Review your details below. Downloading is local only; use
                  Submit enquiry securely to send the reviewed brief. No
                  submission is confirmed until Firebase acknowledges it.
                </p>
              </div>
              <dl>
                {[
                  ["Project type", brief.type],
                  ["Problem", brief.problem],
                  ["Goals", brief.goals],
                  ["Target users", brief.users],
                  ["Features", brief.features],
                  ["Platform", brief.platform],
                  [
                    "Country / currency",
                    `${brief.country} · ${brief.currency}`,
                  ],
                  ["Budget", brief.budget],
                  ["Desired date", brief.deadline],
                  ["Existing URL", brief.url],
                  [
                    "NDA requested",
                    brief.nda ? "Yes — not an executed agreement" : "No",
                  ],
                  ["Name", brief.name],
                  ["Email", brief.email],
                  ["Contact method", brief.contact],
                ].map(([label, value]) => (
                  <div key={label} className="review-row">
                    <dt>{label}</dt>
                    <dd>{value || "Not specified"}</dd>
                  </div>
                ))}
              </dl>
              <SubmitBrief
                brief={brief}
                valid={consent && validateBrief(brief).length === 0}
              />
              <div className="review-actions">
                <button className="button" onClick={download}>
                  <Download size={16} />
                  Download brief
                </button>
                <button
                  className="button button-secondary"
                  onClick={() => {
                    setStep(1);
                    setStatus("");
                  }}
                >
                  Edit brief
                </button>
              </div>
              <div className="form-actions">
                <button className="text-button" onClick={save}>
                  <Save size={12} />
                  Save local draft
                </button>
                <Link className="text-link" href="/portal/">
                  View your enquiry inbox →
                </Link>
              </div>
            </div>
          )}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 22,
              gap: 15,
            }}
          >
            <button className="text-button" onClick={load}>
              Load saved draft
            </button>
            <button className="text-button" onClick={clear}>
              <Trash2 size={12} />
              Clear draft & form
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
