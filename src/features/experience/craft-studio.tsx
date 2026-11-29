"use client";
import { useState } from "react";
import { ArrowUpRight, Compass, Layers3, ScanLine } from "lucide-react";
import { DecorativeArt } from "@/components/decorative-art";
import { Eyebrow, TextLink } from "@/components/ui";
const principles = [
  {
    id: "clarity",
    label: "Clarity",
    icon: Compass,
    title: "First, make the problem clear.",
    description:
      "We listen, ask useful questions, and agree on what a good outcome looks like. A shared understanding comes before a feature list.",
    note: "Start with the right question.",
  },
  {
    id: "structure",
    label: "Structure",
    icon: Layers3,
    title: "A strong foundation, by design.",
    description:
      "Thoughtful user flows, deliberate data boundaries, and a realistic scope help keep a useful product understandable and maintainable.",
    note: "Every layer has a purpose.",
  },
  {
    id: "care",
    label: "Care",
    icon: ScanLine,
    title: "The small details are the work.",
    description:
      "Readable interfaces, useful error states, testing, and a clear handover are not decorative extras. They are part of building with care.",
    note: "Considered. Reviewed. Refined.",
  },
];
export function CraftStudio() {
  const [selected, setSelected] = useState("clarity");
  const current = principles.find((item) => item.id === selected)!;
  return (
    <section
      className="section container craft-studio"
      aria-labelledby="craft-title"
    >
      <div className="craft-art-panel" data-principle={selected}>
        <DecorativeArt name="precision-layers" />
        <div className="craft-art-grid" aria-hidden="true" />
        <div className="craft-coordinate" aria-hidden="true">
          <span>FORM / FUNCTION</span>
          <span>TEKNORYN DESIGN STUDY — 01</span>
        </div>
        <div className="craft-orbit" aria-hidden="true">
          <span />
        </div>
        <div className="craft-annotation" aria-hidden="true">
          <i />
          <span>{current.note}</span>
          <ArrowUpRight size={13} />
        </div>
        <span className="craft-disclosure">
          AI-generated abstract artwork · decorative, not a product
        </span>
      </div>
      <div className="craft-copy">
        <Eyebrow>CONSIDERED AT EVERY LAYER</Eyebrow>
        <h2 id="craft-title">
          Beautiful on the surface.
          <br />
          <span>Thoughtful underneath.</span>
        </h2>
        <p>
          A good-looking interface is the beginning.
          <br className="desktop-break" /> What’s behind it matters just as
          much.
        </p>
        <div
          className="craft-controls"
          role="group"
          aria-label="Explore our design principles"
        >
          {principles.map((item) => (
            <button
              key={item.id}
              onClick={() => setSelected(item.id)}
              aria-pressed={selected === item.id}
              aria-controls="craft-principle"
            >
              <item.icon size={15} />
              {item.label}
            </button>
          ))}
        </div>
        <div
          id="craft-principle"
          className="craft-principle"
          aria-live="polite"
          aria-atomic="true"
        >
          <h3>{current.title}</h3>
          <p>{current.description}</p>
        </div>
        <TextLink href="/how-we-work">
          See the thinking behind the work
        </TextLink>
      </div>
    </section>
  );
}
