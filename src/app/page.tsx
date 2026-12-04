import { PossibilityStudio } from "@/features/experience/possibility-studio";
import { IntroVideoShowcase } from "@/components/intro-video-showcase";
import { BannerArt } from "@/components/banner-art";
import Link from "next/link";
import Image from "next/image";
import { DecorativeArt } from "@/components/decorative-art";
import { CraftStudio } from "@/features/experience/craft-studio";
import { MotionToggle } from "@/features/experience/motion";
import {
  ArrowUpRight,
  ArrowRight,
  Check,
  Globe2,
  ShieldCheck,
  MessagesSquare,
  Code2,
  Sparkles,
  HeartHandshake,
  Command,
  Layers3,
  Camera,
  Smartphone,
} from "lucide-react";
import {
  services,
  steps,
  projects,
  chatProject,
  parentBrand,
  aurionShowcase,
} from "@/lib/content";
import {
  ButtonLink,
  Eyebrow,
  ServiceIcon,
  CTA,
  TextLink,
} from "@/components/ui";
import { HeroVisual, ProjectPreview } from "@/components/project-preview";
import { FAQList } from "@/components/faq";
import { ModelShowcase } from "@/components/model-showcase";
import { DealCards, StatsStrip } from "@/components/deal-cards";
import { ProAmbient, Reveal } from "@/components/pro-motion";
import { pageMetadata, jsonLd, canonicalOrigin } from "@/lib/site";

export const metadata = pageMetadata(
  "Build Intelligent. Solve Better.",
  "Websites, Android apps, Next.js platforms, custom software, and practical AI-assisted solutions. TEKNORYN TECHNOLOGIES — founded by Muaaz Iqbal.",
  "/",
  false,
  {
    keywords: [
      "TEKNORYN TECHNOLOGIES",
      "Muaaz Iqbal",
      "Android app development Pakistan",
      "Next.js software studio",
      "AI automation and chatbots",
    ],
  },
);

