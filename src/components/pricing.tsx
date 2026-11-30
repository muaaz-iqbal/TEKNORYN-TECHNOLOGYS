"use client";
import { useState } from "react";
import { Info } from "lucide-react";
import { ButtonLink, CheckItem } from "./ui";
const tiers = [
  {
    name: "A focused website",
    description:
      "A clear online presence for your business or a specific launch.",
    features: [
      "Page and content structure",
      "Responsive development",
      "Technical SEO foundation",
      "Agreed handover",
    ],
  },
  {
    name: "A useful application",
    description:
      "A scoped product for a real workflow, team, or customer need.",
    features: [
      "Discovery and feasibility",
      "User flows and data structure",
      "Milestone-based implementation",
      "Testing and documentation",
    ],
  },
  {
    name: "A smarter workflow",
    description:
      "Targeted integrations and automation with appropriate human controls.",
    features: [
      "Workflow and privacy review",
      "Provider feasibility check",
      "Human approval checkpoints",
      "Agreed monitoring guidance",
    ],
  },
];
export function PricingCards() {
  const [currency, setCurrency] = useState("PKR");
  return (
    <>
      <section className="budget-scope panel">
        <div className="eyebrow">START LEAN. BUILD WITH INTENTION.</div>
        <h2>Keep the first release focused.</h2>
        <p>
          A smaller, clearly agreed scope can keep an initial project more
          manageable. Start with the essential outcome, defer optional extras,
          and agree any provider or ongoing costs before work begins.
        </p>
        <div className="budget-steps">
          <span>
            <b>01</b> Choose the core outcome
          </span>
          <span>
            <b>02</b> Separate must-haves from extras
          </span>
          <span>
            <b>03</b> Agree a written scope and quote
          </span>
        </div>
        <small>
          No invented “sale”, guaranteed savings, fixed starting price or
          automatic currency conversion.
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
            <h3>{t.name}</h3>
            <div className="price">Scope-based quote</div>
            <p className="price-note">
              Proposal in {currency} · No fixed public rate
            </p>
            <p>{t.description}</p>
            <ul className="check-list">
              {t.features.map((f) => (
                <CheckItem key={f}>{f}</CheckItem>
              ))}
            </ul>
            <ButtonLink href={`/start-project?currency=${currency}`}>
              Request a quote
            </ButtonLink>
          </div>
        ))}
      </div>
      <p className="pricing-note">
        Final pricing depends on scope, integrations, design complexity,
        timeline, provider costs, and ongoing support. No currency conversion or
        exchange rate is implied. Your quote will snapshot the agreed amount and
        currency, expiry, and payment terms.
      </p>
      <div className="notice">
        <Info size={20} />
        <p>
          Approved starting rates and payment instructions have not been
          configured. No payment can be made here. Bank transfer, JazzCash, or
          other eligible methods will only be offered after the founder
          configures and confirms them.
        </p>
      </div>
    </>
  );
}
