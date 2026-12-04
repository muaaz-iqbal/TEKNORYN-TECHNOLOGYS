import { pageBanners } from "@/lib/banners";
import { businessEmail } from "@/lib/enquiries";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowUpRight,
  Mail,
  ShieldCheck,
  Globe2,
  FileText,
  MessageSquare,
  Info,
} from "lucide-react";
import {
  PageHeading,
  CTA,
  ServiceIcon,
  ButtonLink,
  Eyebrow,
  TextLink,
  CheckItem,
} from "@/components/ui";
import { FAQList } from "@/components/faq";
import { WorkGallery } from "@/components/work-gallery";
import { PricingCards } from "@/components/pricing";
import { GeoPricing } from "@/components/geo-pricing";
import { RequirementChat } from "@/features/assistant/requirement-chat";
import { services, steps, articles, policies, faqs } from "@/lib/content";
import { jsonLd, canonicalOrigin, pageMetadata } from "@/lib/site";
import { FounderProfile } from "@/components/founder-profile";

const pageInfo: Record<
  string,
  {
    label: string;
    title: string;
    description: string;
    keywords?: string[];
  }
> = {
  services: {
    label: "OUR SERVICES",
    title: "The right technology. For a real need.",
    description:
      "Websites, Android & Next.js applications, custom software, and practical AI automation. Each engagement starts with discovery to agree scope and approach.",
    keywords: [
      "software development services",
      "Android app development",
      "Next.js web development",
      "AI chatbot development",
    ],
  },
  work: {
    label: "OUR WORK / CONCEPT GALLERY",
    title: "An idea of what’s possible.",
    description:
      "Explore illustrative interface concepts. These are not paid client projects, deployed products, or evidence of business outcomes.",
  },
  "how-we-work": {
    label: "OUR PROCESS",
    title: "Good work. No guesswork.",
    description:
      "From the first conversation to the final handover, clarity and collaboration are part of every stage.",
  },
  about: {
    label: "ABOUT TEKNORYN",
    title: "Thoughtful technology. Human at the core.",
    description:
      "TEKNORYN TECHNOLOGIES is a founder-led software engineering studio by Muaaz Iqbal focused on turning real problems into practical digital products.",
  },
  founder: {
    label: "MEET THE FOUNDER",
    title: "Muaaz Iqbal",
    description:
      "Muaaz Iqbal — Founder & Lead Developer of TEKNORYN TECHNOLOGIES. Full-stack Next.js, AI, and Android engineer from Kasur, Punjab, Pakistan behind Mizanora, BarakatWave TV, Asaan Lang, and SIRAVEX.",
    keywords: [
      "Muaaz Iqbal",
      "Muaaz Iqbal Founder",
      "Muaaz Iqbal TEKNORYN",
      "Muaaz Iqbal Mizanora",
      "Muaaz Iqbal Kasur",
      "Muaaz Iqbal Android developer",
      "Muaaz Iqbal full stack developer",
    ],
  },
  pricing: {
    label: "PRICING & PROPOSALS",
    title: "A clear scope. A considered quote.",
    description:
      "Every project is different. Review transparent regional starting bands and request an agreed proposal in PKR, USD, or your local currency.",
  },
  contact: {
    label: "LET’S TALK",
    title: "Start with a conversation.",
    description:
      "Tell us what you are trying to solve. You do not need to know the technology or have every requirement figured out.",
  },
  insights: {
    label: "INSIGHTS & ENGINEERING GUIDES",
    title: "A little clarity goes a long way.",
    description:
      "Practical engineering notes on AI technologies, Android & Next.js development, regional pricing, and product planning by TEKNORYN TECHNOLOGIES.",
  },
  faq: {
    label: "FREQUENTLY ASKED QUESTIONS",
    title: "Good questions. Straight answers.",
    description:
      "A practical introduction to our process, estimates, confidentiality, and approach to AI-assisted delivery.",
  },
  policies: {
    label: "TRUST & RESPONSIBILITY",
    title: "Clear expectations matter.",
    description:
      "Draft policy templates for professional legal review. They are not finalized agreements and must be approved before commercial launch.",
  },
  assistant: {
    label: "PLAN WITH THE ASSISTANT",
    title: "Describe it once. We will shape it together.",
    description:
      "A guided browser-only planner that turns your idea into a clear project brief, with region-aware budget bands and a 10% first-project discount for new clients.",
  },
};

