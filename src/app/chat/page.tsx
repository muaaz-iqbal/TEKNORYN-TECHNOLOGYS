import Link from "next/link";
import { ChatExperience } from "@/features/chat/chat-experience";
import { Reveal, ProAmbient, StatCounter } from "@/components/pro-motion";
import { PageHeading, CTA, ButtonLink, Eyebrow } from "@/components/ui";
import { pageMetadata, jsonLd, canonicalOrigin } from "@/lib/site";
import { chatProject, studioStats } from "@/lib/content";
import { MessageSquare, ShieldCheck, Zap, Sparkles } from "lucide-react";

export const metadata = pageMetadata(
  "Studio Chat — latest project showcase",
  "Studio Chat: a fast, animated conversational experience for project planning. A public showcase of TEKNORYN TECHNOLOGIES' latest chat work — local demo, privacy-first.",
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
            name: "Studio Chat",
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
        label="LATEST PROJECT · STUDIO CHAT"
        title="Chat that feels fast. Built to feel like an app."
        description="An animated, app-like conversational experience for project planning — the studio's latest chat showcase. Try it below; everything runs locally in your browser."
        art="conversation"
      />
      <div className="container page-content">
        <Reveal>
          <div className="notice">
            <MessageSquare size={19} />
            <p>
              <strong>Showcase demo.</strong> Studio Chat is a local experience:
              replies are canned showcase responses and nothing is sent or
              stored. The live, consented AI assistant lives at{" "}
              <Link
                href="/ai-help/"
                className="text-link"
                style={{ display: "inline" }}
              >
                AI Help
              </Link>
              .
            </p>
          </div>
        </Reveal>

        <Reveal style={{ marginTop: 22 }}>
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
            <Eyebrow>WHY THIS CHAT</Eyebrow>
            <h2 style={{ fontSize: 17, marginBottom: 10 }}>
              App-like speed, human-led intent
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
            <Eyebrow>BOUNDARIES</Eyebrow>
            <h2 style={{ fontSize: 17, marginBottom: 10 }}>
              Bounded, consented, private
            </h2>
            <p style={{ fontSize: 14, marginTop: 0 }}>
              The chat surface keeps context bounded, never reads private
              enquiries, and requires explicit consent before any live AI. This
              showcase itself runs entirely in your browser.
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
              <ButtonLink href="/ai-help/" secondary>
                <Sparkles size={15} /> AI Help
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
            No chat transcripts are stored by this showcase. Clearing the
            conversation only affects this page in your browser.
          </p>
        </Reveal>
      </div>
      <CTA />
    </>
  );
}
