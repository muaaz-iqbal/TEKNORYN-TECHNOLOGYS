import { ModelShowcase } from "@/components/model-showcase";
import { Reveal, ProAmbient } from "@/components/pro-motion";
import { PageHeading, CTA, ButtonLink } from "@/components/ui";
import { pageMetadata } from "@/lib/site";
import { Sparkles, ShieldCheck } from "lucide-react";

export const metadata = pageMetadata(
  "AI Models — the studio AI catalog",
  "The TEKNORYN TECHNOLOGIES AI model catalog — Claude Opus, Claude Sonnet and Gemini via Firebase AI Logic. Owner-selected, consent-gated, and off by default.",
  "/ai",
);

export default function AiModelsPage() {
  return (
    <>
      <ProAmbient />
      <PageHeading
        label="AI MODEL CATALOG"
        title="Models chosen for the work."
        description="A focused catalog of model families the studio configures for AI-assisted planning, drafting and assistant work. The owner selects the active provider and model; live inference stays consent-gated and off by default."
        art="intelligence"
      />
      <div className="container page-content">
        <Reveal>
          <div
            className="panel"
            style={{
              display: "flex",
              gap: 14,
              alignItems: "flex-start",
              marginBottom: 26,
            }}
          >
            <Sparkles size={22} color="#5fc7fb" />
            <div>
              <h2 style={{ fontSize: 18, marginBottom: 6 }}>
                What “new model launch” means here
              </h2>
              <p style={{ margin: 0, fontSize: 14 }}>
                Muaaz Iqbal’s studio adds model families to its AI catalog so a
                project can pick the right trade-off: Opus for the deepest
                reasoning, Sonnet for fast everyday assistant work, and the
                integrated Gemini path through Firebase AI Logic with App Check.
                Nothing is claimed as deployed until the owner activates a
                provider in the admin panel.
              </p>
            </div>
          </div>
        </Reveal>

        <div className="content-grid">
          <Reveal className="panel" style={{ gridColumn: "1 / -1" }}>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <span
                className="deal-badge"
                style={{ display: "inline-flex", gap: 6, alignItems: "center" }}
              >
                <Sparkles size={12} /> Balanced speed
              </span>
              <span
                className="deal-badge"
                style={{ display: "inline-flex", gap: 6, alignItems: "center" }}
              >
                <ShieldCheck size={12} /> Consent-gated
              </span>
              <span
                className="deal-badge"
                style={{ display: "inline-flex", gap: 6, alignItems: "center" }}
              >
                <Sparkles size={12} /> Owner-selected
              </span>
            </div>
          </Reveal>
        </div>

        <div style={{ marginTop: 26 }}>
          <ModelShowcase />
        </div>

        <div
          className="detail-grid"
          style={{ marginTop: 34, gridTemplateColumns: "1fr 1fr" }}
        >
          <Reveal className="panel">
            <h2 style={{ fontSize: 17, marginBottom: 10 }}>
              How a model gets activated
            </h2>
            <ul
              className="check-list"
              style={{ margin: 0, padding: 0, listStyle: "none" }}
            >
              {[
                "Owner picks a provider and an explicit model in the admin panel",
                "Public AI stays off until the owner enables it",
                "Explicit prompt consent is required before any live inference",
                "App Check enforces the browser request; context stays bounded",
                "AI answers are general guidance, never binding prices or decisions",
              ].map((t) => (
                <li
                  key={t}
                  style={{ display: "flex", gap: 8, marginBottom: 10 }}
                >
                  <ShieldCheck size={16} color="#37e08a" />
                  <span style={{ fontSize: 14 }}>{t}</span>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal className="panel" delay={2}>
            <h2 style={{ fontSize: 17, marginBottom: 10 }}>
              What the assistant can and cannot do
            </h2>
            <p style={{ fontSize: 14, marginTop: 0 }}>
              The AI assistant helps with general website, app and automation
              planning. It has no tools, cannot access private enquiries or
              files, cannot take actions, and never claims a submission or
              payment was completed. Human review remains responsible for every
              answer.
            </p>
            <ButtonLink href="/ai-help/">Open AI Help</ButtonLink>
          </Reveal>
        </div>
      </div>
      <CTA />
    </>
  );
}
