import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Github,
  Mail,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  GraduationCap,
  Languages,
  HeartHandshake,
  Cpu,
  Globe2,
  Camera,
  CheckCircle2,
} from "lucide-react";
import { aurionShowcase, founderPhotos, parentBrand } from "@/lib/content";
import { Eyebrow, TextLink, ButtonLink } from "./ui";

const skills = [
  {
    group: "Full-Stack Web & Next.js",
    items: [
      "Next.js 15/16",
      "React 19",
      "TypeScript (Strict)",
      "Multi-Theme UI Systems",
      "Installable PWAs",
      "WCAG 2.2 AA Contrast",
    ],
  },
  {
    group: "AI Models, GGUF & Agents",
    items: [
      "AURION 3.1 Creator (Hugging Face)",
      "GGUF Quantization (0.6GB–233GB)",
      "Ollama & Local SQLite Memory",
      "Gemini & Claude Orchestration",
      "Urdu / Roman-Urdu AI",
      "WhatsApp AI Bots",
    ],
  },
  {
    group: "Android & Systems Coding",
    items: [
      "Kotlin",
      "Jetpack Compose",
      "Python 3.8+",
      "Asaan Lang Interpreter",
      "60fps Budget-Phone Tuning",
      "Windows / CLI Tooling",
    ],
  },
  {
    group: "Cloud, DevOps & Security",
    items: [
      "Firebase Auth · Firestore · Hosting",
      "Vercel Fluid Compute APIs",
      "Host-Pinned CSP & HSTS",
      "GitHub Actions CI/CD",
      "Playwright E2E Suites",
    ],
  },
  {
    group: "Media & Live Broadcast",
    items: [
      "HLS Live Players (hls.js)",
      "FFmpeg 24/7 Pipelines",
      "Xtream & EPG Systems",
      "IMDb-Backed Catalogues",
    ],
  },
  {
    group: "Search & Growth Engineering",
    items: [
      "Google Search Console XML/Image",
      "Schema.org JSON-LD Graphs",
      "Core Web Vitals",
      "Urdu & English Copy",
    ],
  },
] as const;

const ventures: {
  name: string;
  role: string;
  summary: string;
  stack: string;
  period: string;
  href?: string;
}[] = [
  {
    name: "Mizanora Platform (Parent Ecosystem)",
    role: "Founder & Chief Architect",
    summary:
      "Parent digital ecosystem uniting TEKNORYN TECHNOLOGIES, the 11,000+ product halal marketplace, Noor AI assistant, AURION open-weights AI, and 38+ public tools.",
    stack: "mizanoraorg.web.app · Next.js · Firebase · AI",
    period: "2025 → present",
    href: parentBrand.url,
  },
  {
    name: "AURION 3.1 — Everything · Organization Edition",
    role: "Creator & Lead AI Engineer",
    summary:
      "Apache-2.0 multimodal AI suite on Hugging Face orchestrating 40 models across text, code, vision, Urdu TTS/STT, video, music, and offline Ollama + SQLite memory (9 GGUF tiers from 0.6 GB to 233 GB).",
    stack: "Hugging Face · GGUF · Qwen3-8B Custom · Ollama · SQLite",
    period: "2026 → present",
    href: aurionShowcase.founderUrl,
  },
  {
    name: "TEKNORYN TECHNOLOGIES",
    role: "Founder & Lead Engineer",
    summary:
      "Mizanora’s commercial software, Android app, Next.js web, and AI solutions studio delivering enterprise-grade engineering at transparent, ultra-accessible regional prices.",
    stack: "Next.js 16 · TypeScript · Firebase · Vercel",
    period: "2026 → present",
    href: "/about/",
  },
  {
    name: "Asaan Lang",
    role: "Language Designer & Creator",
    summary:
      "Pakistan-first programming language — think in Urdu, code in clean Roman Urdu, backed by an open-source interpreter and documentation.",
    stack: "Python 3.8+ · TypeScript · MIT License",
    period: "2026",
    href: parentBrand.url,
  },
  {
    name: "BarakatWave TV & IPTV Suite",
    role: "Creator",
    summary:
      "High-speed live-TV platform spanning 800+ channels, IMDb-backed cinema discovery, and lightweight browser/mobile HLS playback.",
    stack: "hls.js · FFmpeg · IMDb API · PWA",
    period: "2025 → 2026",
    href: "https://barakatwave.vercel.app",
  },
  {
    name: "SIRAVEX",
    role: "Builder",
    summary:
      "Installable PWA universal IPTV and media player built around one rule: real playback features only, zero simulated controls.",
    stack: "TypeScript · React · PWA · hls.js",
    period: "2026",
  },
  {
    name: "Mizanora WhatsApp AI & Cloud Android",
    role: "Builder",
    summary:
      "Automated bilingual WhatsApp customer/workflow assistant and cloud-accessible Android tooling built under the Mizanora umbrella.",
    stack: "Node.js · Webhooks · Android · Cloud",
    period: "2026",
  },
  {
    name: "M1 Traders & MI Trade Master",
    role: "Founder & Developer",
    summary:
      "Educational chart-reading, discipline, and paper-trading Android software (`Kotlin + Jetpack Compose`) teaching technical analysis with zero real-money risk.",
    stack: "Kotlin · Jetpack Compose · Chart Analytics",
    period: "2025 → 2026",
  },
  {
    name: "StreamForge 24/7 & MIZANORA TV LIVE",
    role: "Builder",
    summary:
      "Self-healing 24/7 automated broadcast pipelines powered by FFmpeg and GitHub Actions without expensive dedicated transcoding servers.",
    stack: "FFmpeg · GitHub Actions · Node.js",
    period: "2026",
  },
] as const;

