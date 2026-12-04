export const company = "TEKNORYN TECHNOLOGIES";
export const services = [
  {
    slug: "website-development",
    title: "Website Development",
    short: "Websites",
    icon: "globe",
    description: "Fast, thoughtful websites that turn visitors into customers.",
    details:
      "A clear, accessible website gives your business a useful home online. We plan the structure around what your visitors need, then build responsive pages with a maintainable content setup.",
    deliverables: [
      "Content and page-structure discovery",
      "Responsive page design and development",
      "Technical SEO and accessibility checks",
      "Deployment and editing handover",
    ],
    fit: "Business websites, landing pages, and a first online presence.",
  },
  {
    slug: "web-applications",
    title: "Web Applications",
    short: "Web Apps",
    icon: "code",
    description: "Purpose-built platforms for the way your business works.",
    details:
      "Bring a repeatable business process into a focused web application. We define user roles, data flows, and the smallest useful release before implementation.",
    deliverables: [
      "Requirements and acceptance criteria",
      "Responsive interfaces and authenticated flows",
      "Database and API integration",
      "Testing, documentation, and handover",
    ],
    fit: "Client portals, booking tools, internal platforms, and workflow applications.",
  },
  {
    slug: "mobile-applications",
    title: "Mobile Applications",
    short: "Mobile Apps",
    icon: "phone",
    description: "Practical mobile experiences, built around your users.",
    details:
      "We first check whether a responsive web app or an Android application best meets the need. Device features, offline behavior, store requirements, and platform support are agreed during discovery.",
    deliverables: [
      "Platform and device feasibility review",
      "Mobile-first user experience",
      "Agreed platform implementation",
      "Device testing and release guidance",
    ],
    fit: "Mobile-first services and Android workflows. iOS feasibility is reviewed separately.",
  },
  {
    slug: "ai-automation",
    title: "AI & Automation",
    short: "AI & Automation",
    icon: "sparkles",
    description: "Less repetitive work. More room for what matters.",
    details:
      "Connect a specific workflow to appropriate automation or AI tools, with clear human checkpoints. We review privacy, model costs, error handling, and fallback behavior before connecting live data.",
    deliverables: [
      "Workflow and privacy assessment",
      "Provider integration for an agreed task",
      "Human review and fallback controls",
      "Usage-limit and evaluation guidance",
    ],
    fit: "Drafting, document workflows, internal assistants, and repetitive business tasks.",
  },
  {
    slug: "custom-software",
    title: "Custom Software",
    short: "Custom Software",
    icon: "layers",
    description:
      "The right tools for problems off-the-shelf software cannot solve.",
    details:
      "A custom build starts with a feasibility review, not a feature promise. We map constraints, integrations, maintainability, and risk to a realistic phased scope.",
    deliverables: [
      "Technical discovery and risk assessment",
      "System and data-model design",
      "Milestone-based implementation",
      "Tests and operational documentation",
    ],
    fit: "Specialized operations with well-defined requirements and an accountable owner.",
  },
  {
    slug: "e-commerce",
    title: "E-commerce Solutions",
    short: "E-commerce",
    icon: "cart",
    description: "Online storefronts that make buying feel effortless.",
    details:
      "Plan a useful catalogue, clear product pages, and a checkout compatible with your market. Payment-provider eligibility, order operations, and shipping integrations are reviewed before agreement.",
    deliverables: [
      "Catalogue and customer journey design",
      "Responsive store implementation",
      "Eligible checkout integration or manual flow",
      "Order-management handover",
    ],
    fit: "Focused product stores and improvements to existing shopping experiences.",
  },
  {
    slug: "chatbots",
    title: "Chatbots",
    short: "Chatbots",
    icon: "message",
    description: "Helpful conversations with a clear path to a human.",
    details:
      "A chatbot should know its boundaries. We define approved knowledge, escalation paths, privacy controls, and evaluation questions so automation stays useful.",
    deliverables: [
      "Conversation and escalation map",
      "Approved knowledge integration",
      "Clear AI disclosure",
      "Testing against agreed scenarios",
    ],
    fit: "Frequently asked questions, guided discovery, and internal knowledge support.",
  },
  {
    slug: "dashboards",
    title: "Dashboards",
    short: "Dashboards",
    icon: "chart",
    description: "Make business information clear and actionable.",
    details:
      "Turn agreed data sources into role-appropriate views. We prioritize decisions over decorative charts and distinguish real-time data from cached summaries.",
    deliverables: [
      "Metric and data-source definition",
      "Role-based views",
      "Filters and useful exports",
      "Loading, empty, and error states",
    ],
    fit: "Operations, reporting, and team coordination.",
  },
  {
    slug: "api-integrations",
    title: "API Integrations",
    short: "API Integrations",
    icon: "workflow",
    description: "Connect your tools without connecting unnecessary risk.",
    details:
      "Review official API capabilities, authentication, quotas, and webhooks before implementation. Integrations need observable failures and safe retries, not only a happy path.",
    deliverables: [
      "Provider capability assessment",
      "Secret-safe integration",
      "Validation and error handling",
      "Integration documentation",
    ],
    fit: "Connecting existing business tools and approved external services.",
  },
  {
    slug: "saas-mvp",
    title: "SaaS MVP Development",
    short: "SaaS MVPs",
    icon: "rocket",
    description: "Validate your idea with a small, useful first release.",
    details:
      "Reduce a large idea to one valuable user journey. We agree what is excluded and use milestones to learn before committing to a broader product.",
    deliverables: [
      "MVP scope and exclusions",
      "Core journey implementation",
      "Authentication and data foundation",
      "Release and learning checklist",
    ],
    fit: "Founders validating a narrowly scoped software product.",
  },
  {
    slug: "ui-ux-redesign",
    title: "UI/UX Redesign",
    short: "UI/UX Redesign",
    icon: "palette",
    description: "Clearer journeys, more consistent interfaces.",
    details:
      "We examine the existing journey, identify friction, and propose improvements that fit the technical constraints. A redesign does not need to discard working code.",
    deliverables: [
      "Existing experience review",
      "Responsive interaction designs",
      "Reusable interface patterns",
      "Implementation or design handover as agreed",
    ],
    fit: "Existing products with usability, consistency, or mobile-layout issues.",
  },
  {
    slug: "bug-fixing",
    title: "Bug Fixing",
    short: "Bug Fixing",
    icon: "wrench",
    description: "Understand the cause. Fix it. Check for regressions.",
    details:
      "We reproduce the issue, review relevant code and logs, and assess whether a fix is feasible. Access is limited to what is needed and production changes need approval.",
    deliverables: [
      "Issue reproduction and diagnosis",
      "Agreed code correction",
      "Regression checks",
      "Summary of changes and remaining risks",
    ],
    fit: "Reproducible problems in a supported codebase.",
  },
  {
    slug: "technical-consultation",
    title: "Technical Consultation",
    short: "Consultation",
    icon: "compass",
    description: "A practical second opinion before the next big decision.",
    details:
      "Discuss architecture, technical choices, feasibility, or an existing product. Advice is scoped to the evidence available and highlights uncertainty rather than guaranteeing outcomes.",
    deliverables: [
      "Focused discovery discussion",
      "Review of supplied technical context",
      "Options and trade-offs",
      "Written next-step recommendations",
    ],
    fit: "Early product decisions, feasibility reviews, and implementation planning.",
  },
];
export const steps = [
  {
    number: "01",
    title: "We listen",
    description:
      "Tell us the problem, the people it affects, and what a better outcome looks like.",
  },
  {
    number: "02",
    title: "We plan",
    description:
      "Align on feasibility, scope, milestones, and a practical proposal. No surprises.",
  },
  {
    number: "03",
    title: "We build",
    description:
      "Design, develop, and test in focused stages, with you in the loop.",
  },
  {
    number: "04",
    title: "We deliver",
    description:
      "Review together, hand over the work, and agree on the support you need.",
  },
];
export const projects = [
  {
    slug: "orbit-workspace",
    name: "Orbit Workspace",
    category: "Web Apps",
    type: "Concept project",
    description:
      "A focused workspace concept for keeping projects, people, and progress in one place.",
    color: "blue",
    tags: ["Dashboard", "Web application"],
    scope:
      "Explore how a small team could organize milestones and review work without a cluttered interface.",
    features: [
      "A central project overview",
      "Milestone and task organization",
      "A clear activity timeline",
    ],
  },
  {
    slug: "flow-ai",
    name: "Flow AI",
    category: "AI & Automation",
    type: "Concept project",
    description:
      "An automation concept that connects repetitive tasks with human review.",
    color: "purple",
    tags: ["Automation", "AI workflow"],
    scope:
      "Illustrate a workflow where an assistant drafts an output and a person approves the next step.",
    features: [
      "Explicit input and output stages",
      "A human approval gate",
      "Visible processing and failure states",
    ],
  },
  {
    slug: "forma-store",
    name: "Forma Store",
    category: "Websites",
    type: "Concept project",
    description:
      "A minimal storefront concept with an easy-to-browse product experience.",
    color: "mint",
    tags: ["E-commerce", "Website"],
    scope:
      "Explore a clean product-discovery experience for a small home-goods catalogue.",
    features: [
      "Focused category navigation",
      "Readable product information",
      "Mobile-first catalogue layout",
    ],
  },
];
export const faqs = [
  {
    q: "I have an idea, but no technical brief. Can we still talk?",
    a: "Yes. Start with the problem, who it affects, and the outcome you want. Discovery helps turn that into a practical scope. For unusual or larger requests, we first review feasibility.",
  },
  {
    q: "How much will my project cost?",
    a: "Regional starting prices are published on our pricing page in your local currency, and a 10% first-project discount is included for new clients. The final quote depends on scope, integrations, design complexity, timeline, and support, and is confirmed in an agreed PKR or USD proposal before work begins.",
  },
  {
    q: "Do you work with clients outside Pakistan?",
    a: "The service is intended for Pakistan and international clients. We agree communication methods, currency, timezone expectations, and payment arrangements during discovery.",
  },
  {
    q: "Will AI be used on my project?",
    a: "AI may assist research, drafts, code, or testing where appropriate. A human remains responsible for review. Private client files are not sent to third-party AI services without an agreed disclosure and permission.",
  },
  {
    q: "Who owns the delivered work?",
    a: "Ownership, third-party licences, payment conditions, and handover items are set out in the written service agreement before work starts. They are not assumed to be identical for every project.",
  },
  {
    q: "Can I request confidentiality before sharing details?",
    a: "You can indicate that you need an NDA in the project brief. Do not share sensitive files until confidentiality terms and a secure sharing method are agreed.",
  },
];
export const articles = [
  {
    slug: "a-better-project-brief",
    title: "A better project starts with a clearer brief.",
    category: "Project planning",
    read: "4 min read",
    summary:
      "You do not need a technical specification to start. You need a useful description of the problem.",
    sections: [
      [
        "Start with the problem, not the tool",
        "Describe what is difficult today. Who does the work, how often do they do it, and where does the process break? A clear example is more useful than a long feature list.",
      ],
      [
        "Define the smallest useful outcome",
        "Separate what the first release must do from ideas that can wait. Describe a real task a user should be able to complete and what would count as success.",
      ],
      [
        "Share constraints early",
        "Budget ranges, existing software, required integrations, and immovable dates change what is feasible. Tell the team which constraints are flexible and why the fixed ones matter.",
      ],
      [
        "Protect confidential context",
        "Begin with a redacted description. Agree confidentiality and a secure channel before sharing customer data, credentials, private source code, or internal documents.",
      ],
    ],
  },
  {
    slug: "automation-with-human-review",
    title: "Where automation helps. Where humans stay.",
    category: "AI & automation",
    read: "3 min read",
    summary:
      "A useful automation has a narrow job, a visible failure state, and someone accountable for the result.",
    sections: [
      [
        "Choose a repeatable task",
        "A good starting point has known inputs and an output you can check. Drafting an internal summary is different from approving a refund or publishing client work.",
      ],
      [
        "Keep approval separate from generation",
        "Let a tool prepare a draft, then ask a person to approve consequential steps. External messages, price changes, payments, and deployment need explicit authorization.",
      ],
      [
        "Plan for uncertainty",
        "Define timeouts, spending limits, retries, and a manual alternative. Measure behavior against real examples before making an automation part of a live workflow.",
      ],
    ],
  },
  {
    slug: "website-pricing-in-pakistan-2026",
    title: "Website pricing in Pakistan — a 2026 starting guide.",
    category: "Pricing",
    read: "6 min read",
    summary:
      "What a business website really costs in Pakistan in 2026, what TEKNORYN launch packages include, and where the 10% first-project discount applies.",
    sections: [
      [
        "What the Pakistani market charges",
        "Across current 2026 Pakistani surveys, a basic 3–5 page site from a low-cost freelancer sits around PKR 10,000–25,000, a professional developer charges PKR 25,000–60,000, and established agencies quote PKR 50,000–350,000 for the same five pages. E-commerce stores typically start near PKR 80,000–120,000, and real custom web applications begin around PKR 250,000 and climb with scope.",
      ],
      [
        "Where TEKNORYN launch prices sit",
        "Our Starter website begins at PKR 25,000 — PKR 22,500 with the 10% first-project discount — and includes a free .com domain for the first year, first-year hosting, a responsive build, a WhatsApp contact button and a basic SEO setup. Business websites start around PKR 60,000, e-commerce stores around PKR 110,000, and web applications from PKR 280,000. Regional prices for other countries are listed on our pricing page.",
      ],
      [
        "What a serious price must include",
        "A quote under PKR 20,000 is usually an unmodified theme with your logo on it: no discovery, no accessibility checks, no SEO foundation and little support afterwards. A professional quote should cover responsive design, contact journeys, basic technical SEO, testing on real devices, and a handover you actually own.",
      ],
      [
        "The costs nobody quotes",
        "A .com domain renews at roughly PKR 3,000–6,000 per year and workable hosting adds PKR 8,000–25,000 per year. Maintenance plans, if you want one, commonly run PKR 5,000–15,000 monthly. We disclose renewal costs before launch, not after.",
      ],
      [
        "How the 10% discount works",
        "New clients get a 10% discount on their first project — it is already built into the regional prices shown on our pricing page and confirmed in the written proposal. It applies once, to the first agreed project, and is never presented as an inflated fake sale price.",
      ],
    ],
  },
  {
    slug: "international-pricing-guide-2026",
    title: "What websites and apps cost worldwide — and where Pakistan fits.",
    category: "Pricing",
    read: "7 min read",
    summary:
      "US, UK, Gulf and worldwide price bands for websites, stores, apps and MVPs in 2026 — and how a Pakistan-based studio prices fairly for every region.",
    sections: [
      [
        "The worldwide bands",
        "In 2026 a small business website costs about $2,000–8,000 from a US freelancer and $10,000–35,000 from a US agency; UK agencies commonly quote £2,500–10,000. E-commerce starts around $5,000–20,000, and a focused SaaS MVP begins near $8,000–25,000 before rising to $60,000+ for full platforms. Senior developer rates run $80–250/hour in North America versus roughly $28–60/hour for Pakistan-based seniors.",
      ],
      [
        "Why regional pricing is fair, not cheap",
        "The quality bar can stay identical while the rate reflects where the work is done. Lower operating costs in Pakistan let a studio charge $250 for a landing page that a US agency prices at $2,000 — the client pays less, the studio still earns properly, and nobody pretends the difference is a marketing trick.",
      ],
      [
        "How TEKNORYN prices international work",
        "Our pricing page looks at nothing more private than your own browser language and timezone, then shows launch starting prices for your region and currency — with the 10% first-project discount applied. Final quotes are agreed in writing in your currency; approximate conversions are labelled as approximate and refreshed periodically.",
      ],
      [
        "Red flags in too-cheap quotes",
        "No written scope, no revision limits, no testing, no handover of source or credentials, and silence about renewals. A cheap build that needs rebuilding within a year is the most expensive build of all.",
      ],
      [
        "Practical notes for cross-border clients",
        "We work from PKT (UTC+5), agree communication channels and response expectations up front, support NDA-first conversations, and set milestone-based payment terms in the service agreement. Confidential material stays out of general intake until a secure channel is agreed.",
      ],
    ],
  },
  {
    slug: "what-we-build-technology-catalogue",
    title: "What we build: the full technology catalogue.",
    category: "Services",
    read: "6 min read",
    summary:
      "Websites, stores, web apps, Android apps, desktop software, AI chatbots, WhatsApp automation, dashboards, streaming players and more — what each one is, and when it fits.",
    sections: [
      [
        "Web foundations",
        "Landing pages and starter websites for launches and campaigns; 5–12 page business websites with easy editing; WordPress or fully custom builds; blogs and news sites; and e-commerce stores with catalogue, cart, checkout, order management and courier or payment integrations suitable for your market.",
      ],
      [
        "Software platforms",
        "Web applications and SaaS MVPs with accounts, roles and workflows; internal admin panels; dashboards and reporting; booking and appointment systems; POS and inventory tools; school, clinic and client-portal systems; and API integrations that connect the tools you already run.",
      ],
      [
        "Android & desktop",
        "Android applications built for store release and tested on real devices; Windows desktop software and internal tools; kiosk and counter setups; and PWA installs that behave like apps without needing a store.",
      ],
      [
        "AI & automation",
        "Website and WhatsApp chatbots with clear escalation to a human; AI assistants with explicit consent, bounded context and human review; workflow automation for repetitive tasks; document drafting pipelines; and AI disclosure built in from day one.",
      ],
      [
        "Media & streaming",
        "IPTV and live-TV web players, streaming pipelines, media library sites and PWA media apps — an area the founder has shipped publicly, from 800+ channel lineups to self-healing broadcast tooling.",
      ],
      [
        "Where to start",
        "Describe the problem in the Planner Assistant and it will shape a structured brief with a region-aware budget band; then submit the formal brief from the Start Project page. First projects include the 10% new-client discount shown on the pricing page.",
      ],
    ],
  },
  {
    slug: "ai-technologies-modern-software-2026",
    title:
      "AI technologies in real software: agents, assistants, and practical boundaries.",
    category: "AI technologies",
    read: "6 min read",
    summary:
      "How TEKNORYN TECHNOLOGIES approaches modern AI software engineering — combining Gemini, Claude, structured workflows, and human review without hype.",
    sections: [
      [
        "Why practical AI beats noisy demos",
        "Modern AI technologies can summarize documents, classify enquiries, assist coding, draft Urdu and English responses, and guide visitors through complex choices. Yet an impressive demo is not a reliable product. Real business software requires clear input validation, spending caps, privacy rules, and a person accountable for final decisions.",
      ],
      [
        "Architecture for safe AI applications",
        "At TEKNORYN TECHNOLOGIES, AI integrations separate model inference from privileged actions. Browser assistants run behind App Check and explicit user consent, while server-side workflows validate schemas before anything touches Cloud Firestore or external APIs.",
      ],
      [
        "Choosing the right model for the job",
        "Deep reasoning models fit architecture planning and complex document analysis; fast low-latency models fit conversational chat, intake helpers, and everyday team tools. Matching model capability to the task keeps software fast and predictable.",
      ],
      [
        "Human-in-the-loop by default",
        "Quotes, scope commitments, database mutations, and client deliverables always stay under human review. AI accelerates the craft; human engineering judgment guarantees the outcome.",
      ],
    ],
  },
  {
    slug: "android-and-nextjs-app-development-guide",
    title:
      "Fast Android apps, PWAs, and Next.js platforms built for real devices.",
    category: "App development",
    read: "5 min read",
    summary:
      "Choosing between an installable PWA, a Next.js web application, and a native Kotlin Android build — engineered for smooth 60fps performance on everyday phones.",
    sections: [
      [
        "Design for the phone in your user's hand",
        "Many users in Pakistan and emerging markets browse on mid-range or budget Android phones over variable mobile networks. Smooth scrolling, lightweight WebP visuals, bottom-bar thumb navigation, and instant static delivery make a bigger difference than heavy visual gimmicks.",
      ],
      [
        "When an installable PWA is the smartest first release",
        "A well-engineered Next.js Progressive Web App installs directly to the Android home screen, launches full-screen, caches core assets, and updates instantly without app-store delays — ideal for portals, catalogues, dashboards, and MVP launches.",
      ],
      [
        "When native Android with Kotlin & Jetpack Compose wins",
        "When a product relies on deep hardware integration, background services, or Google Play distribution, native Kotlin and Jetpack Compose provide first-class Android performance. Discovery helps pick the right path before writing code.",
      ],
    ],
  },
  {
    slug: "muaaz-iqbal-founder-engineering-vision",
    title:
      "Engineering with accountability: Muaaz Iqbal on building TEKNORYN TECHNOLOGIES.",
    category: "Founder & studio",
    read: "5 min read",
    summary:
      "How founder Muaaz Iqbal brings lessons from Mizanora, Asaan Lang, live streaming pipelines, and full-stack Android & AI coding into TEKNORYN TECHNOLOGIES.",
    sections: [
      [
        "From Kasur to global digital products",
        "Founded by Muaaz Iqbal in Kasur, Punjab, Pakistan, TEKNORYN TECHNOLOGIES grew out of years of shipping real public systems end to end — from the 11,000+ product Mizanora platform and Noor AI assistant to Asaan Lang, SIRAVEX, and automated broadcast tooling.",
      ],
      [
        "New coding workflows, timeless engineering discipline",
        "Modern coding pairs TypeScript, Next.js 16, Firebase security rules, automated Playwright accessibility suites, and Vercel serverless functions with AI-assisted iteration. Every release is typechecked, linted, security-tested, and verified before deployment.",
      ],
      [
        "Why ownership and clean handover matter",
        "Every client engagement is structured around transparent written scope, clean repository architecture, documented configuration, and direct founder accountability from first brief to final handover.",
      ],
    ],
  },
];
export const policies = [
  {
    slug: "privacy",
    title: "Privacy Policy",
    sections: [
      [
        "Information and purpose",
        "Account identity is processed by Firebase Authentication. If you explicitly submit a reviewed enquiry, its account UID/email, contact details, project brief, server timestamps, status and subsequent text conversation are stored in Cloud Firestore. Enquiry content is accessible to its verified owner and verified administrators under access rules. Local Save/Download alone do not submit anything. The business must finalize lawful basis, retention and processor terms through legal review.",
      ],
      [
        "Private by default",
        "Project conversations, files, invoices, and account information must not be published. Public case studies require separate permission.",
      ],
      [
        "Optional AI Help",
        "Written planning guides do not contact an AI model. If live AI is owner-enabled, you must explicitly consent before asking; your question and limited recent AI turns are processed by Google/Firebase under applicable provider terms. This assistant cannot read private project records or take actions. The app keeps its transcript in page memory only, not its database or localStorage. Clearing this page does not delete provider-held records. Keep confidential and personal information out of prompts.",
      ],
      [
        "Your requests",
        "Contact mezanora.market@gmail.com for access, correction, export or deletion requests. Clearing a browser draft does not delete a submitted Firestore enquiry or message. Deletion/export requests require identity verification and owner handling; no automatic retention/deletion service is promised. Some records may need legal retention.",
      ],
    ],
  },
  {
    slug: "terms",
    title: "Terms of Service",
    sections: [
      [
        "Scope of service",
        "Work begins only under an agreed written scope. Deliverables, exclusions, price, currency, milestones, acceptance criteria, and support must be agreed in the service agreement.",
      ],
      [
        "Responsible use",
        "Do not submit unlawful material, malicious files, stolen credentials, or content you lack permission to share. Feasibility and provider restrictions may limit a request.",
      ],
      [
        "Launch requirements",
        "Applicable law, dispute resolution, liability, contact details, and consumer rights require qualified legal review before these terms are relied upon.",
      ],
    ],
  },
  {
    slug: "cookies",
    title: "Cookie Policy",
    sections: [
      [
        "Current website",
        "The website does not add advertising or analytics trackers. Save draft optionally stores a brief in localStorage; Download prepares a local file. Explicit secure submission is separate and stores the enquiry in Firestore. Private enquiry/chat listeners use memory-only Firestore caching rather than persistent offline database storage.",
      ],
      [
        "Essential account storage",
        "Account routes use Firebase Authentication with essential browser session storage. Sign-in details are processed by Firebase; Google sign-in also involves Google’s identity services. The app does not enable Google Analytics. Any future non-essential tracking requires a separate privacy and consent review.",
      ],
      [
        "Your control",
        "You can clear a saved brief from the form. Clearing site data in your browser also removes locally stored drafts.",
      ],
    ],
  },
  {
    slug: "refunds",
    title: "Refund & Cancellation Policy",
    sections: [
      [
        "Written agreement first",
        "Cancellation notice, milestone billing, deposits, approved expenses, and any refund eligibility must be set out before payment. This draft does not impose a blanket no-refund rule.",
      ],
      [
        "Review of a request",
        "A cancellation or refund request should be reviewed against completed work, the signed scope, and applicable consumer law. No automated refund is issued by this website.",
      ],
    ],
  },
  {
    slug: "service-agreement",
    title: "Service Agreement",
    sections: [
      [
        "Project schedule",
        "The final agreement must identify both parties, deliverables, exclusions, dependencies, milestones, price and currency, taxes where relevant, and approval responsibilities.",
      ],
      [
        "Acceptance and changes",
        "Agree a review period, acceptance criteria, revision limits, and a written change-request process. Specify how late feedback and third-party delays affect the schedule.",
      ],
      [
        "Handover and support",
        "Document repositories, deployment access, credentials transfer, licences, warranty scope, and any separately priced maintenance.",
      ],
    ],
  },
  {
    slug: "confidentiality",
    title: "NDA & Confidentiality",
    sections: [
      [
        "Before sharing",
        "Request an NDA before submitting highly confidential information. Selecting the NDA option is a request, not an executed confidentiality agreement.",
      ],
      [
        "Agreed protection",
        "The signed document must define confidential material, permitted recipients and purpose, exclusions, security measures, retention, return or deletion, and legally required disclosure.",
      ],
    ],
  },
  {
    slug: "ownership",
    title: "IP & Handover",
    sections: [
      [
        "Ownership in writing",
        "The agreement must distinguish bespoke deliverables, pre-existing tools, open-source dependencies, third-party assets, and client-provided materials.",
      ],
      [
        "Transfer conditions",
        "Specify when rights transfer, any payment conditions, licence obligations, and what source files and documentation will be delivered. Client work is not public portfolio material by default.",
      ],
    ],
  },
  {
    slug: "ai-disclosure",
    title: "AI & Third-party Disclosure",
    sections: [
      [
        "Human accountability",
        "AI may assist planning, coding, drafting, and testing. Generated output requires review and does not replace responsibility for quality or approvals.",
      ],
      [
        "Client data and consent",
        "Before private information is sent to a provider, agree the purpose, data involved, provider, retention, and suitable permissions. The optional AI Help integration uses Firebase AI Logic with the Gemini Developer API only after owner activation and explicit prompt consent. It is off by default. Only the typed question and up to six recent conversation messages are sent; no private enquiry, chat, account profile or files are automatically included. Do not send private information or secrets. The app does not save these transcripts, but the provider’s applicable processing and retention terms still apply; clearing the page does not erase provider records. AI answers are not binding prices, project acceptance or professional advice.",
      ],
    ],
  },
  {
    slug: "acceptable-use",
    title: "Acceptable-use Policy",
    sections: [
      [
        "Prohibited activity",
        "Do not use this service to facilitate fraud, malware, harassment, privacy violations, unauthorized access, or illegal content.",
      ],
      [
        "Safe collaboration",
        "Share only material you are authorized to provide. Do not upload executables, secrets, identity documents, or payment card data through general intake. Abuse controls and reporting must be ready before enabling any community.",
      ],
    ],
  },
];

