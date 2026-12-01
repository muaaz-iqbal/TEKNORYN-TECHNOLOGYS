"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  detectCountry,
  discountPercent,
  formatMoney,
  international,
  priceFor,
  priceServices,
  type Country,
} from "@/lib/geo-pricing";

type AnswerState = {
  service?: string;
  region?: string;
  budget?: string;
  timeline?: string;
  features?: string;
  name?: string;
  contact?: string;
};

type Message = { from: "bot" | "user"; text: string };

const serviceOptions = [
  ...priceServices.filter((s) => !s.recurring).map((s) => s.label),
  "Something else",
];
const regionOptions = [
  "Pakistan",
  "Gulf (UAE · Saudi · Qatar …)",
  "Europe / UK",
  "North America",
  "Australia & NZ",
  "Worldwide / other",
];
const timelineOptions = [
  "ASAP — 2 to 4 weeks",
  "1–2 months",
  "3–6 months",
  "Still exploring",
];
const featureOptions = [
  "Domain + hosting included",
  "Bilingual (Urdu + English)",
  "Payment gateway",
  "WhatsApp ordering / contact",
  "Admin dashboard",
  "User accounts / login",
  "AI assistant",
  "Blog / CMS",
];

const botBubble = {
  alignSelf: "flex-start",
  background: "rgba(150,200,255,.08)",
  border: "1px solid rgba(140,190,255,.18)",
  borderRadius: 14,
  borderBottomLeftRadius: 4,
  padding: "10px 14px",
  maxWidth: "88%",
  fontSize: 14,
  lineHeight: 1.55,
} as const;
const userBubble = {
  alignSelf: "flex-end",
  background: "linear-gradient(135deg,#123763,#0d2a52)",
  border: "1px solid rgba(120,180,255,.35)",
  borderRadius: 14,
  borderBottomRightRadius: 4,
  padding: "10px 14px",
  maxWidth: "88%",
  fontSize: 14,
  lineHeight: 1.55,
} as const;
const chipStyle = (picked: boolean) =>
  ({
    padding: "8px 14px",
    borderRadius: 999,
    border: "1px solid rgba(120,180,255,.4)",
    background: picked ? "#123763" : "transparent",
    color: "inherit",
    cursor: "pointer",
    fontSize: 13,
  }) as const;
const optionButtonStyle = {
  ...chipStyle(false),
  borderRadius: 12,
  textAlign: "left",
  width: "100%",
} as const;
const inputStyle = {
  padding: "9px 14px",
  borderRadius: 10,
  background: "#0a1830",
  color: "#e8f2ff",
  border: "1px solid rgba(120,180,255,.35)",
  fontSize: 14,
} as const;

function summaryText(answers: AnswerState, country: Country): string {
  return [
    "TEKNORYN project plan (draft from the Planner Assistant)",
    `• Build: ${answers.service ?? "—"}`,
    `• Region: ${answers.region ?? "—"}`,
    `• Budget band: ${answers.budget ?? "—"}`,
    `• Timeline: ${answers.timeline ?? "—"}`,
    `• Must-haves: ${answers.features ?? "—"}`,
    `• Contact: ${answers.name || "—"} · ${answers.contact || "—"}`,
    `• Prices discussed for: ${country.flag} ${country.name} (${country.currency})`,
    `• Note: ${discountPercent}% first-project discount for new clients, confirmed in the written quote`,
  ].join("\n");
}

