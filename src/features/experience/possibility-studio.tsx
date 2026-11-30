"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Layers3,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { banners } from "@/lib/banners";
import { BannerArt } from "@/components/banner-art";
import { MotionToggle } from "./motion";
export function PossibilityStudio() {
  const [selected, setSelected] = useState(0);
  const item = banners[selected];
  function move(delta: number) {
    setSelected((index) => (index + delta + banners.length) % banners.length);
  }
  return (
    <section
      className="section container possibility-studio"
      aria-labelledby="possibility-title"
    >
      <div className="section-top">
        <div>
          <div className="eyebrow">
            <span />
            THE POSSIBILITY STUDIO
          </div>
          <h2 id="possibility-title">
            A little imagination.
            <br />
            <span>A clear direction.</span>
          </h2>
        </div>
        <p className="possibility-intro">
          Explore the shape of your next idea.
          <br />
          Ten perspectives. Your own starting point.
        </p>
      </div>
      <div className="possibility-stage">
        <div className="possibility-image" key={item.id}>
          <BannerArt name={item.id} />
          <div className="possibility-scan" aria-hidden="true" />
        </div>
        <div className="possibility-copy">
          <div className="possibility-number" aria-hidden="true">
            {String(selected + 1).padStart(2, "0")}
            <span>/ 10</span>
          </div>
          <div className="eyebrow">{item.label}</div>
          <h3>{item.title}</h3>
          <p>{item.description}</p>
          <Link className="button button-secondary" href={item.href}>
            Explore this direction
            <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="possibility-controls">
          <div className="possibility-arrows">
            <button
              className="icon-button"
              aria-label="Previous direction"
              onClick={() => move(-1)}
            >
              <ArrowLeft size={18} />
            </button>
            <span aria-live="polite" aria-atomic="true">
              {String(selected + 1).padStart(2, "0")} / 10 · {item.label}
            </span>
            <button
              className="icon-button"
              aria-label="Next direction"
              onClick={() => move(1)}
            >
              <ArrowRight size={18} />
            </button>
          </div>
          <MotionToggle />
        </div>
      </div>
      <div
        className="possibility-chips"
        role="group"
        aria-label="Choose a direction"
      >
        {banners.map((banner, index) => (
          <button
            key={banner.id}
            type="button"
            aria-pressed={index === selected}
            onClick={() => setSelected(index)}
          >
            {String(index + 1).padStart(2, "0")}
            <span>{banner.label}</span>
          </button>
        ))}
      </div>
      <div className="studio-principles">
        <span>
          <Layers3 size={16} />A considered digital foundation
        </span>
        <span>
          <Sparkles size={16} />
          AI assistance, never blind automation
        </span>
        <span>
          <ShieldCheck size={16} />
          Human approval for consequential steps
        </span>
      </div>
      <p className="art-disclosure">
        Original AI-generated abstract artwork. Visual inspiration—not client
        work or a guarantee of delivery.
      </p>
    </section>
  );
}
