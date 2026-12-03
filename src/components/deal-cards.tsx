import { ArrowUpRight, Check } from "lucide-react";
import { deals, studioStats } from "@/lib/content";
import { Reveal, StatCounter } from "./pro-motion";

/** Animated offer / deal cards. */
export function DealCards() {
  return (
    <div className="deals-grid">
      {deals.map((deal, i) => (
        <Reveal
          href="/pricing/"
          key={deal.slug}
          delay={((i % 4) + 1) as 1 | 2 | 3 | 4}
          className={`deal-card ${deal.highlight ? "highlight" : ""}`}
        >
          <span className="deal-badge">{deal.badge}</span>
          <h3>{deal.title}</h3>
          <p>{deal.description}</p>
          <span
            className="service-learn"
            style={{ display: "inline-flex", marginTop: 16, gap: 6 }}
          >
            Explore offer
            <ArrowUpRight size={13} />
          </span>
        </Reveal>
      ))}
    </div>
  );
}

/** Studio stats strip with animated counters. */
export function StatsStrip() {
  return (
    <div className="stats-strip">
      {studioStats.map((stat, i) => (
        <Reveal
          className="stat-cell"
          key={stat.label}
          delay={((i % 4) + 1) as 1 | 2 | 3 | 4}
        >
          <StatValue value={stat.value} suffix={stat.suffix} />
          <div className="stat-label">{stat.label}</div>
        </Reveal>
      ))}
    </div>
  );
}

function StatValue({ value, suffix }: { value: number; suffix: string }) {
  return <StatCounter value={value} suffix={suffix} />;
}

/** Small animated checklist used inside panels. */
export function AnimatedChecklist({ items }: { items: string[] }) {
  return (
    <ul className="check-list" style={{ listStyle: "none", padding: 0 }}>
      {items.map((item, i) => (
        <Reveal as="li" key={item} delay={((i % 3) + 1) as 1 | 2 | 3}>
          <Check size={17} />
          <span>{item}</span>
        </Reveal>
      ))}
    </ul>
  );
}
