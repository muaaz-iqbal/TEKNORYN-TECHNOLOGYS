import { ArrowUpRight, Sparkles } from "lucide-react";
import { aiModels } from "@/lib/content";
import { Reveal } from "./pro-motion";

/** Animated AI model catalog — the studio's model launch showcase. */
export function ModelShowcase() {
  return (
    <>
      <div className="content-grid" style={{ marginTop: 0 }}>
        {aiModels.map((model, i) => (
          <Reveal
            href="/ai/"
            key={model.slug}
            delay={((i % 3) + 1) as 1 | 2 | 3}
            className={`model-card ${model.speed === "fast" ? "speed-fast" : ""}`}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span
                className="model-badge"
                style={{ display: "inline-flex", gap: 6, alignItems: "center" }}
              >
                <Sparkles size={12} />
                {model.badge}
              </span>
              <ArrowUpRight size={18} style={{ opacity: 0.55 }} />
            </div>
            <h3>{model.family}</h3>
            <p>{model.blurb}</p>
            <div className="best-for">
              {model.bestFor.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </Reveal>
        ))}
      </div>
      <p className="pricing-note" style={{ marginTop: 18 }}>
        The owner selects the active provider and model from the admin panel.
        Live public AI stays owner-gated and is off by default — no model is
        claimed to be deployed without explicit activation.
      </p>
    </>
  );
}
