import Link from "next/link";
import { ChatExperience } from "@/features/chat/chat-experience";
import { Reveal, ProAmbient, StatCounter } from "@/components/pro-motion";
import { PageHeading, CTA, ButtonLink, Eyebrow } from "@/components/ui";
import { pageMetadata, jsonLd, canonicalOrigin } from "@/lib/site";
import { chatProject, studioStats, aurionShowcase } from "@/lib/content";
import { ShieldCheck, Zap, Sparkles, ArrowUpRight } from "lucide-react";

export const metadata = pageMetadata(
  "Studio Chat — Interactive AI, Engineering & Lowest-Pricing Concierge",
  "Ask TEKNORYN Studio Chat in English, Urdu, or Roman Urdu about lowest PKR/USD pricing, Next.js & Android architecture, Mizanora, or AURION 3.1 on Hugging Face.",
  "/chat",
);

export default function ChatPage() {
  return (
    <>
      <ProAmbient />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: chatProject.name,
            url: `${canonicalOrigin}/chat/`,
            description: chatProject.description,
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web, Android PWA",
            publisher: {
              "@type": "Organization",
              "@id": `${canonicalOrigin}/#organization`,
              name: "TEKNORYN TECHNOLOGIES",
              url: `${canonicalOrigin}/`,
            },
          }),
        }}
      />
      <PageHeading
        label="INTERACTIVE STUDIO CHAT · HYBRID VERCEL + LOCAL ENGINE"
        title="Ask pricing, architecture, or AURION AI — get real answers fast."
        description="Switch between Lowest Pricing, Code & Stack, or AURION 3.1 modes, tap a starter prompt in English or Roman Urdu, and export your conversation to Markdown."
        art="conversation"
      />
      <div className="container page-content">
        <Reveal>
          <ChatExperience />
        </Reveal>

        <div className="stats-strip" style={{ marginTop: 30 }}>
          {studioStats.map((stat, i) => (
            <Reveal
              className="stat-cell"
              key={stat.label}
              delay={((i % 4) + 1) as 1 | 2 | 3 | 4}
            >
              <StatCounter value={stat.value} suffix={stat.suffix} />
              <div className="stat-label">{stat.label}</div>
            </Reveal>
          ))}
        </div>

        <div
          className="detail-grid"
          style={{ marginTop: 34, gridTemplateColumns: "1fr 1fr" }}
        >
          <Reveal className="panel">
            <Eyebrow>BUILT FOR CLARITY</Eyebrow>
            <h2 style={{ fontSize: 17, marginBottom: 10 }}>
              Real numbers, stack guidance &amp; zero errors
            </h2>
            <ul
              className="check-list"
              style={{ margin: 0, padding: 0, listStyle: "none" }}
            >
              {chatProject.features.map((f) => (
                <li
                  key={f}
                  style={{ display: "flex", gap: 8, marginBottom: 10 }}
                >
                  <Zap size={16} />
                  <span style={{ fontSize: 14 }}>{f}</span>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal className="panel" delay={2}>
            <Eyebrow>NEED OFFLINE OR CUSTOM AI?</Eyebrow>
            <h2 style={{ fontSize: 17, marginBottom: 10 }}>
              Powered by Mizanora &amp; AURION 3.1 knowledge
            </h2>
            <p style={{ fontSize: 14, marginTop: 0 }}>
              Want this kind of fast bilingual assistant on your own website or
              WhatsApp — or an air-gapped local GGUF deployment powered by{" "}
              <a
                href={aurionShowcase.founderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link"
                style={{ display: "inline" }}
              >
                AURION 3.1 <ArrowUpRight size={12} />
              </a>
              ? Chatbot builds start from <strong>PKR 36,000 ($360 USD)</strong>
              .
            </p>
            <div
              style={{
                display: "flex",
                gap: 10,
                flexWrap: "wrap",
                marginTop: 14,
              }}
            >
              <ButtonLink href="/start-project/">Start a project</ButtonLink>
              <ButtonLink href="/ai/" secondary>
                <Sparkles size={15} /> Explore AURION &amp; AI Catalog
              </ButtonLink>
            </div>
          </Reveal>
        </div>

        <Reveal
          className="panel"
          style={{
            marginTop: 26,
            display: "flex",
            gap: 10,
            alignItems: "center",
          }}
        >
          <ShieldCheck size={18} />
          <p style={{ margin: 0, fontSize: 13.5, color: "var(--muted)" }}>
            Privacy guarantee: Studio Chat stores zero personal transcripts in
            any database. Estimates shown are starting launch bands; formal
            scopes are confirmed in writing via{" "}
            <Link
              href="/start-project/"
              className="text-link"
              style={{ display: "inline" }}
            >
              Start a Project
            </Link>
            .
          </p>
        </Reveal>
      </div>
      <CTA />
    </>
  );
}
