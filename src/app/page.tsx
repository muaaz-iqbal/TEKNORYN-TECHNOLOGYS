import { PossibilityStudio } from "@/features/experience/possibility-studio";
import { BannerArt } from "@/components/banner-art";
import Link from "next/link";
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
} from "lucide-react";
import {
  services,
  steps,
  projects,
  chatProject,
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
import { pageMetadata, jsonLd, origin } from "@/lib/site";
export const metadata = pageMetadata(
  "Build Intelligent. Solve Better.",
  "Websites, apps, and practical AI-assisted solutions. TEKNORYN TECHNOLOGIES turns real business problems into thoughtful digital products.",
  "/",
);
export default function Home() {
  return (
    <>
      <ProAmbient />
      {origin && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "TEKNORYN TECHNOLOGIES",
              url: origin,
              logo: `${origin}/brand/app-icon.png`,
              founder: {
                "@type": "Person",
                name: "Muaaz Iqbal",
                url: `${origin}/founder/`,
              },
            }),
          }}
        />
      )}
      <section className="hero">
        <DecorativeArt name="vision-ribbon" className="hero-art" eager />
        <div className="hero-ambient" aria-hidden="true" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="hero-pill">
              <span />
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
              We turn ideas and everyday business challenges into websites,
              apps, and intelligent digital solutions.
            </p>
            <p className="hero-subcopy">
              Human-led. AI-assisted. Built around you.
            </p>
            <div className="hero-buttons">
              <ButtonLink href="/start-project">Start a Project</ButtonLink>
              <Link className="button button-secondary" href="/work">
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
            Based in Pakistan. Building for the world.
          </span>
          <span>
            <span className="tiny-dot" />
            Your idea is a good place to start.
            <ArrowDownIcon />
          </span>
          <MotionToggle />
        </div>
      </section>
      <section className="capability-strip" aria-label="Our capabilities">
        <div className="container">
          <span>
            <Code2 />
            Web & App Development
          </span>
          <i />
          <span>
            <Sparkles />
            AI & Automation
          </span>
          <i />
          <span>
            <Layers3 />
            Custom Software
          </span>
          <i />
          <span>
            <Command />
            Thoughtful Design
          </span>
          <i />
          <span>
            <HeartHandshake />
            Human-first Approach
          </span>
        </div>
      </section>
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
              From your first website to your next big platform,
              <br className="desktop-break" /> we build with purpose, not just
              features.
            </p>
            <TextLink href="/services">Explore all services</TextLink>
          </div>
        </div>
        <div className="services-grid">
          {services.slice(0, 6).map((s, i) => (
            <Link
              key={s.slug}
              className="service-card"
              href={`/services/${s.slug}`}
            >
              <div className="service-top">
                <span className={`service-icon icon-${i}`}>
                  <ServiceIcon name={s.icon} />
                </span>
                <ArrowUpRight size={19} />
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
          <Link href="/start-project">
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
                Good work starts with understanding.
                <br />
                Here’s how we get there, together.
              </p>
              <TextLink href="/how-we-work">How we work</TextLink>
            </div>
          </div>
          <div className="steps-grid">
            {steps.map((s) => (
              <div className="step" key={s.number}>
                <div className="step-line">
                  <span>{s.number}</span>
                  <i />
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
              A look at concepts and the kinds of experiences we can explore.
            </p>
          </div>
          <TextLink href="/work">Explore our work</TextLink>
        </div>
        <div className="project-grid">
          {projects.map((p) => (
            <Link
              className="project-card"
              key={p.slug}
              href={`/work/${p.slug}`}
            >
              <ProjectPreview kind={p.color} compact />
              <div className="project-card-body">
                <div>
                  <span className="project-category">
                    {p.category} <i /> Concept project
                  </span>
                  <h3>{p.name}</h3>
                </div>
                <span className="round-arrow">
                  <ArrowUpRight size={19} />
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
            <Eyebrow>MORE THAN JUST CODE</Eyebrow>
            <h2>
              A technology partner.
              <br />
              <span>Not a ticket number.</span>
            </h2>
            <p>
              We’re a founder-led company with a simple belief: the best
              technology makes things easier for the people using it.
            </p>
            <TextLink href="/about">Get to know TEKNORYN</TextLink>
          </div>
          <div className="values-grid">
            {[
              {
                icon: MessagesSquare,
                title: "We speak human",
                text: "Clear conversations, honest answers, and a shared understanding of the goal.",
              },
              {
                icon: ShieldCheck,
                title: "Built with care",
                text: "Privacy, testing, and maintainability are part of the work, not an afterthought.",
              },
              {
                icon: Sparkles,
                title: "Smarter, not louder",
                text: "AI where it helps. Human judgment where it matters. No hype required.",
              },
              {
                icon: HeartHandshake,
                title: "Your goals come first",
                text: "A practical scope, transparent expectations, and a solution that fits.",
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
            Here’s a good place to start.
            <br />
            And we’re always open to a conversation.
          </p>
          <TextLink href="/faq">View all FAQs</TextLink>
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
              Owner-selected and consent-gated.
            </p>
          </div>
          <TextLink href="/ai/">View the catalog</TextLink>
        </div>
        <ModelShowcase />
      </section>
      <section className="section container">
        <div className="section-top">
          <div>
            <Eyebrow>LATEST PROJECT · STUDIO CHAT</Eyebrow>
            <h2>
              Chat that feels fast.
              <br />
              <span>Built to feel like an app.</span>
            </h2>
            <p className="section-caption">
              An animated, app-like conversational experience for project
              planning — the studio’s latest chat showcase. Everything runs
              locally in your browser.
            </p>
          </div>
          <TextLink href="/chat/">Open the showcase</TextLink>
        </div>
        <div className="project-grid">
          <Reveal
            href="/chat/"
            className="project-card-pro"
            delay={1}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span
                className="service-icon icon-3"
                style={{ width: 46, height: 46, borderRadius: 12 }}
              >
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
          <Reveal
            href="/face-search/"
            className="project-card-pro"
            delay={2}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span
                className="service-icon icon-4"
                style={{ width: 46, height: 46, borderRadius: 12 }}
              >
                <Camera size={22} />
              </span>
              <span className="deal-badge">Experience</span>
            </div>
            <h3>Face Search</h3>
            <p>
              A local, privacy-first face matching experience — capture and
              match entirely on your device.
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
        </div>
      </section>
      <section className="section container">
        <div className="section-top">
          <div>
            <Eyebrow>GOOD TO KNOW · OFFERS</Eyebrow>
            <h2>
              Offers worth knowing.
              <br />
              <span>Properly animated, properly real.</span>
            </h2>
            <p className="section-caption">
              Every offer below is genuine and confirmed in the written quote —
              no fake discounts, no inflated sale prices.
            </p>
          </div>
          <TextLink href="/pricing/">See pricing</TextLink>
        </div>
        <DealCards />
      </section>
      <section className="section container">
        <div className="section-top" style={{ justifyContent: "center", textAlign: "center" }}>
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
function ArrowDownIcon() {
  return <ArrowRight size={14} className="arrow-down" />;
}
