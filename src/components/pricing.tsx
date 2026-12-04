"use client";
import { useState } from "react";
import { Info, Sparkles } from "lucide-react";
import { ButtonLink, CheckItem } from "./ui";

const tiers = [
  {
    name: "A focused website",
    badge: "Most popular starter",
    pkr: "From PKR 13,500",
    usd: "From USD 135",
    oldPkr: "PKR 15,000",
    oldUsd: "USD 150",
    description:
      "Fast, SEO-ready landing page or business website with multi-theme polish and Search Console sitemaps.",
    features: [
      "Responsive mobile-first & multi-theme build",
      "WhatsApp & verified enquiry integration",
      "Google Search Console XML & Image SEO setup",
      "100% source code handover + 14-day warranty",
    ],
  },
  {
    name: "A useful application",
    badge: "Web · Store · Android",
    pkr: "From PKR 49,500",
    usd: "From USD 495",
    oldPkr: "PKR 55,000",
    oldUsd: "USD 550",
    description:
      "E-commerce storefronts, Android/PWA mobile apps (from PKR 72,000 / $720), or full-stack SaaS MVPs.",
    features: [
      "Discovery, database schema & role security",
      "Next.js, Firebase/Vercel or Kotlin Android build",
      "Milestone-based delivery & real-device QA",
      "Automated testing & full repository ownership",
    ],
  },
  {
    name: "A smarter workflow",
    badge: "AI · Bots · Sprints",
    pkr: "From PKR 36,000",
    usd: "From USD 360",
    oldPkr: "PKR 40,000",
    oldUsd: "USD 400",
    description:
      "Website/WhatsApp AI chatbots, local AURION GGUF setups, or rapid Bug-Fix & SEO sprints (from PKR 5,500 / $55).",
    features: [
      "Workflow, privacy & token-budget guardrails",
      "AURION, Gemini or Claude integration",
      "Human approval checkpoints & clean escalation",
      "Documented configuration & rate-limit safety",
    ],
  },
];

export function PricingCards() {
  const [currency, setCurrency] = useState("PKR");
  return (
    <>
      <section className="budget-scope panel">
        <div className="eyebrow">
          <Sparkles size={13} /> LOWEST TRANSPARENT DIRECT-ENGINEERING RATES
        </div>
        <h2>High-craft engineering. Zero agency markup.</h2>
        <p>
          Because TEKNORYN TECHNOLOGIES is a lean, founder-led engineering
          studio under Mizanora in Kasur, Pakistan, you work directly with the
          engineer building your product — keeping starting prices the lowest in
          their class while maintaining strict security, SEO, and code quality.
        </p>
        <div className="budget-steps">
          <span>
            <b>01</b> Pick your core outcome
          </span>
          <span>
            <b>02</b> Get 10% off your first project
          </span>
          <span>
            <b>03</b> Lock a written milestone quote
          </span>
        </div>
        <small>
          All figures include our genuine 10% first-project welcome discount —
          every final quote is confirmed in writing before work begins.
        </small>
      </section>
      <div className="currency-toggle" aria-label="Quote currency">
        {["PKR", "USD"].map((c) => (
          <button
            key={c}
            className={c === currency ? "active" : ""}
            aria-pressed={c === currency}
            onClick={() => setCurrency(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="content-grid">
        {tiers.map((t) => (
          <div className="panel price-card" key={t.name}>
            <span className="deal-badge" style={{ alignSelf: "flex-start" }}>
              {t.badge}
            </span>
            <h3 style={{ marginTop: 10 }}>{t.name}</h3>
            <div className="price">
              {currency === "PKR" ? t.pkr : t.usd}{" "}
              <s
                style={{
                  fontSize: 13,
                  fontWeight: 500,
                  opacity: 0.65,
                  marginLeft: 6,
                }}
              >
                {currency === "PKR" ? t.oldPkr : t.oldUsd}
              </s>
            </div>
            <p className="price-note">
              Proposal in {currency} · Regional starting prices apply
            </p>
            <p>{t.description}</p>
            <ul className="check-list">
              {t.features.map((f) => (
                <CheckItem key={f}>{f}</CheckItem>
              ))}
            </ul>
            <ButtonLink href={`/start-project/?currency=${currency}`}>
              Request a quote
            </ButtonLink>
          </div>
        ))}
      </div>
      <p className="pricing-note">
        Final pricing depends on scope, integrations, design complexity,
        timeline, provider costs, and ongoing support. Regional starting prices
        in the 35+ country guide below show exact local currencies with the 10%
        first-project discount; the agreed written quote always governs.
      </p>
      <div className="notice">
        <Info size={20} />
        <p>
          No surprise charges and no automatic card capture on this website:
          milestone schedules and payment methods are agreed in your written
          proposal, and domain/hosting renewals are disclosed clearly up front.
        </p>
      </div>
    </>
  );
}