/**
 * Studio AI model catalog. These are the model families the studio can
 * configure for AI-assisted work. The owner selects the active provider and
 * model from the admin panel; live public inference stays owner-gated and is
 * off by default. No model is claimed to be deployed without owner activation.
 */
export const aiModels = [
  {
    slug: "opus",
    family: "Claude Opus",
    badge: "Most capable",
    blurb:
      "The strongest model family for deep planning, complex reasoning and long documents — chosen when quality matters more than speed.",
    bestFor: [
      "Complex project planning",
      "Architecture decisions",
      "Long-form analysis",
    ],
    speed: "measured",
  },
  {
    slug: "sonnet",
    family: "Claude Sonnet",
    badge: "Balanced",
    blurb:
      "A balanced model family for everyday assistant work — strong quality with lower latency, ideal for chat and quick iteration.",
    bestFor: ["Chat assistants", "Fast drafting", "Iterative workflows"],
    speed: "fast",
  },
  {
    slug: "gemini",
    family: "Gemini · Firebase AI Logic",
    badge: "Integrated",
    blurb:
      "The integrated Firebase AI Logic path with App Check, safety settings and bounded context — the approved browser inference route.",
    bestFor: [
      "Browser assistants",
      "App Check enforced flows",
      "Firebase-native apps",
    ],
    speed: "fast",
  },
] as const;