export default function Home() {
  return (
    <>
      <ProAmbient />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd([
            {
              "@context": "https://schema.org",
              "@type": "Organization",
              "@id": `${canonicalOrigin}/#organization`,
              name: "TEKNORYN TECHNOLOGIES",
              alternateName: "Teknoryn",
              slogan: "Build Intelligent. Solve Better.",
              url: `${canonicalOrigin}/`,
              logo: `${canonicalOrigin}/brand/app-icon.png`,
              image: `${canonicalOrigin}/brand/social.jpg`,
              parentOrganization: {
                "@type": "Organization",
                name: parentBrand.name,
                url: parentBrand.url,
                logo: `${canonicalOrigin}${parentBrand.logo}`,
              },
              founder: {
                "@type": "Person",
                "@id": `${canonicalOrigin}/founder/#person`,
                name: "Muaaz Iqbal",
                url: `${canonicalOrigin}/founder/`,
                image: `${canonicalOrigin}/brand/founder/muaaz-formal.jpeg`,
              },
              address: {
                "@type": "PostalAddress",
                addressLocality: "Kasur",
                addressRegion: "Punjab",
                addressCountry: "PK",
              },
              sameAs: [
                "https://github.com/muaaz-iqbal",
                parentBrand.url,
                aurionShowcase.founderUrl,
                aurionShowcase.orgUrl,
              ],
            },
            {
              "@context": "https://schema.org",
              "@type": "WebSite",
              "@id": `${canonicalOrigin}/#website`,
              name: "TEKNORYN TECHNOLOGIES",
              url: `${canonicalOrigin}/`,
              publisher: { "@id": `${canonicalOrigin}/#organization` },
            },
          ]),
        }}
      />

      <section className="hero">
        <DecorativeArt name="vision-ribbon" className="hero-art" eager />
        <div className="hero-ambient" aria-hidden="true" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="hero-pill">
              <span aria-hidden="true" />
              Big ideas. Thoughtfully built.
              <ArrowUpRight size={13} />
            </div>
            <h1>
              Your vision.
              <br />
              Our expertise.
              <br />
              <span>Real possibilities.</span>
            </h1>
            <p>
              We turn ideas and everyday business challenges into fast websites,
              Android apps, Next.js platforms, and intelligent AI-assisted
              digital solutions.
            </p>
            <p className="hero-subcopy">
              Human-led. AI-assisted. Built around you.
            </p>
            <div className="hero-buttons">
              <ButtonLink href="/start-project/">Start a Project</ButtonLink>
              <Link className="button button-secondary" href="/video/">
                Watch 3D Intro Film
                <ArrowRight size={17} />
              </Link>
              <Link className="button button-secondary" href="/work/">
                Explore Our Work
                <ArrowRight size={17} />
              </Link>
            </div>
            <div className="hero-reassurance">
              <span>
                <Check size={14} />
                Clear communication
              </span>
              <span>
                <Check size={14} />
                Practical solutions
              </span>
              <span>
                <Check size={14} />
                No unnecessary complexity
              </span>
            </div>
          </div>
          <HeroVisual />
        </div>
        <div className="container hero-bottom">
          <span>
            <Globe2 size={15} />
            Based in Kasur, Pakistan. Building for the world.
          </span>
          <span>
            <span className="tiny-dot" aria-hidden="true" />
            Smooth multi-theme web &amp; Android PWA experience
            <ArrowRight size={14} className="arrow-down" />
          </span>
          <MotionToggle />
        </div>
      </section>

      <section className="capability-strip" aria-label="Our capabilities">
        <div className="container">
          <span>
            <Code2 />
            Next.js &amp; Web Platforms
          </span>
          <i aria-hidden="true" />
          <span>
            <Smartphone />
            Android &amp; PWA Apps
          </span>
          <i aria-hidden="true" />
          <span>
            <Sparkles />
            AI &amp; Automation
          </span>
          <i aria-hidden="true" />
          <span>
            <Layers3 />
            Custom Software
          </span>
          <i aria-hidden="true" />
          <span>
            <Command />
            Multi-Theme UI Craft
          </span>
        </div>
      </section>

      <IntroVideoShowcase mode="compact" />

      <PossibilityStudio />

      <section className="section container services-section">
        <div className="section-top">
          <div>
            <Eyebrow>WHAT WE CAN BUILD</Eyebrow>
            <h2>
              Technology that works.
              <br />
              <span>For the way you work.</span>
            </h2>
          </div>
          <div className="section-top-copy">
            <p>
              From your first launch website to an installable Android app or AI
              workflow, we build with clear scope and tested engineering.
            </p>
            <TextLink href="/services/">Explore all 16 services</TextLink>
          </div>
        </div>
        <div className="services-grid">
          {services.slice(0, 6).map((s) => (
            <Link
              key={s.slug}
              className="service-card"
              href={`/services/${s.slug}/`}
            >
              <div className="service-top">
                <span className="service-icon">
                  <ServiceIcon name={s.icon} />
                </span>
                <ArrowUpRight size={18} />
              </div>
              <h3>{s.title}</h3>
              <p>{s.description}</p>
              <span className="service-learn">
                Let’s explore
                <ArrowRight size={13} />
              </span>
            </Link>
          ))}
        </div>
        <div className="unsure-note">
          <span>
            <MessagesSquare size={18} />
            <b>Not sure what you need?</b> Start with the problem. We’ll figure
            out the right approach together.
          </span>
          <Link href="/start-project/">
            Let’s talk
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <section className="process-section">
        <div className="container">
          <div className="section-top">
            <div>
              <Eyebrow>A SIMPLE, THOUGHTFUL PROCESS</Eyebrow>
              <h2>
                From “what if”
                <br />
                <span>to “here it is.”</span>
              </h2>
            </div>
            <div className="section-top-copy">
              <p>
                Good software starts with understanding. Every milestone,
                budget, and acceptance check is agreed up front.
              </p>
              <TextLink href="/how-we-work/">How we work</TextLink>
            </div>
          </div>
          <div className="steps-grid">
            {steps.map((s) => (
              <div className="step" key={s.number}>
                <div className="step-line">
                  <span>{s.number}</span>
                  <i aria-hidden="true" />
                </div>
                <h3>{s.title}</h3>
                <p>{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CraftStudio />

      <section className="section container">
        <div className="section-top">
          <div>
            <Eyebrow>IDEAS IN ACTION</Eyebrow>
            <h2>A little of what’s possible.</h2>
            <p className="section-caption">
              Interactive studio concepts exploring clean workspaces, AI
              routing, and modern commerce interfaces.
            </p>
          </div>
          <TextLink href="/work/">Explore our work</TextLink>
        </div>
        <div className="project-grid">
          {projects.map((p) => (
            <Link
              className="project-card"
              key={p.slug}
              href={`/work/${p.slug}/`}
            >
              <ProjectPreview kind={p.color} compact />
              <div className="project-card-body">
                <div>
                  <span className="project-category">
                    {p.category} <i aria-hidden="true" /> Concept project
                  </span>
                  <h3>{p.name}</h3>
                </div>
                <span className="round-arrow">
                  <ArrowUpRight size={18} />
                </span>
              </div>
              <p>{p.description}</p>
            </Link>
          ))}
        </div>
        <p className="honesty-note">
          <ShieldCheck size={14} />
          Concepts, not client claims. Every project above is clearly labelled.
        </p>
      </section>

      <section className="why-section">
        <div className="container why-grid">
          <div>
            <Eyebrow>A MIZANORA VENTURE · FOUNDER-LED STUDIO</Eyebrow>
            <h2>
              A technology partner.
              <br />
              <span>Not a ticket number.</span>
            </h2>
            <p>
              TEKNORYN TECHNOLOGIES is an official engineering venture under{" "}
              <a
                href={parentBrand.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link"
                style={{ display: "inline" }}
              >
                Mizanora
              </a>
              , founded and led by <strong>Muaaz Iqbal</strong> — creator of{" "}
              <a
                href={aurionShowcase.founderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link"
                style={{ display: "inline" }}
              >
                AURION 3.1 on Hugging Face
              </a>
              , Asaan Lang, and SIRAVEX. Every build is accountable to a real
              engineer at transparent, market-lowest rates.
            </p>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                margin: "20px 0",
                flexWrap: "wrap",
              }}
            >
              <Image
                src="/brand/founder/muaaz-formal.jpeg"
                alt="Muaaz Iqbal — Founder of TEKNORYN TECHNOLOGIES & Mizanora"
                width={58}
                height={58}
                style={{ borderRadius: 14, objectFit: "cover" }}
              />
              <Image
                src={parentBrand.logoSmall}
                alt="Mizanora official gold emblem"
                width={46}
                height={46}
                style={{
                  borderRadius: 12,
                  border: "1px solid rgba(235, 190, 92, 0.4)",
                }}
              />
              <div>
                <strong style={{ display: "block", fontSize: 15 }}>
                  Muaaz Iqbal · Mizanora Ecosystem
                </strong>
                <span style={{ fontSize: 12.5, color: "var(--muted)" }}>
                  Founder &amp; Lead Engineer · Kasur, Pakistan
                </span>
              </div>
            </div>
            <TextLink href="/founder/">
              Meet Muaaz Iqbal &amp; explore all 7 portraits
            </TextLink>
          </div>
          <div className="values-grid">
            {[
              {
                icon: MessagesSquare,
                title: "We speak human",
                text: "Clear conversations in English or Urdu, honest timelines, and shared clarity on the goal.",
              },
              {
                icon: ShieldCheck,
                title: "Built with care",
                text: "Security rules, WCAG accessibility, and clean handover are built into every release.",
              },
              {
                icon: Sparkles,
                title: "Smarter, not louder",
                text: "AI where it speeds up real work. Human judgment where consequential decisions happen.",
              },
              {
                icon: HeartHandshake,
                title: "Tested for real devices",
                text: "Fast scrolling, lightweight WebP art, and smooth touch UX on everyday Android phones.",
              },
            ].map((v) => (
              <div key={v.title}>
                <v.icon size={22} />
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section container faq-section">
        <div>
          <Eyebrow>A FEW GOOD QUESTIONS</Eyebrow>
          <h2>
            Wondering
            <br />
            <span>about something?</span>
          </h2>
          <p>
            Straight answers on scope, regional pricing, ownership, and how our
            studio works.
          </p>
          <TextLink href="/faq/">View all FAQs</TextLink>
        </div>
        <FAQList limit={4} />
      </section>

      <section className="container ai-home-banner">
        <BannerArt name="intelligence" />
        <div className="ai-home-copy">
          <Eyebrow>AI HELP · HUMAN JUDGEMENT</Eyebrow>
          <h2>
            A clearer idea.
            <br />
            <span>A more considered next step.</span>
          </h2>
          <p>
            Explore practical planning guides and the optional AI assistant. No
            private project access, no autonomous actions, and a person for the
            important decisions.
          </p>
          <Link href="/ai-help/" className="button">
            Explore AI Help
            <Sparkles size={16} />
          </Link>
          <small>
            Live AI depends on owner-approved configuration. No model answer is
            simulated.
          </small>
        </div>
      </section>

      <section className="section container">
        <div className="section-top">
          <div>
            <Eyebrow>AI MODEL LAUNCH</Eyebrow>
            <h2>
              Models chosen for the work.
              <br />
              <span>The studio AI catalog.</span>
            </h2>
            <p className="section-caption">
              Muaaz Iqbal’s studio AI catalog — Opus for deep reasoning, Sonnet
              for fast everyday assistant work, and the integrated Gemini path.
            </p>
          </div>
          <TextLink href="/ai/">View the catalog</TextLink>
        </div>
        <ModelShowcase />
      </section>

      <section className="section container">
        <div className="section-top">
          <div>
            <Eyebrow>APP-LIKE EXPERIENCES</Eyebrow>
            <h2>
              Fast interactive tools.
              <br />
              <span>Built to feel like native apps.</span>
            </h2>
            <p className="section-caption">
              Try our browser-local conversational project planner and
              privacy-first on-device face matching studio.
            </p>
          </div>
          <TextLink href="/chat/">Open Studio Chat</TextLink>
        </div>
        <div className="project-grid">
          <Reveal href="/chat/" className="project-card-pro" delay={1}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span className="service-icon">
                <MessagesSquare size={22} />
              </span>
              <span className="deal-badge">Latest project</span>
            </div>
            <h3>{chatProject.name}</h3>
            <p>{chatProject.description}</p>
            <div className="best-for">
              {chatProject.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
            <span
              className="service-learn"
              style={{ display: "inline-flex", marginTop: 16, gap: 6 }}
            >
              Open the chat showcase
              <ArrowUpRight size={13} />
            </span>
          </Reveal>

          <Reveal href="/face-search/" className="project-card-pro" delay={2}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span className="service-icon">
                <Camera size={22} />
              </span>
              <span className="deal-badge">On-Device AI</span>
            </div>
            <h3>Face Search</h3>
            <p>
              A local, privacy-first face matching experience — capture and
              match entirely on your device without uploading frames.
            </p>
            <div className="best-for">
              <span>Camera</span>
              <span>Local matching</span>
              <span>Privacy-first</span>
            </div>
            <span
              className="service-learn"
              style={{ display: "inline-flex", marginTop: 16, gap: 6 }}
            >
              Try the experience
              <ArrowUpRight size={13} />
            </span>
          </Reveal>

          <Reveal href="/pricing/" className="project-card-pro" delay={3}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span className="service-icon">
                <Globe2 size={22} />
              </span>
              <span className="deal-badge">20+ Currencies</span>
            </div>
            <h3>Regional Pricing &amp; Quotes</h3>
            <p>
              Transparent PKR, USD, AED, SAR, GBP &amp; EUR launch pricing bands
              with a genuine 10% first-project welcome offer.
            </p>
            <div className="best-for">
              <span>PKR &amp; USD</span>
              <span>10% New Client Offer</span>
              <span>Written Scope</span>
            </div>
            <span
              className="service-learn"
              style={{ display: "inline-flex", marginTop: 16, gap: 6 }}
            >
              Explore regional pricing
              <ArrowUpRight size={13} />
            </span>
          </Reveal>
        </div>
      </section>

      <section className="section container">
        <div className="section-top">
          <div>
            <Eyebrow>GOOD TO KNOW · OFFERS</Eyebrow>
            <h2>
              Offers worth knowing.
              <br />
              <span>Transparent and written down.</span>
            </h2>
            <p className="section-caption">
              Every offer below is genuine and confirmed in the written quote —
              no fake timers or inflated list prices.
            </p>
          </div>
          <TextLink href="/pricing/">See pricing</TextLink>
        </div>
        <DealCards />
      </section>

      <section className="section container">
        <div
          className="section-top"
          style={{ justifyContent: "center", textAlign: "center" }}
        >
          <div>
            <Eyebrow>THE STUDIO AT A GLANCE</Eyebrow>
            <h2>
              A focused studio.
              <br />
              <span>Built to deliver.</span>
            </h2>
          </div>
        </div>
        <StatsStrip />
      </section>

      <CTA />
    </>
  );
}
