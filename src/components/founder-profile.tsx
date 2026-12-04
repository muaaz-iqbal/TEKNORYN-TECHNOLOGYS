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
} from "lucide-react";
import { Eyebrow, TextLink, ButtonLink } from "./ui";

const skills = [
  {
    group: "Web & Next.js Engineering",
    items: [
      "Next.js 15/16",
      "React 19",
      "TypeScript",
      "Multi-theme Design Systems",
      "Installable PWAs",
      "WCAG 2.2 AA Accessibility",
    ],
  },
  {
    group: "Backend & Cloud Platforms",
    items: [
      "Firebase Auth · Firestore · Hosting",
      "Vercel Serverless Functions",
      "Node.js",
      "REST & Webhook APIs",
      "GitHub Actions CI/CD",
    ],
  },
  {
    group: "Android & Mobile",
    items: [
      "Kotlin",
      "Jetpack Compose",
      "Play Store Readiness",
      "60fps Low-End Device Tuning",
    ],
  },
  {
    group: "AI Technologies & Agents",
    items: [
      "AI Agents & Orchestrators",
      "Gemini · Firebase AI Logic",
      "Claude Opus & Sonnet Workflows",
      "WhatsApp Automation Bots",
      "Urdu-First Prompting",
      "Human-Review Guardrails",
    ],
  },
  {
    group: "Media & Live Streaming",
    items: [
      "HLS Live-TV Players (hls.js)",
      "FFmpeg Pipelines",
      "24/7 Broadcast Automation",
      "IMDb-Backed Catalogues",
    ],
  },
  {
    group: "Product Languages",
    items: [
      "Urdu (Native)",
      "English (Professional)",
      "Roman Urdu UX Copy",
      "Asaan Lang Creator",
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
    name: "TEKNORYN TECHNOLOGIES",
    role: "Founder & Lead Engineer",
    summary:
      "Founder-led software, Android app, Next.js web, and AI solutions studio with verified-account project workflows and transparent regional pricing.",
    stack: "Next.js 16 · TypeScript · Firebase · Vercel",
    period: "2026 → present",
    href: "/about/",
  },
  {
    name: "Mizanora",
    role: "Founder & Lead Developer",
    summary:
      "Halal online market for Pakistan — 11,000+ products, the Noor AI assistant, checkout, XML/image SEO suite, and an Android app.",
    stack: "Next.js 15 · React · Tailwind · Firebase",
    period: "2025 → present",
    href: "https://mizanora.vercel.app",
  },
  {
    name: "BarakatWave TV",
    role: "Creator",
    summary:
      "Live-TV platform with 800+ channels, an IMDb-backed cinema section, and lightweight browser streaming.",
    stack: "hls.js · FFmpeg · IMDb API · Vercel",
    period: "2025 → Oct 2026",
    href: "https://barakatwave.vercel.app",
  },
  {
    name: "Asaan Lang",
    role: "Creator",
    summary:
      "Pakistan-first programming language — think in Urdu, write in Roman Urdu. Interpreter and documentation included.",
    stack: "Python 3.8+ · TypeScript · MIT",
    period: "2026",
  },
  {
    name: "SIRAVEX",
    role: "Builder",
    summary:
      "Premium web IPTV and universal media player as an installable PWA — real features only, nothing simulated.",
    stack: "TypeScript · React · PWA · hls.js",
    period: "2026",
  },
  {
    name: "MI Trade Master",
    role: "Builder",
    summary:
      "AI trading-teacher Android app with chart reading and paper trading only — educational and zero real-money risk.",
    stack: "Kotlin · Jetpack Compose · Firebase · Groq",
    period: "2026",
  },
  {
    name: "StreamForge & MIZANORA TV LIVE",
    role: "Builder",
    summary:
      "Self-healing 24/7 broadcast pipelines driven by GitHub Actions and FFmpeg without an expensive always-on server.",
    stack: "FFmpeg · GitHub Actions · Node.js",
    period: "2026",
  },
] as const;

const timeline = [
  {
    period: "2023 → 2024",
    title: "Continuous end-to-end building begins.",
    body: "Self-taught, shipping tools and storefronts on budget Android hardware and building the discipline of finishing every release cleanly.",
  },
  {
    period: "2025 → present",
    title: "Mizanora scales to 11,000+ products.",
    body: "Halal e-commerce platform with its own Noor AI assistant, Search Console sitemap architecture, checkout, and Android app.",
  },
  {
    period: "2025 → Oct 2026",
    title: "Live streaming & media engineering.",
    body: "BarakatWave TV (800+ channels) and StreamForge prove reliable automated HLS pipelines.",
  },
  {
    period: "2026",
    title: "Asaan Lang, SIRAVEX & Android AI tools.",
    body: "Ships an Urdu-first programming language, an installable media PWA, and a Kotlin + Jetpack Compose AI educational app.",
  },
  {
    period: "November 2026",
    title: "Resilience & durable ownership.",
    body: "After an unexpected GitHub account suspension wiped 90 public repos overnight, rebuilt in public on github.com/muaaz-iqbal with durable multi-host backups — a principle now built into every TEKNORYN client handover.",
  },
  {
    period: "November 2026 → present",
    title: "TEKNORYN TECHNOLOGIES.",
    body: "Founded in Kasur, Punjab to deliver websites, Android apps, custom software, and AI workflows with clear scope and human accountability.",
  },
] as const;

const principles = [
  {
    icon: ShieldCheck,
    title: "Halal earning, honest claims.",
    body: "No invented social proof, no fake reviews, and no simulated AI answers. If something is not real, it is not shipped.",
  },
  {
    icon: Sparkles,
    title: "AI assists. A human answers.",
    body: "Models accelerate drafting and automation; architecture, pricing, security, and final sign-off stay human decisions.",
  },
  {
    icon: HeartHandshake,
    title: "Built for real Android phones.",
    body: "Every interface is tested on everyday Android devices and mobile connections before it is called complete.",
  },
  {
    icon: MapPin,
    title: "Client-owned handover.",
    body: "Clean repositories, documented environment variables, and full ownership clarity in the written agreement.",
  },
] as const;

export function FounderProfile() {
  return (
    <div className="founder-profile">
      <section className="panel founder-hero" aria-labelledby="founder-name">
        <div className="founder-portraits">
          <div className="founder-portrait-frame">
            <Image
              src="/brand/founder/muaaz-formal.jpeg"
              alt="Muaaz Iqbal — Founder & Lead Developer of TEKNORYN TECHNOLOGIES"
              width={144}
              height={176}
              priority
            />
          </div>
          <div className="founder-portrait-frame">
            <Image
              src="/brand/founder/muaaz-black.jpeg"
              alt="Muaaz Iqbal — Full-Stack Next.js, AI & Android Engineer in Kasur, Pakistan"
              width={144}
              height={176}
            />
          </div>
        </div>

        <div className="founder-hero-body">
          <Eyebrow>FOUNDER · FULL-STACK, AI &amp; ANDROID DEVELOPER</Eyebrow>
          <h2 id="founder-name">Muaaz Iqbal</h2>
          <p className="founder-tagline">
            <em>“Unchi soch. Chhote qadam.”</em> — High thinking. Small steps.
          </p>
          <p>
            Kasur, Punjab, Pakistan · PKT (UTC+5) ·{" "}
            <Languages size={14} aria-hidden="true" /> Urdu &amp; English
          </p>
          <div className="founder-chips">
            <a
              href="https://github.com/muaaz-iqbal"
              rel="noopener noreferrer"
              target="_blank"
            >
              <Github size={15} aria-hidden="true" /> github.com/muaaz-iqbal
            </a>
            <a href="https://wa.me/923062015326" rel="noopener noreferrer">
              <MessageSquare size={15} aria-hidden="true" /> WhatsApp
            </a>
            <a href="mailto:muaaziqbal.vip@gmail.com">
              <Mail size={15} aria-hidden="true" /> Email Founder
            </a>
            <Link href="/insights/muaaz-iqbal-founder-engineering-vision/">
              Founder Engineering Note <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      <section className="prose" aria-labelledby="founder-summary">
        <h2 id="founder-summary">Professional profile.</h2>
        <p>
          <strong>Muaaz Iqbal</strong> is a Pakistani full-stack web, AI, and
          Android developer and the founder of{" "}
          <strong>TEKNORYN TECHNOLOGIES</strong>, based in Kasur, Punjab. He
          architects and ships complete digital products end to end — data
          models, Next.js frontends, Kotlin &amp; PWA Android apps, AI
          assistants, SEO infrastructure, and CI/CD pipelines — tuned to run
          smoothly on real-world mobile hardware.
        </p>
        <p>
          Across commerce, live streaming, developer tooling, and AI, his public
          builds include <strong>Mizanora</strong> (11,000+ product halal
          marketplace with Noor AI), <strong>BarakatWave TV</strong> (800+ live
          channels), <strong>SIRAVEX</strong> (installable IPTV &amp; media
          PWA), <strong>Asaan Lang</strong> (Urdu-first programming language),
          and <strong>MI Trade Master</strong> (Kotlin Jetpack Compose AI
          learning app).
        </p>
        <p>
          At TEKNORYN TECHNOLOGIES, every client enquiry and architecture
          decision is led with direct human accountability — combining modern AI
          speed with disciplined software engineering.
        </p>
      </section>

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

      <section aria-labelledby="founder-ventures">
        <h2 id="founder-ventures">Selected public ventures &amp; builds.</h2>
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
          All builds above are Muaaz Iqbal’s own public projects from his public
          GitHub record — never private client engagements. Client work at
          TEKNORYN TECHNOLOGIES remains confidential by default.
        </p>
      </section>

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

      <div className="detail-grid">
        <aside className="panel" aria-labelledby="founder-facts">
          <GraduationCap size={24} aria-hidden="true" />
          <h2 id="founder-facts" style={{ marginTop: 14 }}>
            Facts, plainly.
          </h2>
          <p style={{ lineHeight: 1.9 }}>
            <strong>Born:</strong> 27 November 2009 · Kasur, Punjab, Pakistan
            <br />
            <strong>Education:</strong> ICS (Intermediate Computer Science),
            Islamia Graduate College, Kasur
            <br />
            <strong>Also founder of:</strong> Mizanora · Muslim Islam Org · M1
            Traders
            <br />
            <strong>Availability:</strong> Project commissions, technical
            architecture &amp; collaborations
            <br />
            <strong>Languages:</strong> Urdu &amp; English
          </p>
          <p className="auth-small">
            Published with the founder’s approval (December 2026) from his
            verified public record.
          </p>
        </aside>
        <div className="prose" style={{ alignSelf: "start" }}>
          <h2>Work with Muaaz Iqbal directly.</h2>
          <p>
            Every TEKNORYN enquiry is reviewed personally. Start with a concise
            project brief describing the problem, the users, and your target
            outcome — and receive a clear written proposal in PKR or your local
            currency.
          </p>
          <div className="founder-chips" style={{ marginBottom: 16 }}>
            <ButtonLink href="/start-project/">
              Prepare a project brief
            </ButtonLink>
          </div>
          <TextLink href="/assistant/">Or plan it with the assistant</TextLink>
        </div>
      </div>
    </div>
  );
}