export function generateStaticParams() {
  return Object.keys(pageInfo).map((page) => ({ page }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const p = pageInfo[page];
  if (!p) return {};
  if (page === "founder") {
    return pageMetadata(
      "Muaaz Iqbal — Founder & Lead Developer",
      p.description,
      "/founder",
      false,
      {
        ogType: "profile",
        keywords: p.keywords,
        images: [
          {
            url: "/brand/founder/muaaz-formal.jpeg",
            width: 960,
            height: 1280,
            alt: "Muaaz Iqbal — Founder & Lead Developer of TEKNORYN TECHNOLOGIES",
          },
          {
            url: "/brand/founder/muaaz-black.jpeg",
            width: 960,
            height: 1280,
            alt: "Muaaz Iqbal — Full-Stack, AI & Android Engineer",
          },
        ],
      },
    );
  }
  return pageMetadata(p.title, p.description, `/${page}`, false, {
    keywords: p.keywords,
  });
}

export default async function PublicPage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const info = pageInfo[page];
  if (!info) notFound();

  return (
    <>
      <PageHeading
        label={info.label}
        title={info.title}
        description={info.description}
        art={pageBanners[page]}
      />
      <div className="container page-content">
        {page === "services" && (
          <>
            <div className="notice">
              <Info size={19} />
              <p>
                This catalogue describes proposed service scopes across web,
                Android, software, and AI engineering. Availability, platform
                support, and feasibility are confirmed during discovery.
              </p>
            </div>
            <div className="services-grid">
              {services.map((s) => (
                <Link
                  className="service-card"
                  href={`/services/${s.slug}/`}
                  key={s.slug}
                >
                  <div className="service-top">
                    <span className="service-icon">
                      <ServiceIcon name={s.icon} />
                    </span>
                    <ArrowUpRight size={18} />
                  </div>
                  <h2 style={{ fontSize: 19, marginBottom: 10 }}>{s.title}</h2>
                  <p>{s.description}</p>
                  <span className="service-learn">
                    Explore this service
                    <ArrowUpRight size={13} />
                  </span>
                </Link>
              ))}
            </div>
          </>
        )}

        {page === "work" && (
          <>
            <div className="notice">
              <ShieldCheck size={20} />
              <p>
                <strong>Transparency first.</strong> These static UI studies
                explore potential directions. No client names, testimonials,
                performance figures, or commissioned outcomes are claimed.
              </p>
            </div>
            <WorkGallery />
          </>
        )}

        {page === "how-we-work" && (
          <>
            <div className="steps-grid">
              {steps.map((s) => (
                <div className="step" key={s.number}>
                  <div className="step-line">
                    <span>{s.number}</span>
                    <i aria-hidden="true" />
                  </div>
                  <h2 style={{ fontSize: 22, marginBottom: 12 }}>{s.title}</h2>
                  <p>{s.description}</p>
                </div>
              ))}
            </div>
            <div className="detail-grid" style={{ marginTop: 52 }}>
              <div className="prose">
                <h2>Agree before we build.</h2>
                <p>
                  Discovery covers your users, the problem, existing systems,
                  constraints, and budget. Unusual requests may need a separate
                  feasibility assessment. If something is outside our capability
                  or provider terms, we say so plainly.
                </p>
                <h2>Milestones, not mystery.</h2>
                <p>
                  A written proposal defines deliverables, exclusions,
                  estimates, client dependencies, review points, and acceptance
                  criteria. Changes are reviewed for scope, cost, and timing
                  before they enter the plan.
                </p>
                <h2>Review, handover, and support.</h2>
                <p>
                  We test against agreed requirements, make space for client
                  review, and document what is delivered. Ownership, third-party
                  licences, access transfer, and any maintenance arrangement
                  belong in the written agreement.
                </p>
              </div>
              <aside className="panel" style={{ alignSelf: "start" }}>
                <Eyebrow>BUILT INTO THE PROCESS</Eyebrow>
                <h2>Clarity at every step.</h2>
                <ul className="check-list">
                  {[
                    "Human approval for consequential actions",
                    "Explicit scope and exclusions",
                    "Privacy and least-privilege access",
                    "Testing and review checkpoints",
                    "Documented handover and support boundaries",
                  ].map((t) => (
                    <CheckItem key={t}>{t}</CheckItem>
                  ))}
                </ul>
                <ButtonLink href="/start-project/">
                  Start a project brief
                </ButtonLink>
              </aside>
            </div>
          </>
        )}

        {page === "about" && (
          <>
            <div className="detail-grid">
              <div className="prose">
                <Eyebrow>BUILD INTELLIGENT. SOLVE BETTER.</Eyebrow>
                <h2>A practical approach to building.</h2>
                <p>
                  Technology is useful when it solves a real problem. TEKNORYN
                  TECHNOLOGIES works with individuals, founders, and businesses
                  to understand a need, define a realistic scope, and build
                  toward an agreed outcome.
                </p>
                <p>
                  The company is founded by <strong>Muaaz Iqbal</strong> in
                  Kasur, Punjab, serving clients in Pakistan and worldwide. Work
                  is human-led and may be AI-assisted, with a named engineer
                  responsible for communication, quality, approvals, and
                  delivery.
                </p>
                <h2>Care over claims.</h2>
                <p>
                  We do not promise every idea is feasible. We do not present
                  concepts as client work or automation as a substitute for
                  judgment. We value clear communication, maintainable software,
                  and honest limits.
                </p>
                <TextLink href="/founder/">Meet Muaaz Iqbal</TextLink>
              </div>
              <aside className="panel" style={{ alignSelf: "start" }}>
                <Eyebrow>OUR STANDARDS</Eyebrow>
                <ul className="check-list">
                  {[
                    "Understand the problem before picking a tool",
                    "Keep private information private",
                    "Agree the scope before starting work",
                    "Test the work and document the handover",
                    "Use AI deliberately, with human review",
                  ].map((t) => (
                    <CheckItem key={t}>{t}</CheckItem>
                  ))}
                </ul>
              </aside>
            </div>
            <div className="content-grid" style={{ marginTop: 48 }}>
              {[
                [
                  "Listen first",
                  "Useful products start with understanding users, constraints, and what success actually means.",
                ],
                [
                  "Build responsibly",
                  "Privacy, security, accessibility, and maintainability shape how we approach delivery.",
                ],
                [
                  "Stay accountable",
                  "A founder-led process keeps responsibility visible. AI can assist; a human makes the consequential decisions.",
                ],
              ].map(([t, d]) => (
                <div className="panel value-card" key={t}>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {page === "founder" && (
          <>
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: jsonLd([
                  {
                    "@context": "https://schema.org",
                    "@type": "ProfilePage",
                    "@id": `${canonicalOrigin}/founder/#profilepage`,
                    url: `${canonicalOrigin}/founder/`,
                    name: "Muaaz Iqbal — Founder & Lead Developer of TEKNORYN TECHNOLOGIES",
                    mainEntity: { "@id": `${canonicalOrigin}/founder/#person` },
                  },
                  {
                    "@context": "https://schema.org",
                    "@type": "Person",
                    "@id": `${canonicalOrigin}/founder/#person`,
                    name: "Muaaz Iqbal",
                    url: `${canonicalOrigin}/founder/`,
                    image: [
                      `${canonicalOrigin}/brand/founder/muaaz-formal.jpeg`,
                      `${canonicalOrigin}/brand/founder/muaaz-black.jpeg`,
                    ],
                    jobTitle:
                      "Founder & Lead Full-Stack, AI & Android Developer",
                    worksFor: {
                      "@type": "Organization",
                      "@id": `${canonicalOrigin}/#organization`,
                      name: "TEKNORYN TECHNOLOGIES",
                      url: `${canonicalOrigin}/`,
                    },
                    sameAs: [
                      "https://github.com/muaaz-iqbal",
                      "https://mizanora.vercel.app",
                      "https://barakatwave.vercel.app",
                    ],
                    knowsAbout: [
                      "Next.js",
                      "React",
                      "TypeScript",
                      "Android App Development",
                      "Kotlin",
                      "Jetpack Compose",
                      "Firebase",
                      "AI Agents & Automation",
                      "Urdu-first Software",
                    ],
                    address: {
                      "@type": "PostalAddress",
                      addressLocality: "Kasur",
                      addressRegion: "Punjab",
                      addressCountry: "PK",
                    },
                  },
                ]),
              }}
            />
            <FounderProfile />
          </>
        )}

        {page === "pricing" && (
          <>
            <PricingCards />
            <GeoPricing />
          </>
        )}

        {page === "contact" && (
          <div className="detail-grid">
            <div className="prose">
              <Eyebrow>THE FIRST STEP CAN BE SIMPLE</Eyebrow>
              <h2>What are you hoping to make better?</h2>
              <p>
                Describe the challenge, who it affects, and the result you want.
                Our project brief helps organize the details without needing a
                technical specification.
              </p>
              <ButtonLink href="/start-project/">
                Prepare a project brief
              </ButtonLink>
              <div className="contact-options">
                <a href={`mailto:${businessEmail}`}>
                  <Mail size={17} />
                  {businessEmail}
                </a>
                <span>
                  <Globe2 size={17} /> Pakistan + international project
                  enquiries
                </span>
                <a href="https://wa.me/923062015326">
                  <MessageSquare size={17} /> WhatsApp: +92 306 2015326
                </a>
              </div>
              <p className="contact-response">
                Response times and a preferred communication channel will be
                agreed during your enquiry discussion. No immediate-response
                guarantee is made.
              </p>
            </div>
            <aside className="panel">
              <FileText size={26} />
              <h2 style={{ marginTop: 16 }}>A useful first message.</h2>
              <ul className="check-list">
                {[
                  "What is difficult or missing today?",
                  "Who needs to use the solution?",
                  "What does a useful first release look like?",
                  "Do you have a budget range or target date?",
                  "Do you need an NDA before sharing more?",
                ].map((t) => (
                  <CheckItem key={t}>{t}</CheckItem>
                ))}
              </ul>
              <div className="notice" style={{ marginBottom: 0 }}>
                <Info size={18} />
                <p>
                  Prepare and review a brief, then explicitly submit it with
                  your verified account. Follow up in your portal’s private
                  conversation. Save/Download do not submit anything.
                </p>
              </div>
            </aside>
          </div>
        )}

        {page === "assistant" && (
          <div className="detail-grid">
            <div style={{ maxWidth: 760 }}>
              <RequirementChat />
            </div>
            <aside className="panel" style={{ alignSelf: "start" }}>
              <FileText size={26} />
              <h2 style={{ marginTop: 16 }}>How this planner works.</h2>
              <ul className="check-list">
                <CheckItem>
                  Five quick questions — build type, region, budget band,
                  timeline and must-haves
                </CheckItem>
                <CheckItem>
                  Runs entirely in your browser; nothing is sent or stored
                </CheckItem>
                <CheckItem>
                  Produces a structured brief you can copy or carry into the
                  Start Project form
                </CheckItem>
                <CheckItem>
                  Fixed planner logic — not live AI; live AI Help remains
                  separately consented and owner-controlled
                </CheckItem>
                <CheckItem>
                  New clients get a 10% first-project discount, confirmed in the
                  written quote
                </CheckItem>
              </ul>
              <div className="notice" style={{ marginBottom: 0 }}>
                <Info size={18} />
                <p>
                  Submitting the formal brief requires a verified account. This
                  planner never collects your IP address or location beyond the
                  region you pick.
                </p>
              </div>
            </aside>
          </div>
        )}

        {page === "insights" && (
          <>
            <div className="content-grid">
              {articles.map((a) => (
                <Link
                  className="article-card"
                  href={`/insights/${a.slug}/`}
                  key={a.slug}
                >
                  <span className="article-category">{a.category}</span>
                  <h2>{a.title}</h2>
                  <p>{a.summary}</p>
                  <span>
                    {a.read}
                    <ArrowUpRight size={18} />
                  </span>
                </Link>
              ))}
            </div>
            <p className="pricing-note">
              These original engineering and planning guides are general
              guidance, not client case studies or claims of measured outcomes.
            </p>
          </>
        )}

        {page === "faq" && (
          <>
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: jsonLd({
                  "@context": "https://schema.org",
                  "@type": "FAQPage",
                  mainEntity: faqs.map(({ q, a }) => ({
                    "@type": "Question",
                    name: q,
                    acceptedAnswer: {
                      "@type": "Answer",
                      text: a,
                    },
                  })),
                }),
              }}
            />
            <div className="prose" style={{ maxWidth: 900 }}>
              <FAQList />
            </div>
          </>
        )}

        {page === "policies" && (
          <>
            <div className="notice notice-warning">
              <Info size={20} />
              <p>
                <strong>Legal review required before launch.</strong> These are
                working templates, not legal advice. Business contact, governing
                law, retention periods, commercial terms, and provider
                disclosures must be finalized by an appropriately qualified
                professional.
              </p>
            </div>
            <div className="policy-list">
              {policies.map((p) => (
                <Link href={`/policies/${p.slug}/`} key={p.slug}>
                  {p.title}
                  <ArrowUpRight size={17} />
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
      {!["policies", "contact", "founder"].includes(page) && <CTA />}
    </>
  );
}