/** Latest project showcase — the studio chat experience. */
export const chatProject = {
  slug: "studio-chat",
  name: "Studio Chat",
  category: "AI & Automation",
  type: "Latest project",
  description:
    "A fast, animated conversational experience for project planning — a public showcase of the studio's latest chat work.",
  color: "violet",
  tags: ["Chat", "AI assistant", "Latest project"],
  scope:
    "Explore a polished chat interface with live animation, bounded context and a clear handover path to a human.",
  features: [
    "Animated, app-like chat surface",
    "Bounded conversation context",
    "Explicit consent before any live AI",
  ],
};

/** Animated offer / deal cards shown across the public site. */
export const deals = [
  {
    slug: "launch-discount",
    badge: "New client",
    title: "10% first-project discount",
    description:
      "New clients get 10% off their first agreed project — already built into the published regional prices, confirmed in the written quote.",
    highlight: true,
  },
  {
    slug: "free-domain",
    badge: "Launch package",
    title: "Free .com domain for year one",
    description:
      "Starter website launches include a free .com domain for the first year, along with first-year hosting and a responsive build.",
    highlight: false,
  },
  {
    slug: "free-seo",
    badge: "Included",
    title: "Basic SEO setup included",
    description:
      "Every launch package includes a basic technical SEO foundation and an accessibility check before handover.",
    highlight: false,
  },
  {
    slug: "free-consultation",
    badge: "No pressure",
    title: "Free discovery conversation",
    description:
      "Describe your problem and get a practical scoping conversation — no technical brief required to start.",
    highlight: false,
  },
] as const;

/** Animated studio stats for the hero / about sections. */
export const studioStats = [
  { label: "Services", value: 14, suffix: "" },
  { label: "Concept projects", value: 4, suffix: "" },
  { label: "AI model families", value: 3, suffix: "" },
  { label: "Regions priced", value: 2, suffix: "+" },
] as const;

/** Face search feature description for the public showcase. */
export const faceSearchFeature = {
  slug: "face-search",
  name: "Face Search",
  category: "AI & Automation",
  type: "Experience",
  description:
    "A local, privacy-first face matching experience — capture from your camera and match against a gallery entirely on your device. No faces leave your browser.",
  color: "cyan",
  tags: ["Camera", "Local matching", "Privacy-first"],
  scope:
    "An honest in-browser demo of camera capture and local similarity matching, with clear limits and no cloud face data.",
  features: [
    "Camera capture with live preview",
    "Local on-device matching demo",
    "No face data sent to any server",
  ],
};