export function RequirementChat() {
  const [country, setCountry] = useState<Country>(international);
  const [stage, setStage] = useState(0);
  const [messages, setMessages] = useState<Message[]>([
    {
      from: "bot",
      text: "Assalam-o-Alaikum and hello! I am the TEKNORYN planner. I ask a few short questions and turn your idea into a clear brief — aap Urdu ya English mein jawab de sakte hain. Nothing is sent anywhere; this runs entirely in your browser.",
    },
    {
      from: "bot",
      text: "What would you like to build? — Sab se pehle: kya banana hai?",
    },
  ]);
  const [answers, setAnswers] = useState<AnswerState>({});
  const [picked, setPicked] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const languages = navigator.languages?.length
          ? Array.from(navigator.languages)
          : navigator.language
            ? [navigator.language]
            : [];
        setCountry(detectCountry(timeZone, languages));
      } catch {
        setCountry(international);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const budgetOptions = useMemo(() => {
    const bands = [
      "starter-website",
      "business-website",
      "ecommerce-store",
      "web-app-mvp",
    ].map((id) => priceServices.find((s) => s.id === id)!);
    const [b0, b1, b2, b3] = bands.map((b) =>
      formatMoney(priceFor(b, country).final, country),
    );
    return [
      `Under ${b0}`,
      `${b0} – ${b1}`,
      `${b1} – ${b2}`,
      `${b3}+`,
      "Not sure yet",
    ];
  }, [country]);

  function questionFor(step: number): string {
    switch (step) {
      case 1:
        return `Where will most of your customers be?${
          country.code !== "INT"
            ? ` (${country.flag} ${country.name} detected — pick below or choose another.)`
            : ""
        }`;
      case 2:
        return `Rough first budget in ${country.currency}? The bands below already include the ${discountPercent}% first-project discount.`;
      case 3:
        return "When would you like it live?";
      case 4:
        return "Which of these matter to you? Pick any, then confirm.";
      case 5:
        return "Last step — your name and an email or WhatsApp number. Optional, but it helps us reply properly.";
      default:
        return "Shukriya! Here is your draft brief 👇";
    }
  }

  function push(message: Message) {
    setMessages((prev) => [...prev, message]);
  }

  function choose(label: string, field: keyof AnswerState) {
    push({ from: "user", text: label });
    setAnswers((prev) => ({ ...prev, [field]: label }));
    const next = stage + 1;
    setStage(next);
    push({ from: "bot", text: questionFor(next) });
  }

  function confirmFeatures() {
    const value = picked.length ? picked.join(", ") : "Nothing specific yet";
    push({ from: "user", text: value });
    setAnswers((prev) => ({ ...prev, features: value }));
    const next = stage + 1;
    setStage(next);
    push({ from: "bot", text: questionFor(next) });
  }

  function confirmContact(skip = false) {
    if (!skip && (name || contact)) {
      push({
        from: "user",
        text: `${name || "—"} · ${contact || "—"}`,
      });
      setAnswers((prev) => ({ ...prev, name, contact }));
    } else {
      push({ from: "user", text: "I will share contact details later." });
      setAnswers((prev) => ({ ...prev, name: "", contact: "" }));
    }
    const next = stage + 1;
    setStage(next);
    push({ from: "bot", text: questionFor(next) });
  }

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(summaryText(answers, country));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      const area = document.createElement("textarea");
      area.value = summaryText(answers, country);
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  }

  const progress =
    stage < 5
      ? `Question ${stage + 1} of 5`
      : stage === 5
        ? "Almost done"
        : "Draft ready";

  return (
    <div
      className="panel"
      style={{ padding: 22, display: "flex", flexDirection: "column", gap: 14 }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: 10,
        }}
      >
        <strong>TEKNORYN Planner Assistant</strong>
        <span style={{ fontSize: 12, opacity: 0.7 }}>{progress}</span>
      </div>
      <div
        aria-live="polite"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 10,
          minHeight: 120,
        }}
      >
        {messages.map((m, i) => (
          <div key={i} style={m.from === "bot" ? botBubble : userBubble}>
            {m.text}
          </div>
        ))}
      </div>

      {stage === 0 &&
        serviceOptions.map((label) => (
          <button
            key={label}
            style={optionButtonStyle}
            onClick={() => choose(label, "service")}
          >
            {label}
          </button>
        ))}

      {stage === 1 &&
        regionOptions.map((label) => (
          <button
            key={label}
            style={optionButtonStyle}
            onClick={() => choose(label, "region")}
          >
            {label}
          </button>
        ))}

      {stage === 2 &&
        budgetOptions.map((label) => (
          <button
            key={label}
            style={optionButtonStyle}
            onClick={() => choose(label, "budget")}
          >
            {label}
          </button>
        ))}

      {stage === 3 &&
        timelineOptions.map((label) => (
          <button
            key={label}
            style={optionButtonStyle}
            onClick={() => choose(label, "timeline")}
          >
            {label}
          </button>
        ))}

      {stage === 4 && (
        <>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            {featureOptions.map((label) => (
              <button
                key={label}
                style={chipStyle(picked.includes(label))}
                aria-pressed={picked.includes(label)}
                onClick={() =>
                  setPicked((prev) =>
                    prev.includes(label)
                      ? prev.filter((f) => f !== label)
                      : [...prev, label],
                  )
                }
              >
                {label}
              </button>
            ))}
          </div>
          <button
            className="button button-small"
            style={{ alignSelf: "flex-start" }}
            onClick={confirmFeatures}
          >
            Confirm selection
          </button>
        </>
      )}

      {stage === 5 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <label style={{ fontSize: 13 }}>
            Your name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{ ...inputStyle, width: "100%", marginTop: 4 }}
              autoComplete="name"
            />
          </label>
          <label style={{ fontSize: 13 }}>
            Email or WhatsApp number
            <input
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              style={{ ...inputStyle, width: "100%", marginTop: 4 }}
              autoComplete="email"
            />
          </label>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              className="button button-small"
              onClick={() => confirmContact(false)}
            >
              Continue
            </button>
            <button
              className="button button-small"
              style={{ background: "transparent" }}
              onClick={() => confirmContact(true)}
            >
              Skip for now
            </button>
          </div>
        </div>
      )}

      {stage >= 6 && (
        <div
          style={{
            border: "1px solid rgba(120,180,255,.35)",
            borderRadius: 14,
            padding: 16,
            display: "flex",
            flexDirection: "column",
            gap: 10,
            background: "rgba(10,24,48,.5)",
          }}
        >
          <strong>Your draft brief</strong>
          <ul className="check-list" style={{ margin: 0 }}>
            <li>Build: {answers.service}</li>
            <li>Region: {answers.region}</li>
            <li>Budget band: {answers.budget}</li>
            <li>Timeline: {answers.timeline}</li>
            <li>Must-haves: {answers.features}</li>
            <li>
              Contact: {answers.name || "—"} · {answers.contact || "—"}
            </li>
            <li>
              New clients get a {discountPercent}% first-project discount,
              confirmed in the written quote.
            </li>
          </ul>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              className="button button-small"
              style={{ alignSelf: "flex-start" }}
              onClick={copySummary}
            >
              {copied ? "Copied ✓" : "Copy summary"}
            </button>
            <Link className="button button-small" href="/start-project">
              Continue to the project brief
            </Link>
          </div>
          <p style={{ fontSize: 12, opacity: 0.75 }}>
            This planner is fixed guidance logic, not live AI. Submitting the
            formal brief requires a verified account; the planner itself never
            sends or stores anything.
          </p>
        </div>
      )}

      <p style={{ fontSize: 12, opacity: 0.65, marginTop: "auto" }}>
        Browser-only planner. No IP lookup, no location tracking, no storage —
        region is detected from your own browser language and timezone, and you
        can change it by reloading after picking a different language or region.
      </p>
    </div>
  );
}
