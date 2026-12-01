import Image from "next/image";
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

/**
 * Founder's professional profile — published with the founder's approval from
 * his public GitHub record (github.com/muaaz-iqbal). Client engagements of
 * TEKNORYN TECHNOLOGIES are never listed here; all builds shown are the
 * founder's own public projects.
 */

const skills = [
  {
    group: "Web engineering",
    items: [
      "Next.js 15/16",
      "React 19",
      "TypeScript",
      "Tailwind CSS",
      "PWA installs",
      "Responsive & accessible UI",
    ],
  },
  {
    group: "Backend & platforms",
    items: [
      "Firebase Auth · Firestore · Hosting",
      "Node.js",
      "REST & API integration",
      "GitHub Actions CI/CD",
      "Static-export deployment",
    ],
  },
  {
    group: "Android",
    items: [
      "Kotlin",
      "Jetpack Compose",
      "Store release readiness",
      "Low-end device testing",
    ],
  },
  {
    group: "AI & automation",
    items: [
      "AI agents & orchestrators",
      "Gemini · Firebase AI Logic",
      "Groq",
      "WhatsApp bots",
      "Urdu-first prompting",
      "Human-review workflows",
    ],
  },
  {
    group: "Media & streaming",
    items: [
      "HLS live-TV players (hls.js)",
      "FFmpeg pipelines",
      "24/7 broadcast automation",
      "IMDb-backed catalogues",
    ],
  },
  {
    group: "Product languages",
    items: [
      "Urdu (native)",
      "English (professional)",
      "Roman Urdu copy",
      "Asaan Lang creator",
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
    name: "Mizanora",
    role: "Founder & lead developer",
    summary:
      "Halal online market for Pakistan — 11,000+ products, the Noor AI assistant, checkout and an Android app.",
    stack: "Next.js 15 · React · Tailwind · Firebase",
    period: "2025 → present",
    href: "https://mizanora.vercel.app",
  },
  {
    name: "BarakatWave TV",
    role: "Creator",
    summary:
      "Live-TV platform with 800+ channels, an IMDb-backed cinema section and free-to-use tooling.",
    stack: "hls.js · FFmpeg · IMDb API · Vercel",
    period: "2025 → Oct 2026",
    href: "https://barakatwave.vercel.app",
  },
  {
    name: "Asaan Lang",
    role: "Creator",
    summary:
      "Pakistan-first programming language — think in Urdu, write in Roman Urdu. Interpreter and docs included.",
    stack: "Python 3.8+ · TypeScript · MIT",
    period: "2026",
  },
  {
    name: "SIRAVEX",
    role: "Builder",
    summary:
      "Premium web IPTV and universal media player as an installable PWA — real features only, nothing faked.",
    stack: "TypeScript · React · PWA · hls.js",
    period: "2026",
  },
  {
    name: "MI Trade Master",
    role: "Builder",
    summary:
      "AI trading-teacher Android app with chart reading and paper trading only — no real money involved.",
    stack: "Kotlin · Jetpack Compose · Firebase · Groq",
    period: "2026",
  },
  {
    name: "StreamForge & MIZANORA TV LIVE",
    role: "Builder",
    summary:
      "Self-healing 24/7 broadcast pipelines driven by GitHub Actions and FFmpeg, with no always-on server.",
    stack: "FFmpeg · GitHub Actions · Node.js",
    period: "2026",
  },
  {
    name: "TEKNORYN TECHNOLOGIES",
    role: "Founder",
    summary:
      "The client-facing studio: this tested public website, verified-account enquiry platform and honest delivery in phases.",
    stack: "Next.js 16 · TypeScript · Firebase",
    period: "2026 → present",
    href: "/about/",
  },
] as const;

const timeline = [
  {
    period: "2023 → 2024",
    title: "Continuous building begins.",
    body: "Self-taught, end-to-end: small tools and storefronts shipped on low-end Android hardware, building the habit of finishing what is started. By his own public count, roughly two to three years of uninterrupted work stand behind today's projects.",
  },
  {
    period: "2025 → present",
    title: "Mizanora opens its doors.",
    body: "A halal online market grows from idea to 11,000+ products with its own AI assistant, checkout and Android app.",
  },
  {
    period: "2025 → Oct 2026",
    title: "Live TV at scale.",
    body: "BarakatWave TV carries 800+ channels and an IMDb-backed cinema; StreamForge keeps broadcasts alive without a paid server.",
  },
  {
    period: "2026",
    title: "Language, players and teaching tools.",
    body: "Asaan Lang (Urdu-first programming), SIRAVEX (premium IPTV PWA), MI Trade Master (AI trading teacher) and a multi-provider WhatsApp AI agent all ship publicly.",
  },
  {
    period: "November 2026",
    title: "The test of the record.",
    body: "The personal GitHub account is suspended and 90 public repositories vanish overnight. The response: rebuild in public on a new account and keep the durable archive on platforms he controls — a lesson now baked into how TEKNORYN handles client handover and ownership.",
  },
  {
    period: "November 2026 → present",
    title: "TEKNORYN TECHNOLOGIES.",
    body: "The studio is founded in Kasur to bring the same end-to-end craft to client work — clear scope, tested releases, human accountability and AI in a supporting role only.",
  },
] as const;

const principles = [
  {
    icon: ShieldCheck,
    title: "Halal earning, honest claims.",
    body: "No invented proof, no fake stats or reviews, no simulated AI replies. If something is not real, it is not shipped.",
  },
  {
    icon: Sparkles,
    title: "AI assists. A human answers.",
    body: "Agents draft, automate and speed up the work; approval, pricing and delivery stay human decisions with a name behind them.",
  },
  {
    icon: HeartHandshake,
    title: "Built for the phone people actually own.",
    body: "Every product is tested on a cheap Android phone over a slow connection before it is called ready.",
  },
  {
    icon: MapPin,
    title: "Own the record.",
    body: "Repos, docs and backups live on platforms the founder controls — learned the hard way in November 2026.",
  },
] as const;

export function FounderProfile() {
  return (
    <div className="founder-profile">
      <section className="panel founder-hero" aria-labelledby="founder-name">
        <div className="founder-hero-media">
          <Image
            src="/brand/founder/muaaz-formal.jpeg"
            alt="Muaaz Iqbal — Founder of TEKNORYN TECHNOLOGIES"
            width={148}
            height={148}
            style={{ borderRadius: "18px", objectFit: "cover" }}
          />
        </div>
        <div className="founder-hero-body">
          <Eyebrow>FOUNDER · FULL-STACK & ANDROID DEVELOPER</Eyebrow>
          <h2 id="founder-name">Muaaz Iqbal</h2>
          <p className="founder-tagline">
            <em>“Unchi soch. Chhote qadam.”</em> — High thinking. Small steps.
          </p>
          <p>
            Kasur, Punjab, Pakistan · PKT (UTC+5) ·{" "}
            <Languages size={14} aria-hidden="true" /> Urdu · English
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
              <Mail size={15} aria-hidden="true" /> Email
            </a>
          </div>
        </div>
      </section>

      <section className="prose" aria-labelledby="founder-summary">
        <h2 id="founder-summary">Professional profile.</h2>
        <p>
          Muaaz Iqbal is a full-stack and Android developer and the founder of
          TEKNORYN TECHNOLOGIES, a founder-led software studio based in Kasur,
          Punjab. He builds complete products end to end — the data model, the
          checkout, the Android app, the AI assistant, the documentation and the
          deploy pipeline — and then tests them on a low-cost phone over a slow
          connection, because that is what many of the people he builds for
          actually use.
        </p>
        <p>
          His public record spans commerce, media and AI: <b>Mizanora</b>, a
          halal online marketplace with 11,000+ products and its own Noor AI
          assistant; <b>BarakatWave TV</b>, carrying 800+ live channels;
          <b> SIRAVEX</b>, a premium IPTV player; <b>Asaan Lang</b>, a
          programming language designed for Urdu speakers; and{" "}
          <b>MI Trade Master</b>, an AI trading teacher. Seventeen documented
          builds and free tools stand behind those names.
        </p>
        <p>
          November 2026 tested that record: his personal GitHub account was
          suspended and 90 public repositories disappeared in an afternoon. He
          rebuilt in public on a new account and moved the durable archive onto
          platforms he controls. That resilience — finish the work, keep the
          receipts, stay accountable — is what he now brings to client work at
          TEKNORYN, where AI may assist at every step but a human remains
          answerable for every delivery.
        </p>
      </section>

      <section aria-labelledby="founder-expertise">
        <h2 id="founder-expertise">Core expertise.</h2>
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
        <h2 id="founder-ventures">Selected public builds.</h2>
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
          All builds above are the founder’s own public projects, named from his
          public GitHub record — not client engagements of TEKNORYN
          TECHNOLOGIES. Client work is private by default and is never listed
          without separate written permission.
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
              <principle.icon size={22} color="#68c5fa" aria-hidden="true" />
              <h3>{principle.title}</h3>
              <p>{principle.body}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="detail-grid">
        <aside className="panel" aria-labelledby="founder-facts">
          <GraduationCap size={24} color="#68c5fa" aria-hidden="true" />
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
            <strong>Status:</strong> Open to freelance, collaborations and
            internships
            <br />
            <strong>Language of delivery:</strong> Urdu or English, agreed per
            client
          </p>
          <p className="auth-small">
            Published with the founder’s approval (December 2026), sourced from
            his public GitHub profile. Ages, dates and figures come from that
            record; no awards, credentials or client outcomes are asserted here.
          </p>
        </aside>
        <div className="prose" style={{ alignSelf: "start" }}>
          <h2>Work with the founder directly.</h2>
          <p>
            Every TEKNORYN enquiry is reviewed by a person — usually the founder
            himself. Begin with a short brief describing the problem, the people
            it affects and the outcome you want. Confidential material stays out
            of first contact until a secure channel and any required NDA are
            agreed.
          </p>
          <div className="founder-chips" style={{ marginBottom: 16 }}>
            <ButtonLink href="/start-project">
              Prepare a project brief
            </ButtonLink>
          </div>
          <TextLink href="/assistant">Or plan it with the assistant</TextLink>
          <p className="founder-note">
            For availability and response times, WhatsApp or email is the
            fastest path. A written quote — in PKR or your local currency —
            always precedes any commitment.
          </p>
        </div>
      </div>
    </div>
  );
}