const timeline = [
  {
    period: "2023 → 2024",
    title: "Self-taught systems & mobile-first discipline.",
    body: "Started shipping complete web tools and storefronts from Kasur, Punjab — testing every screen on everyday Android hardware until it ran at 60fps.",
  },
  {
    period: "2025 → present",
    title: "Mizanora scales to 11,000+ products & 38 free tools.",
    body: "Built Mizanora’s halal digital marketplace, Noor AI assistant, Search Console multi-sitemap architecture, and ecosystem hub at mizanoraorg.web.app.",
  },
  {
    period: "2025 → Oct 2026",
    title: "90+ public repositories & 800+ live channels.",
    body: "Shipped 13.7 MB of handwritten open-source code across BarakatWave TV, Asaan Lang, SIRAVEX, StreamForge 24/7, and Android utilities.",
  },
  {
    period: "November 2026",
    title: "Resilience & multi-host architecture.",
    body: "Following an unexpected automated suspension of @muaaziqbalvip, rebuilt cleanly in public on github.com/muaaz-iqbal and mizanoraorg.web.app with multi-cloud redundancy — now a standard guarantee for every TEKNORYN client.",
  },
  {
    period: "2026 → present",
    title: "AURION 3.1 on Hugging Face & TEKNORYN TECHNOLOGIES.",
    body: "Published AURION 3.1 (“Everything · Organization Edition”) on Hugging Face (muaaziqbal/AURION & mizanora/AURION) and launched TEKNORYN TECHNOLOGIES to deliver world-class software at accessible regional rates.",
  },
] as const;

const principles = [
  {
    icon: ShieldCheck,
    title: "Halal earning, honest claims.",
    body: "Real features only, nothing faked: no invented reviews, no hidden fees, and genuine human engineering accountability.",
  },
  {
    icon: Cpu,
    title: "Cloud + offline AI mastery.",
    body: "From Firebase/Vercel cloud assistants to 100% private offline AURION GGUF deployments, models are chosen to fit your privacy and budget.",
  },
  {
    icon: HeartHandshake,
    title: "Built by hand, tested on real phones.",
    body: "Every layout, theme, and bottom navigation bar is verified on real Android viewports and mobile networks before launch.",
  },
  {
    icon: MapPin,
    title: "Lowest fair pricing, 100% ownership.",
    body: "Direct founder-led execution eliminates agency bloat while handing over clean, documented repositories you truly own.",
  },
] as const;

