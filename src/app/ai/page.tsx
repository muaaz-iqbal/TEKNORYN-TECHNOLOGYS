import Image from "next/image";
import Link from "next/link";
import { ModelShowcase } from "@/components/model-showcase";
import { Reveal, ProAmbient } from "@/components/pro-motion";
import { PageHeading, CTA, ButtonLink, Eyebrow } from "@/components/ui";
import { aurionShowcase, parentBrand } from "@/lib/content";
import { pageMetadata, jsonLd, canonicalOrigin } from "@/lib/site";
import {
  Sparkles,
  ShieldCheck,
  Cpu,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";

export const metadata = pageMetadata(
  "AI Models & AURION 3.1 — Studio AI Catalog",
  "Explore Founder Muaaz Iqbal’s AURION 3.1 ('Everything · Organization Edition') multimodal AI suite on Hugging Face alongside Claude Opus, Claude Sonnet, and Gemini via Firebase AI Logic.",
  "/ai",
  false,
  {
    keywords: [
      "AURION 3.1",
      "Muaaz Iqbal Hugging Face",
      "Mizanora AURION",
      "offline GGUF AI Pakistan",
      "Urdu AI model",
      "TEKNORYN AI catalog",
    ],
  },
);

export default function AiModelsPage() {
  return (
    <>
      <ProAmbient />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: aurionShowcase.name,
            applicationCategory: "DeveloperApplication",
            operatingSystem: "Windows, Linux, macOS, Android (GGUF / Ollama)",
            license: "https://www.apache.org/licenses/LICENSE-2.0",
            url: aurionShowcase.founderUrl,
            sameAs: [aurionShowcase.founderUrl, aurionShowcase.orgUrl],
            description: aurionShowcase.summary,
            author: {
              "@type": "Person",
              "@id": `${canonicalOrigin}/founder/#person`,
              name: "Muaaz Iqbal",
              url: `${canonicalOrigin}/founder/`,
            },
            publisher: {
              "@type": "Organization",
              name: parentBrand.name,
              url: parentBrand.url,
            },
          }),
        }}
      />
      <PageHeading
        label="AI MODEL CATALOG · CLOUD & OFFLINE GGUF"
        title="Models chosen for the work — led by AURION 3.1."
        description="From Founder Muaaz Iqbal’s 40-model AURION 3.1 open-weights suite on Hugging Face to Claude Opus, Claude Sonnet, and App-Check-protected Gemini."
        art="intelligence"
      />
      <div className="container page-content">
        <Reveal>
          <section
            className="panel aurion-showcase-card"
            style={{ marginBottom: 28 }}
            aria-labelledby="aurion-hero-title"
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Image
                  src={parentBrand.logoSmall}
                  alt="Mizanora gold emblem"
                  width={34}
                  height={34}
                  style={{ borderRadius: 8 }}
                />
                <Eyebrow>
                  FOUNDER’S FLAGSHIP OPEN-WEIGHTS AI · MIZANORA PLATFORM
                </Eyebrow>
              </div>
              <span className="deal-badge">Apache-2.0 · 9 GGUF Tiers</span>
            </div>

            <h2 id="aurion-hero-title" style={{ marginTop: 12, fontSize: 24 }}>
              {aurionShowcase.name}
            </h2>
            <p style={{ maxWidth: 820 }}>{aurionShowcase.summary}</p>

            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: "16px 0 20px",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                gap: 10,
              }}
            >
              {aurionShowcase.highlights.map((item) => (
                <li
                  key={item}
                  style={{
                    display: "flex",
                    gap: 8,
                    alignItems: "flex-start",
                    fontSize: 13.5,
                  }}
                >
                  <CheckCircle2
                    size={16}
                    style={{
                      flexShrink: 0,
                      marginTop: 2,
                      color: "var(--accent)",
                    }}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="founder-chips">
              <a
                href={aurionShowcase.founderUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Sparkles size={14} /> Hugging Face: muaaziqbal/AURION
                <ArrowUpRight size={13} />
              </a>
              <a
                href={aurionShowcase.orgUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Cpu size={14} /> Hugging Face: mizanora/AURION
                <ArrowUpRight size={13} />
              </a>
              <Link href="/services/aurion-local-ai/">
                Commission Private Local AI <ArrowUpRight size={13} />
              </Link>
              <Link href="/insights/aurion-multimodal-ai-suite-hugging-face/">
                Read Technical Deep Dive <ArrowUpRight size={13} />
              </Link>
            </div>
          </section>
        </Reveal>

        <div style={{ marginTop: 10 }}>
          <ModelShowcase />
        </div>

        <div
          className="detail-grid"
          style={{ marginTop: 34, gridTemplateColumns: "1fr 1fr" }}
        >
          <Reveal className="panel">
            <h2 style={{ fontSize: 17, marginBottom: 10 }}>
              How studio AI governance works
            </h2>
            <ul
              className="check-list"
              style={{ margin: 0, padding: 0, listStyle: "none" }}
            >
              {[
                "Owner selects the active cloud provider and model in the Admin Vault",
                "Studio Chat (/chat/) combines our stateless Vercel API with instant local fallback",
                "Firebase AI Help (/ai-help/) stays off until owner-enabled and requires explicit prompt consent",
                "Private client data never enters public model training; air-gapped AURION GGUF is available",
                "Human engineering review governs every quote, architecture choice, and release",
              ].map((t) => (
                <li
                  key={t}
                  style={{ display: "flex", gap: 8, marginBottom: 10 }}
                >
                  <ShieldCheck size={16} style={{ color: "var(--accent)" }} />
                  <span style={{ fontSize: 14 }}>{t}</span>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal className="panel" delay={2}>
            <h2 style={{ fontSize: 17, marginBottom: 10 }}>
              Try Studio Chat or AI Help
            </h2>
            <p style={{ fontSize: 14, marginTop: 0 }}>
              Want an instant lowest-price estimate, stack comparison, or code
              architecture outline? Open our interactive{" "}
              <strong>Studio Chat</strong> or explore guided planning in{" "}
              <strong>AI Help</strong>.
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <ButtonLink href="/chat/">Open Studio Chat</ButtonLink>
              <ButtonLink href="/ai-help/" secondary>
                Open AI Help
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </div>
      <CTA />
    </>
  );
}