export function FounderProfile() {
  return (
    <div className="founder-profile">
      {/* 1. Hero Identity Card */}
      <section className="panel founder-hero" aria-labelledby="founder-name">
        <div className="founder-portraits">
          <div className="founder-portrait-frame">
            <Image
              src="/brand/founder/muaaz-formal.jpeg"
              alt="Muaaz Iqbal — Founder & Lead Developer of TEKNORYN TECHNOLOGIES and Mizanora"
              width={148}
              height={182}
              priority
            />
          </div>
          <div className="founder-portrait-frame">
            <Image
              src="/brand/founder/muaaz-black.jpeg"
              alt="Muaaz Iqbal — Creator of AURION 3.1 AI on Hugging Face and Full-Stack Android Developer"
              width={148}
              height={182}
              priority
            />
          </div>
        </div>

        <div className="founder-hero-body">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              flexWrap: "wrap",
              marginBottom: 8,
            }}
          >
            <Eyebrow>FOUNDER · FULL-STACK, AI &amp; ANDROID ENGINEER</Eyebrow>
            <a
              href={parentBrand.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mizanora-pill"
            >
              <Image
                src={parentBrand.logoSmall}
                alt="Mizanora official gold emblem"
                width={18}
                height={18}
                style={{ borderRadius: 4 }}
              />
              <span>Founder of Mizanora</span>
              <ArrowUpRight size={12} />
            </a>
          </div>
          <h2 id="founder-name">Muaaz Iqbal</h2>
          <p className="founder-tagline">
            <em>“Unchi soch. Chhote qadam.”</em> — High thinking. Small,
            disciplined steps.
          </p>
          <p>
            Kasur, Punjab, Pakistan · PKT (UTC+5) ·{" "}
            <Languages size={14} aria-hidden="true" /> Urdu, Roman Urdu &amp;
            English
          </p>
          <div className="founder-chips">
            <a
              href="https://github.com/muaaz-iqbal"
              rel="noopener noreferrer"
              target="_blank"
            >
              <Github size={15} aria-hidden="true" /> github.com/muaaz-iqbal
            </a>
            <a href={parentBrand.url} rel="noopener noreferrer" target="_blank">
              <Globe2 size={15} aria-hidden="true" /> mizanoraorg.web.app
            </a>
            <a
              href={aurionShowcase.founderUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              <Sparkles size={15} aria-hidden="true" /> Hugging Face: AURION 3.1
            </a>
            <a href="https://wa.me/923062015326" rel="noopener noreferrer">
              <MessageSquare size={15} aria-hidden="true" /> +92 306 2015326
            </a>
            <a href="mailto:muaaziqbal.vip@gmail.com">
              <Mail size={15} aria-hidden="true" /> muaaziqbal.vip@gmail.com
            </a>
          </div>
        </div>
      </section>

      {/* 2. Ecosystem Numbers Strip */}
      <section aria-label="Founder public engineering record">
        <div className="stats-strip">
          {[
            ["90+", "Public Repositories Shipped"],
            ["40", "Models in AURION 3.1 Suite"],
            ["11,000+", "Mizanora Store Products"],
            ["800+", "Live Streaming Channels Built"],
          ].map(([val, label]) => (
            <div className="stat-cell" key={label}>
              <span className="stat-value">{val}</span>
              <div className="stat-label">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Mizanora Parent Ecosystem & AURION 3.1 Flagship Spotlight */}
      <div className="detail-grid" style={{ alignItems: "stretch" }}>
        <section
          className="panel mizanora-showcase-card"
          aria-labelledby="mizanora-parent-heading"
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Image
              src={parentBrand.logo}
              alt="Mizanora Official Gold Emblem"
              width={64}
              height={64}
              style={{
                borderRadius: 16,
                border: "1px solid rgba(235, 190, 92, 0.45)",
                flexShrink: 0,
              }}
            />
            <div>
              <Eyebrow>PARENT ECOSYSTEM · OFFICIAL UMBRELLA</Eyebrow>
              <h2 id="mizanora-parent-heading" style={{ margin: "4px 0 0" }}>
                Mizanora Platform
              </h2>
            </div>
          </div>
          <p style={{ marginTop: 14 }}>
            <strong>TEKNORYN TECHNOLOGIES</strong> is an official software and
            AI engineering project under{" "}
            <a
              href={parentBrand.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link"
              style={{ display: "inline" }}
            >
              Mizanora (mizanoraorg.web.app)
            </a>{" "}
            — Muaaz Iqbal’s flagship Pakistani technology ecosystem built on
            halal commerce, open-source developer tools, 13.7 MB+ of handwritten
            production code, and 38 free public utilities.
          </p>
          <div className="founder-chips" style={{ marginTop: 14 }}>
            <a href={parentBrand.url} target="_blank" rel="noopener noreferrer">
              <Globe2 size={14} /> Visit Mizanora Organization
              <ArrowUpRight size={13} />
            </a>
            <Link href="/insights/mizanora-ecosystem-teknoryn-story/">
              Read the Ecosystem Story <ArrowUpRight size={13} />
            </Link>
          </div>
        </section>

        <section
          className="panel aurion-showcase-card"
          aria-labelledby="aurion-flagship-heading"
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              flexWrap: "wrap",
            }}
          >
            <Eyebrow>HUGGING FACE · APACHE-2.0 OPEN WEIGHTS</Eyebrow>
            <span className="deal-badge">v3.1 Organization Edition</span>
          </div>
          <h2 id="aurion-flagship-heading" style={{ marginTop: 8 }}>
            {aurionShowcase.name}
          </h2>
          <p>{aurionShowcase.summary}</p>
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: "12px 0 16px",
              display: "grid",
              gap: 8,
            }}
          >
            {aurionShowcase.highlights.slice(0, 3).map((item) => (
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
              <Sparkles size={14} /> hf.co/muaaziqbal/AURION
              <ArrowUpRight size={13} />
            </a>
            <a
              href={aurionShowcase.orgUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Cpu size={14} /> hf.co/mizanora/AURION
              <ArrowUpRight size={13} />
            </a>
          </div>
        </section>
      </div>

      {/* 4. Complete Verified Founder Photo Gallery (All 7 Public Photos!) */}
      <section aria-labelledby="founder-gallery-heading">
        <div className="section-top" style={{ marginBottom: 18 }}>
          <div>
            <Eyebrow>
              <Camera size={13} style={{ verticalAlign: "-2px" }} /> VERIFIED
              PUBLIC PORTRAITS &amp; ARCHIVE
            </Eyebrow>
            <h2 id="founder-gallery-heading" style={{ marginTop: 6 }}>
              Muaaz Iqbal — Official Photo Gallery.
            </h2>
          </div>
          <p className="section-caption" style={{ maxWidth: 440 }}>
            All seven verified public photographs of Founder{" "}
            <strong>Muaaz Iqbal</strong> — indexed in{" "}
            <code>/sitemaps/founder.xml</code> and Schema.org{" "}
            <code>ImageObject</code> metadata for Google Search &amp; Google
            Images.
          </p>
        </div>
        <div className="founder-photo-grid">
          {founderPhotos.map((photo, index) => (
            <figure className="panel founder-photo-card" key={photo.src}>
              <div className="founder-photo-img-wrap">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={360}
                  height={360}
                  loading={index < 2 ? "eager" : "lazy"}
                />
              </div>
              <figcaption>
                <strong>{photo.title}</strong>
                <span>{photo.caption}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* 5. Biography */}
      <section className="prose" aria-labelledby="founder-summary">
        <h2 id="founder-summary">Professional profile.</h2>
        <p>
          <strong>Muaaz Iqbal</strong> (born 27 November 2009 in Kasur, Punjab,
          Pakistan) is a full-stack web, AI, and Android engineer, creator of{" "}
          <strong>AURION 3.1</strong> on Hugging Face, founder of the{" "}
          <strong>Mizanora</strong> ecosystem, and founder of{" "}
          <strong>TEKNORYN TECHNOLOGIES</strong>. Studying Intermediate Computer
          Science (ICS) at Islamia Graduate College, Kasur while shipping
          production software full-time, he designs and builds complete digital
          products from database schemas and serverless APIs to installable
          Android PWAs, Kotlin apps, and quantized local AI models.
        </p>
        <p>
          Across e-commerce, multimodal AI, programming language design, and
          live media engineering, his public work spans{" "}
          <strong>Mizanora</strong> (11,000+ halal marketplace products + Noor
          AI), <strong>AURION 3.1</strong> (40-model Apache-2.0 AI suite with
          GGUF weights from 0.6 GB to 233 GB), <strong>Asaan Lang</strong>{" "}
          (Urdu/Roman-Urdu programming language),{" "}
          <strong>BarakatWave TV</strong> (800+ live channels),{" "}
          <strong>SIRAVEX</strong>, and <strong>MI Trade Master</strong>.
        </p>
        <p>
          Through <strong>TEKNORYN TECHNOLOGIES</strong>, he brings that same
          end-to-end engineering speed, Search Console SEO precision, and direct
          founder accountability to startups, businesses, and organizations in
          Pakistan and worldwide — at the most accessible transparent pricing in
          the market.
        </p>
      </section>

      {/* 6. Core Engineering Stack */}
      <section aria-labelledby="founder-expertise">
        <h2 id="founder-expertise">Core engineering stack.</h2>
        <div className="skill-groups">
          {skills.map((group) => (
            <div className="skill-group panel" key={group.group}>
              <h3>{group.group}</h3>
              <ul className="skill-chips">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Selected Public Ventures */}
      <section aria-labelledby="founder-ventures">
        <h2 id="founder-ventures">
          Mizanora ecosystem &amp; public engineering builds.
        </h2>
        <div className="venture-list">
          {ventures.map((venture) => (
            <article className="venture-card panel" key={venture.name}>
              <div className="venture-top">
                <h3>
                  {venture.href ? (
                    <a
                      href={venture.href}
                      {...(venture.href.startsWith("http")
                        ? { rel: "noopener noreferrer", target: "_blank" }
                        : {})}
                    >
                      {venture.name}
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  ) : (
                    venture.name
                  )}
                </h3>
                <span className="venture-period">{venture.period}</span>
              </div>
              <p className="venture-role">{venture.role}</p>
              <p>{venture.summary}</p>
              <small>{venture.stack}</small>
            </article>
          ))}
        </div>
        <p className="founder-note">
          Every project listed above is Muaaz Iqbal’s own verified public build
          under Mizanora &amp; GitHub — never private client work. Client
          commissions at TEKNORYN TECHNOLOGIES stay strictly confidential by
          default.
        </p>
      </section>

      {/* 8. Timeline */}
      <section aria-labelledby="founder-timeline">
        <h2 id="founder-timeline">The journey so far.</h2>
        <ol className="founder-timeline">
          {timeline.map((entry) => (
            <li key={entry.period}>
              <span className="timeline-period">{entry.period}</span>
              <div>
                <h3>{entry.title}</h3>
                <p>{entry.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* 9. Principles */}
      <section aria-labelledby="founder-principles">
        <h2 id="founder-principles">How the work gets done.</h2>
        <div className="content-grid founder-principles">
          {principles.map((principle) => (
            <div className="panel principle-card" key={principle.title}>
              <principle.icon size={22} aria-hidden="true" />
              <h3>{principle.title}</h3>
              <p>{principle.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 10. Verified Facts & Direct CTA */}
      <div className="detail-grid">
        <aside className="panel" aria-labelledby="founder-facts">
          <GraduationCap size={24} aria-hidden="true" />
          <h2 id="founder-facts" style={{ marginTop: 14 }}>
            Verified facts, plainly.
          </h2>
          <p style={{ lineHeight: 1.9 }}>
            <strong>Full Name:</strong> Muaaz Iqbal
            <br />
            <strong>Born:</strong> 27 November 2009 · Kasur, Punjab, Pakistan
            <br />
            <strong>Education:</strong> ICS (Intermediate Computer Science),
            Islamia Graduate College, Kasur
            <br />
            <strong>Parent Organization:</strong>{" "}
            <a
              href={parentBrand.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link"
              style={{ display: "inline" }}
            >
              Mizanora (mizanoraorg.web.app)
            </a>
            <br />
            <strong>Also Founder of:</strong> Muslim Islam Org · M1 Traders ·
            AURION AI
            <br />
            <strong>Direct Contacts:</strong>{" "}
            <code>mezanora.market@gmail.com</code> ·{" "}
            <code>muaaziqbal.vip@gmail.com</code> · <code>+92 306 2015326</code>
          </p>
          <p className="auth-small">
            Published with the founder’s verification from{" "}
            <code>github.com/muaaz-iqbal</code>,{" "}
            <code>mizanoraorg.web.app</code>, and{" "}
            <code>huggingface.co/muaaziqbal/AURION</code>.
          </p>
        </aside>
        <div className="prose" style={{ alignSelf: "start" }}>
          <h2>Build directly with Muaaz Iqbal.</h2>
          <p>
            Every TEKNORYN enquiry is reviewed personally — whether you need a
            PKR 13,500 ($135) launch website, a full-stack Next.js/Android
            platform, or a private AURION AI deployment. Start with a quick chat
            or structured brief and receive a clear written quote.
          </p>
          <div className="founder-chips" style={{ marginBottom: 16, gap: 10 }}>
            <ButtonLink href="/start-project/">
              Prepare a project brief
            </ButtonLink>
            <ButtonLink href="/chat/" secondary>
              Ask Studio Chat
            </ButtonLink>
          </div>
          <TextLink href="/pricing/">
            See lowest regional starting prices
          </TextLink>
        </div>
      </div>
    </div>
  );
}
