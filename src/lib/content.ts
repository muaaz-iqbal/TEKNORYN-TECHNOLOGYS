export const company = "TEKNORYN TECHNOLOGIES";

export const parentBrand = {
  name: "Mizanora",
  legalLine:
    "An official software, AI & Android engineering venture under Mizanora",
  url: "https://mizanoraorg.web.app/",
  storeUrl: "https://mizanora.vercel.app/",
  logo: "/brand/mizanora/logo-512.png",
  logoSmall: "/brand/mizanora/logo-192.png",
  huggingfaceOrg: "https://huggingface.co/mizanora/AURION",
  huggingfaceFounder: "https://huggingface.co/muaaziqbal/AURION",
  github: "https://github.com/muaaz-iqbal",
} as const;

export const aurionShowcase = {
  name: "AURION 3.1 — Everything · Organization Edition",
  shortName: "AURION 3.1",
  license: "Apache-2.0 (Custom Branded Weights + Suite)",
  founderUrl: "https://huggingface.co/muaaziqbal/AURION",
  orgUrl: "https://huggingface.co/mizanora/AURION",
  summary:
    "Founded, designed, and engineered by Muaaz Iqbal under the Mizanora Platform — a unified offline-first & organization-ready multimodal AI suite orchestrating 40 specialized models across text, code, vision, speech, video, music, and document generation.",
  highlights: [
    "9 custom-branded GGUF model sizes from 0.6 GB (mobile/laptop) to 8.4 GB Q8_0 and up to 233 GB enterprise tiers",
    "40 orchestrated capabilities: Coding, Reasoning, Vision, Medical/Surgical reference, Text-to-Image, Video, Music & Urdu TTS/STT",
    "119+ languages supported natively — including Urdu, Roman Urdu, English, Arabic, Pashto, Persian, and Hindi",
    "100% private offline execution via Ollama (`ollama create aurion -f Modelfile`) with persistent local SQLite memory (`~/.aurion/aurion.db`)",
    "Built-in Word (`.docx`) & Excel (`.xlsx`) generation, worker task management, and founder-issued organization license verification",
  ],
} as const;

export const founderPhotos = [
  {
    src: "/brand/founder/muaaz-formal.jpeg",
    title: "Muaaz Iqbal — Founder & Lead Engineer of TEKNORYN TECHNOLOGIES",
    alt: "Muaaz Iqbal — Founder & Lead Developer of TEKNORYN TECHNOLOGIES and Mizanora in Kasur, Pakistan",
    caption:
      "Official studio portrait · Founder of TEKNORYN TECHNOLOGIES & Mizanora",
  },
  {
    src: "/brand/founder/muaaz-black.jpeg",
    title: "Muaaz Iqbal — Full-Stack Next.js, AI & Android Developer",
    alt: "Muaaz Iqbal — Pakistani Full-Stack Web, AI, and Android Developer",
    caption: "Full-Stack Web, Android & AI Systems Engineer · Kasur, Punjab",
  },
  {
    src: "/brand/founder/muaaz-minar.jpeg",
    title: "Muaaz Iqbal at Minar-e-Pakistan, Lahore",
    alt: "Muaaz Iqbal standing in front of Minar-e-Pakistan in Lahore, Punjab, Pakistan",
    caption:
      "Minar-e-Pakistan, Lahore · Building Pakistani software for global teams",
  },
  {
    src: "/brand/founder/muaaz-polo.jpeg",
    title: "Muaaz Iqbal — Creator of AURION AI & Asaan Lang",
    alt: "Muaaz Iqbal — Creator of AURION 3.1 AI on Hugging Face and Asaan Lang",
    caption: "Creator of AURION 3.1 Multimodal AI Suite & Asaan Lang",
  },
  {
    src: "/brand/founder/muaaz-shades.jpeg",
    title: "Muaaz Iqbal — Outdoor Portrait",
    alt: "Muaaz Iqbal outdoor portrait in black jacket — Founder of Mizanora & TEKNORYN TECHNOLOGIES",
    caption:
      "Outdoor portrait · Founder of Mizanora, Muslim Islam Org & TEKNORYN",
  },
  {
    src: "/brand/founder/muaaz-college.jpeg",
    title: "Muaaz Iqbal at Islamia Graduate College, Kasur",
    alt: "Muaaz Iqbal at Islamia Graduate College, Kasur where he studies Intermediate Computer Science (ICS)",
    caption:
      "Islamia Graduate College, Kasur · Intermediate Computer Science (ICS)",
  },
  {
    src: "/brand/founder/m1-traders.jpeg",
    title: "Muaaz Iqbal — Founder of M1 Traders & MI Trade Master",
    alt: "Muaaz Iqbal at his multi-screen trading and analytics desk for M1 Traders",
    caption:
      "M1 Traders & MI Trade Master · Educational chart analysis & software tools",
  },
] as const;

export const services = [
  {
    slug: "website-development",
    title: "Website Development",
    short: "Websites",
    icon: "globe",
    description:
      "Ultra-fast, SEO-engineered websites starting at industry-low launch rates.",
    details:
      "A clear, accessible website gives your business a durable home online. We plan the structure around what your visitors need, then build responsive Next.js or custom pages with Core Web Vitals optimization, Schema.org JSON-LD, and Search Console sitemaps included.",
    deliverables: [
      "Content architecture and conversion-focused page structure",
      "Responsive multi-theme design and fast static/SSR build",
      "Technical SEO, XML/Image sitemaps, and WCAG 2.2 AA accessibility",
      "Deployment, domain configuration, and full source handover",
    ],
    fit: "Business websites, high-converting landing pages, and brand launches.",
  },
  {
    slug: "web-applications",
    title: "Web Applications",
    short: "Web Apps",
    icon: "code",
    description:
      "Full-stack TypeScript, Next.js, and cloud platforms built around your workflow.",
    details:
      "Bring repeatable business operations into a fast, role-secured web application. We define user roles, Firestore or SQL schemas, serverless APIs, and automated end-to-end tests before shipping.",
    deliverables: [
      "System architecture and written acceptance criteria",
      "Authenticated client and admin portals with role security",
      "Database schema, serverless APIs, and audit-safe rules",
      "Automated test suite, documentation, and repository handover",
    ],
    fit: "Client portals, booking engines, school/clinic platforms, POS, and CRM tools.",
  },
  {
    slug: "mobile-applications",
    title: "Mobile & Android Applications",
    short: "Mobile Apps",
    icon: "phone",
    description:
      "Native Kotlin/Jetpack Compose Android apps and installable 60fps PWAs.",
    details:
      "Tested on real budget and flagship Android phones so touch response, offline caching, and battery life stay crisp. During discovery we confirm whether an installable PWA or native Kotlin Play Store APK/AAB delivers better ROI.",
    deliverables: [
      "Platform and device-capability architecture review",
      "Thumb-friendly Android bottom-bar UX & smooth 60fps screens",
      "Native Kotlin/Jetpack Compose or standalone PWA implementation",
      "Real-device QA, signing guidance, and Play Store release prep",
    ],
    fit: "Customer mobile apps, field-ops tools, educational apps, and media players.",
  },
  {
    slug: "ai-automation",
    title: "AI & Workflow Automation",
    short: "AI & Automation",
    icon: "sparkles",
    description:
      "Practical AI agents, RAG pipelines, and business automations with human review.",
    details:
      "Connect repetitive operations to Gemini, Claude, or AURION workflows with strict input validation, cost ceilings, privacy rules, and human approval checkpoints before any privileged action executes.",
    deliverables: [
      "Workflow, data-privacy, and token-cost assessment",
      "Schema-validated model integration and prompt engineering",
      "Human-in-the-loop review gates and deterministic fallbacks",
      "Rate limiting, safety testing, and operational runbooks",
    ],
    fit: "Document drafting, lead triage, bilingual Urdu/English support, and back-office automation.",
  },
  {
    slug: "aurion-local-ai",
    title: "Private & Local AI Systems (AURION / GGUF)",
    short: "Local AI",
    icon: "sparkles",
    description:
      "Self-hosted offline GGUF/Ollama models and custom organization AI suites.",
    details:
      "Built on lessons from Muaaz Iqbal’s AURION 3.1 multimodal suite on Hugging Face, we deploy private local or VPC-hosted AI assistants using quantized GGUF weights, Ollama, SQLite/vector memory, and custom domain guardrails so sensitive company data never leaves your infrastructure.",
    deliverables: [
      "Hardware sizing (0.6 GB edge to multi-GPU server GGUF quantization)",
      "Custom Modelfile, system identity, and Urdu/English domain tuning",
      "Local RAG document indexing and persistent SQLite memory",
      "Air-gapped or private-cloud deployment with admin controls",
    ],
    fit: "Organizations needing zero-cloud-leakage AI, offline assistants, and custom GGUF setups.",
  },
  {
    slug: "custom-software",
    title: "Custom Software & Computer Engineering",
    short: "Custom Software",
    icon: "layers",
    description:
      "Tailored desktop, CLI, Python, TypeScript, and systems software for hard problems.",
    details:
      "When off-the-shelf SaaS is too rigid or expensive, we engineer purpose-built Windows/Linux desktop tools, compilers/DSLs, data pipelines, and internal software with clean maintainability.",
    deliverables: [
      "Computer-engineering feasibility and performance profiling",
      "Modular system architecture and clean data structures",
      "Milestone-based implementation in TypeScript, Python, or Kotlin",
      "Automated verification tests and operator documentation",
    ],
    fit: "Inventory/ERP utilities, educational/trading simulators, parsers, and specialized tooling.",
  },
  {
    slug: "e-commerce",
    title: "E-commerce & Digital Storefronts",
    short: "E-commerce",
    icon: "cart",
    description:
      "High-speed online stores with catalogue search, WhatsApp/COD, and SEO.",
    details:
      "Informed by scaling Mizanora to 11,000+ products, we build fast storefronts with category filtering, Merchant/Product structured data, Cash-on-Delivery or regional payment gateways, and streamlined order management.",
    deliverables: [
      "Fast mobile-first catalogue, search, and product detail pages",
      "Cart, COD / regional checkout, or WhatsApp order automation",
      "Product XML sitemaps and Schema.org structured data",
      "Admin inventory and order-fulfillment workflow handover",
    ],
    fit: "Retail brands, halal marketplaces, wholesale catalogues, and D2C launches.",
  },
  {
    slug: "chatbots",
    title: "Website & WhatsApp AI Chatbots",
    short: "Chatbots",
    icon: "message",
    description:
      "24/7 Urdu, Roman-Urdu & English assistants with instant human escalation.",
    details:
      "A great assistant answers pricing, catalogue, and booking questions accurately from approved business knowledge — and hands over cleanly to your WhatsApp or support inbox whenever human judgment is needed.",
    deliverables: [
      "Approved knowledge base and conversation flow design",
      "Web widget or WhatsApp Business webhook integration",
      "Explicit AI disclosure and prompt-injection safeguards",
      "One-click human handover and transcript export",
    ],
    fit: "Customer support, appointment intake, FAQ deflection, and lead qualification.",
  },
  {
    slug: "dashboards",
    title: "Executive Dashboards & Analytics",
    short: "Dashboards",
    icon: "chart",
    description:
      "Real-time operational KPIs, role-based views, and CSV/Excel reporting.",
    details:
      "Turn scattered spreadsheets and APIs into fast, readable dashboards. We focus on actionable metrics, clean filters, instant CSV/JSON exports, and privacy-respecting telemetry.",
    deliverables: [
      "KPI dictionary and data-source validation",
      "Role-secured charts, tables, and live status monitors",
      "Search, date filtering, and one-click CSV/JSON exports",
      "Responsive dark/light themes for desktop and mobile",
    ],
    fit: "Founder command centers, sales/enquiry tracking, and operations monitoring.",
  },
  {
    slug: "api-integrations",
    title: "API & Webhook Integrations",
    short: "API Integrations",
    icon: "workflow",
    description:
      "Connect CRMs, payments, messaging, and cloud tools with safe retries.",
    details:
      "We inspect official API specs, authentication, rate limits, and idempotency before writing glue code — keeping credentials server-side on Vercel or cloud functions with clear failure logs.",
    deliverables: [
      "Third-party API capability and quota audit",
      "Server-side secret-safe webhook and REST connectors",
      "Schema validation, timeouts, and idempotent retry logic",
      "Endpoint documentation and health-check probes",
    ],
    fit: "Connecting Firebase, Vercel, WhatsApp, GitHub, ERPs, and internal databases.",
  },
  {
    slug: "cloud-devops-engineering",
    title: "Cloud, Serverless & DevOps Engineering",
    short: "Cloud & DevOps",
    icon: "workflow",
    description:
      "Hybrid Firebase + Vercel architectures, GitHub Actions CI/CD, and zero-downtime deploys.",
    details:
      "Ship faster and cut monthly server bills using static edge CDNs paired with serverless Fluid Compute functions, automated lint/typecheck/Playwright pipelines, and strict Content-Security-Policy headers.",
    deliverables: [
      "Cloud architecture design (Firebase Hosting + Vercel Serverless)",
      "GitHub Actions CI/CD with automated build & E2E gates",
      "CSP, HSTS, App Check, and secret-hygiene hardening",
      "Cost optimization and multi-host backup resilience",
    ],
    fit: "Teams modernizing legacy hosting, cutting cloud bills, or automating deployments.",
  },
  {
    slug: "streaming-media-systems",
    title: "Live Streaming, HLS & Media Platforms",
    short: "Streaming & Media",
    icon: "globe",
    description:
      "HLS web players, FFmpeg broadcast automation, and installable media PWAs.",
    details:
      "Drawing on public engineering behind BarakatWave TV (800+ channels), SIRAVEX, and StreamForge, we build lightweight `hls.js` players, EPG/catalogue interfaces, and automated FFmpeg transcoding pipelines for licensed media.",
    deliverables: [
      "Adaptive HLS/DASH web and Android PWA media player",
      "Channel/VOD catalogue search, categories, and favorites",
      "Automated FFmpeg health checks and stream pipeline scripts",
      "Low-bandwidth playback tuning for mobile networks",
    ],
    fit: "Broadcasters, educational video portals, Islamic/community channels, and licensed OTT catalogues.",
  },
  {
    slug: "saas-mvp",
    title: "SaaS MVP Development",
    short: "SaaS MVPs",
    icon: "rocket",
    description:
      "Launch a clean, revenue-ready software product in focused weeks, not quarters.",
    details:
      "We distil your product idea into the single highest-value workflow, build authentication, core data models, onboarding, and admin visibility, and ship a tested v1 ready for real customer feedback.",
    deliverables: [
      "Lean MVP scope matrix and milestone roadmap",
      "User authentication, workspace data model, and core UI",
      "Admin overview, usage limits, and feedback capture",
      "Production launch, SEO setup, and v2 architecture notes",
    ],
    fit: "Founders and startups validating a new B2B or B2C software product.",
  },
  {
    slug: "ui-ux-redesign",
    title: "UI/UX Redesign & Accessibility",
    short: "UI/UX Redesign",
    icon: "palette",
    description:
      "Modernize dated interfaces with multi-theme polish and WCAG 2.2 AA contrast.",
    details:
      "Upgrade usability, mobile responsiveness, typography, and color contrast without throwing away working backend logic. Every redesign is verified with automated Axe accessibility checks.",
    deliverables: [
      "UX friction, mobile viewport, and contrast audit",
      "Multi-theme design tokens (Dark, AMOLED, Daylight, Aurora)",
      "Reusable accessible React/Next.js component library",
      "Zero-overflow verification from 360px phones to 4K monitors",
    ],
    fit: "Existing websites, portals, and apps needing an executive modern upgrade.",
  },
  {
    slug: "bug-fixing",
    title: "Code Audit, Speed & Bug Fixing",
    short: "Bug Fixing",
    icon: "wrench",
    description:
      "Fast root-cause diagnostics, security patches, GSC fixes, and regression tests.",
    details:
      "Stuck on a broken deployment, Firestore permission error, Google Search Console indexing failure, or mobile layout bug? We reproduce the issue, fix the root cause cleanly, and add a test so it stays fixed.",
    deliverables: [
      "Deterministic bug reproduction and root-cause report",
      "Clean, minimal-blast-radius code or config fix",
      "Regression unit or Playwright E2E test coverage",
      "Post-fix verification summary and prevention checklist",
    ],
    fit: "Next.js, React, Firebase, Vercel, TypeScript, Python, and Android codebases.",
  },
  {
    slug: "technical-consultation",
    title: "Technical Architecture Consultation",
    short: "Consultation",
    icon: "compass",
    description:
      "Direct founder-level engineering advice before you commit budget or code.",
    details:
      "Review stack choices, AI model selection (cloud APIs vs local GGUF), database costs, security posture, or agency quotes with honest trade-offs written down clearly.",
    deliverables: [
      "Focused architecture & feasibility session",
      "Review of existing repository, brief, or vendor quote",
      "Stack, hosting-cost, and risk comparison matrix",
      "Actionable written roadmap in plain English or Urdu",
    ],
    fit: "Founders, SMB owners, and teams planning a build or technical migration.",
  },
];

export const steps = [
  {
    number: "01",
    title: "We listen",
    description:
      "Tell us the problem, the people it affects, and what a better outcome looks like — in English, Urdu, or Roman Urdu.",
  },
  {
    number: "02",
    title: "We plan",
    description:
      "Align on feasibility, clear deliverables, milestones, and our lowest transparent regional quote. Zero hidden fees.",
  },
  {
    number: "03",
    title: "We build",
    description:
      "Design, code, security-harden, and test on real mobile & desktop viewports with you in the loop at every stage.",
  },
  {
    number: "04",
    title: "We deliver",
    description:
      "Verify live deployment together, hand over clean source code & documentation, and support your next chapter.",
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
    a: "Yes. Start with the problem, who it affects, and the outcome you want. Discovery helps turn that into a practical scope. You can also try Studio Chat (/chat/) or the 5-Step Planner (/assistant/) to structure your thoughts in seconds.",
  },
  {
    q: "How much will my project cost — and why are TEKNORYN prices so affordable?",
    a: "Because TEKNORYN TECHNOLOGIES is a lean, founder-led engineering studio under Mizanora in Kasur, Pakistan without bloated agency overhead, we pass the savings directly to clients: Starter websites launch from PKR 13,500 ($135 USD) with the 10% first-project welcome offer, E-commerce stores from PKR 49,500 ($495 USD), AI chatbots from PKR 36,000 ($360 USD), and Code/Bug-Fix sprints from PKR 5,500 ($55 USD). Every final quote is confirmed in writing before work begins.",
  },
  {
    q: "How is TEKNORYN TECHNOLOGIES connected to Mizanora and AURION AI?",
    a: "TEKNORYN TECHNOLOGIES is the official commercial software, Android, and AI engineering studio founded by Muaaz Iqbal under the Mizanora ecosystem (https://mizanoraorg.web.app/). Clients benefit directly from the battle-tested engineering behind Mizanora (11,000+ product marketplace), AURION 3.1 (40-model multimodal AI suite on Hugging Face), Asaan Lang, and SIRAVEX.",
  },
  {
    q: "Do you work with clients outside Pakistan?",
    a: "Yes — we serve founders, businesses, and organizations across Pakistan, the Gulf (UAE, Saudi Arabia, Qatar), the UK, Europe, North America, and worldwide. Our pricing page shows transparent local-currency starting bands, and we agree milestones, currency, and communication schedules up front.",
  },
  {
    q: "Will AI be used on my project, and can you deploy private/offline AI?",
    a: "AI assists drafting, coding velocity, and testing while human engineering review governs architecture, security, and final sign-off. Private client data is never sent to external AI providers without explicit permission — and for strict data-sovereignty needs, we deploy local offline GGUF/AURION assistants that run entirely on your own hardware.",
  },
  {
    q: "Who owns the source code and delivered work?",
    a: "Upon settlement of the agreed project milestones, full ownership of bespoke client code, custom UI assets, and deployment documentation transfers to you as specified in the written Service Agreement — with clean Git handover and zero vendor lock-in.",
  },
  {
    q: "Can I request an NDA before sharing sensitive details?",
    a: "Absolutely. Check the NDA box on the Start Project brief or message us via WhatsApp (+92 306 2015326) / email (mezanora.market@gmail.com) so a mutual confidentiality agreement is signed before any proprietary files or credentials are exchanged.",
  },
];

export const articles = [
  {
    slug: "aurion-multimodal-ai-suite-hugging-face",
    title:
      "Inside AURION 3.1 (“Everything”): Building a 40-Model Multimodal AI Suite on Hugging Face.",
    category: "Flagship AI · Hugging Face",
    read: "8 min read",
    summary:
      "How founder Muaaz Iqbal engineered AURION 3.1 under Mizanora — combining 9 custom-branded GGUF model tiers (0.6 GB to 233 GB), 40 specialized models, 119+ languages including Urdu, and offline Ollama + SQLite memory.",
    sections: [
      [
        "Why one model file is never enough for real organizations",
        "Most open-weights releases hand developers a single text checkpoint and leave vision, speech, document generation, and memory as exercises for the reader. AURION 3.1 (“Everything · Organization Edition”), published at huggingface.co/muaaziqbal/AURION and huggingface.co/mizanora/AURION under Apache-2.0, unifies 40 task-routed models behind one cohesive local-first agent architecture.",
      ],
      [
        "Quantization engineering from 0.6 GB phones to 233 GB servers",
        "Hardware diversity in Pakistan and emerging markets demands right-sized weights. AURION ships nine GGUF tiers — starting at a 0.6 GB compact footprint for everyday laptops and mobile setups, scaling through 4.7 GB Q4_K_M and 8.4 GB Q8_0 customizations (derived cleanly from Apache-2.0 Qwen3-8B with internal GGUF metadata branding), up to 14B–671B (233 GB) server configurations.",
      ],
      [
        "Multimodal breadth: code, vision, Urdu speech, video & Office docs",
        "Beyond reasoning and software engineering, the AURION suite coordinates image generation, image-to-image editing, text-to-video, music synthesis, medical/surgical reference routing, native Urdu & multilingual TTS/STT across 119+ languages, and direct `.docx` Word and `.xlsx` Excel report creation.",
      ],
      [
        "Private offline execution & persistent SQLite memory",
        "Running `ollama create aurion -f Modelfile` spins up AURION locally with zero cloud API leakage. Conversation context, worker tasks, and organization license verifications persist in `~/.aurion/aurion.db`, giving teams full sovereignty over sensitive records — an architecture TEKNORYN TECHNOLOGIES now brings to custom client deployments.",
      ],
    ],
  },
  {
    slug: "emerging-software-technologies-2027",
    title:
      "Top Emerging Software & AI Technologies Shaping 2026–2027: Edge AI, WebGPU, Fluid Compute & Agentic Code.",
    category: "New Technologies",
    read: "7 min read",
    summary:
      "A practical engineering radar of the technologies actually worth adopting in 2026–2027 — from on-device WebGPU & quantized GGUF models to hybrid CDN + serverless Fluid Compute.",
    sections: [
      [
        "1. Hybrid Static Edge + Fluid Serverless Compute",
        "Pairing immutable static exports on global CDNs (`teknoryn.web.app` on Firebase Hosting) with elastic Node.js Fluid Compute APIs (`teknoryn-api.vercel.app`) delivers sub-30ms document loads, zero cold-start HTML blocking, and near-zero idle infrastructure bills.",
      ],
      [
        "2. Small Language Models (SLMs) & On-Device WebGPU / GGUF",
        "Instead of routing every keystroke to an expensive frontier API, 1B–8B quantized models (Q4_K_M / Q8_0) and browser WebGPU pipelines now handle classification, local face/feature matching, bilingual Urdu/English drafting, and offline search with zero per-token fees.",
      ],
      [
        "3. Bounded Agentic Workflows with Deterministic Guardrails",
        "Autonomous coding and business agents succeed when paired with strict JSON Schema validation, read/write separation, automated Playwright + typecheck gates, and human approval before external mutations.",
      ],
      [
        "4. Installable PWAs Closing the Native Gap",
        "Modern Web App Manifests, service-worker caching, hardware camera APIs, and Android thumb-bar navigation allow single-codebase Next.js platforms to install cleanly on Android home screens alongside native Kotlin builds.",
      ],
    ],
  },
  {
    slug: "computer-engineering-systems-architecture",
    title:
      "Computer Engineering Fundamentals for Web & Mobile Builders: Memory, CPU Budgets & 60fps Systems.",
    category: "Computer Engineering",
    read: "7 min read",
    summary:
      "Why understanding CPU cache locality, RAM budgets, network round-trips, and GPU compositing separates sluggish apps from crisp 60fps software on budget Android hardware.",
    sections: [
      [
        "Respect the 16.67ms frame budget",
        "At 60 frames per second, the browser or Android UI thread has 16.67 milliseconds per frame for input handling, layout, paint, and GPU compositing. Animating `transform` and `opacity` on compositor layers avoids expensive layout thrashing on mid-range Cortex-A55/A78 mobile cores.",
      ],
      [
        "Memory footprint and asset quantization",
        "Uncompressed PNGs and bloated JavaScript bundles starve 4 GB RAM phones and trigger background tab eviction. Converting hero artwork into responsive `<picture>` WebP variants (keeping 20 studio banners under 540 KiB total) and using memory-bounded Firestore listeners keep heap usage predictable.",
      ],
      [
        "Network round-trips, TLS 1.3 & connection reuse",
        "On 3G/4G mobile links in South Asia, latency hurts more than bandwidth. Pre-rendered static HTML, immutable `/_next/static/**` cache headers (`max-age=31536000`), and compact JSON payloads eliminate waterfall delays.",
      ],
      [
        "Data structures & security at the boundary",
        "Every external boundary — URL query, form input, Firestore document, or API body — is untrusted until validated against explicit length, type, and regex invariants. Computer engineering discipline means designing invalid states out of the schema.",
      ],
    ],
  },
  {
    slug: "modern-full-stack-coding-typescript-python-rust",
    title:
      "Modern Full-Stack Coding in 2026: TypeScript, Next.js 16, Python, Kotlin & Domain Languages.",
    category: "Coding & Languages",
    read: "6 min read",
    summary:
      "How we choose the right programming language for each layer — strict TypeScript & React 19 for web, Kotlin for Android, Python for AI/data tooling, and lessons from building Asaan Lang.",
    sections: [
      [
        "TypeScript + React 19 + Next.js 16 for zero-drift web systems",
        "End-to-end strict TypeScript catches contract mismatches at compile time rather than in front of paying customers. Paired with React 19 external-store hooks and Next.js static export, UI state stays deterministic across four color themes.",
      ],
      [
        "Kotlin & Jetpack Compose for native Android craft",
        "When hardware sensors, background workers, or Play Store billing are central to the product, Kotlin coroutines and declarative Jetpack Compose UIs deliver native responsiveness with concise, null-safe code.",
      ],
      [
        "Python & Node.js for AI orchestration and media pipelines",
        "Python dominates model quantization, Hugging Face/GGUF tooling, and data automation, while lightweight ESM Node.js powers fast serverless webhooks, SEO generators, and FFmpeg stream controllers.",
      ],
      [
        "Language design lessons from Asaan Lang",
        "Designing Asaan Lang — an Urdu/Roman-Urdu programming language interpreter — reinforced a core software truth: syntax should lower cognitive load for humans while compiling down to rock-solid, predictable execution.",
      ],
    ],
  },
  {
    slug: "google-search-console-xml-image-sitemap-engineering",
    title:
      "Solving Google Search Console Sitemap & Image Indexing for Static Next.js & Firebase Hosting.",
    category: "SEO & Search Engineering",
    read: "6 min read",
    summary:
      "Why Google Search Console reports “Couldn't fetch” on misconfigured static deploys — and the exact `robots.txt`, XML namespace, trailing-slash, and Image Sitemap architecture that fixes it.",
    sections: [
      [
        "Root causes behind Search Console “Couldn't fetch”",
        "In Google Search Console, an immediate “Couldn't fetch” status most often stems from a cached `Disallow: /` in `robots.txt` from a staging build, non-standard `Host:` directives, trailing-slash redirect loops on `.xml` endpoints, or deprecated XML tags inside image extensions.",
      ],
      [
        "Clean `firebase.json` headers & non-redirected XML files",
        "Serving static files with `cleanUrls: false` and `trailingSlash: false` when Next.js already exports `/route/index.html` guarantees that `/sitemap-index.xml`, `/sitemap.xml`, and `/sitemaps/founder.xml` return direct HTTP 200 responses with `Content-Type: application/xml; charset=utf-8`.",
      ],
      [
        "Indexing founder portraits & product visuals in Google Images",
        "Combining dedicated `<image:image>` entries (`<image:loc>`, `<image:title>`, `<image:caption>`) in `sitemaps/founder.xml` with Schema.org `ProfilePage`, `Person`, and `ImageObject` JSON-LD gives Googlebot-Image explicit entity-to-photo signals.",
      ],
      [
        "Refreshing GSC’s 24-hour `robots.txt` cache",
        "After updating `robots.txt`, requesting a `robots.txt` recrawl in Search Console Settings and submitting `/sitemap-index.xml` clears stale crawl blocks so discovery proceeds cleanly.",
      ],
    ],
  },
  {
    slug: "cybersecurity-csp-zero-trust-web-apps",
    title:
      "Zero-Trust Web Security: Host-Pinned CSP, HSTS, App Check & Verified Firestore Rules.",
    category: "Cybersecurity",
    read: "6 min read",
    summary:
      "How TEKNORYN TECHNOLOGIES hardens client portals, admin control centers, and serverless APIs against XSS, privilege escalation, credential leaks, and abuse.",
    sections: [
      [
        "Host-pinned Content-Security-Policy without wildcards",
        "Wildcard `https://*` directives let injected scripts exfiltrate tokens anywhere. Pinning `connect-src` and `frame-src` to exact Firebase, reCAPTCHA, and `https://teknoryn-api.vercel.app` origins — alongside `frame-ancestors 'none'`, `X-Frame-Options: DENY`, and 2-year HSTS — blocks clickjacking and unauthorized data egress.",
      ],
      [
        "Never trust `localStorage` for authorization",
        "Client-side storage is user-editable. Our admin portal ignores local role flags completely and enforces verified email status plus server-minted Firebase custom boolean claims (`request.auth.token.admin == true`) inside Cloud Firestore security rules.",
      ],
      [
        "Automated secret-hygiene & emulator rule verification",
        "CI tests reject tracked `.env` secrets, refuse credential patterns (`AIza...`, `hf_...`, PEM keys) in prompts and config variables, and execute real Firestore emulator rule suites on every pull request.",
      ],
      [
        "Responsible disclosure via RFC 9116 `security.txt`",
        "Publishing `/.well-known/security.txt` and `/policies/security/` gives security researchers and enterprise reviewers a transparent channel and clear cryptographic posture.",
      ],
    ],
  },
  {
    slug: "mizanora-ecosystem-teknoryn-story",
    title:
      "The Mizanora Ecosystem: How TEKNORYN TECHNOLOGIES Connects Halal Commerce, AURION AI & Software Craft.",
    category: "Mizanora Ecosystem",
    read: "5 min read",
    summary:
      "How Mizanora (mizanoraorg.web.app) serves as the parent ecosystem uniting TEKNORYN TECHNOLOGIES, AURION 3.1 on Hugging Face, Asaan Lang, and 90+ public engineering builds.",
    sections: [
      [
        "One founder-led ecosystem, clear specialized missions",
        "Founded by Muaaz Iqbal in Kasur, Punjab, Mizanora (`https://mizanoraorg.web.app/`) grew from a halal digital marketplace with 11,000+ products and the Noor AI assistant into a multi-product technology umbrella spanning open-source developer tools, media streaming, and multimodal AI.",
      ],
      [
        "Where TEKNORYN TECHNOLOGIES fits",
        "While Mizanora powers consumer platforms and open-weights AI research like AURION 3.1 (`huggingface.co/mizanora/AURION`), TEKNORYN TECHNOLOGIES (`https://teknoryn.web.app/`) is the dedicated client engineering studio — bringing that exact production speed, SEO rigor, and mobile-first quality to businesses worldwide.",
      ],
      [
        "Principles shared across every Mizanora project",
        "Halal earning, honest technical claims, real features over mocked demos, resilience through multi-host Git/cloud backups, and testing on everyday Android hardware guide every line of code we ship.",
      ],
    ],
  },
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
    title:
      "Website & app pricing in Pakistan — 2026 ultra-low transparent guide.",
    category: "Pricing",
    read: "6 min read",
    summary:
      "What websites, stores, Android apps, and AI chatbots cost in Pakistan in 2026 — and how TEKNORYN delivers agency-grade engineering starting from PKR 13,500.",
    sections: [
      [
        "What the Pakistani market typically charges",
        "Across 2026 Pakistani market surveys, basic sites often range from PKR 20,000–60,000 from independent developers and PKR 60,000–350,000 at traditional agencies, while e-commerce stores commonly sit at PKR 80,000–150,000+ and custom web or Android apps climb past PKR 200,000.",
      ],
      [
        "TEKNORYN’s lowest-in-class direct engineering rates",
        "Because you work directly with founder-led engineering without middleman agency layers, our Starter Website begins at PKR 15,000 — just PKR 13,500 with the 10% first-project discount — including responsive multi-theme UI, WhatsApp integration, and technical SEO. Business websites (5–12 pages) start at PKR 31,500, E-commerce stores at PKR 49,500, AI chatbots at PKR 36,000, Android/PWA apps at PKR 72,000, Web App MVPs at PKR 99,000, and Bug-Fix sprints from PKR 5,500.",
      ],
      [
        "Low price, zero shortcuts on engineering quality",
        "Affordable pricing at TEKNORYN never means broken templates: every build ships with clean TypeScript/Next.js or Kotlin architecture, WCAG 2.2 AA contrast verification, Search Console XML sitemaps, strict security headers, and full source-code ownership.",
      ],
      [
        "Transparent renewal & third-party costs",
        "Domain renewals (typically PKR 3,500–5,500/year for `.com`) and optional care plans (starting around PKR 2,500/month) are always disclosed in writing up front — never hidden as surprise post-launch fees.",
      ],
    ],
  },
  {
    slug: "international-pricing-guide-2026",
    title:
      "Global software & website pricing in 2026 — maximum value from Pakistan.",
    category: "Pricing",
    read: "7 min read",
    summary:
      "US, UK, Gulf, and European software price bands in 2026 — and how TEKNORYN delivers $135 starter sites, $495 stores, and $990 SaaS MVPs with zero quality compromise.",
    sections: [
      [
        "Global agency bands vs direct founder-led engineering",
        "While North American and European agencies routinely quote $2,500–$15,000 for marketing sites and $15,000–$60,000 for MVPs, TEKNORYN’s lean Pakistan engineering base lets international clients launch Starter websites from $135 USD (with the 10% new-client discount), Business sites from $315, E-commerce stores from $495, Android apps from $720, and focused SaaS MVPs from $990.",
      ],
      [
        "Privacy-first regional currency detection",
        "Our pricing calculator uses only your browser’s local timezone and language tag — never invasive IP geolocation tracking — to display localized starting figures across 35+ currencies including PKR, USD, GBP, EUR, AED, SAR, CAD, and AUD.",
      ],
      [
        "Written milestones & clean Git handover",
        "Every cross-border engagement runs on written milestone deliverables, async GitHub/WhatsApp/email updates in UTC+5 overlap windows, NDA-ready onboarding, and full repository handover upon completion.",
      ],
    ],
  },
  {
    slug: "what-we-build-technology-catalogue",
    title: "What we build: the complete 16-service technology catalogue.",
    category: "Services",
    read: "6 min read",
    summary:
      "Websites, e-commerce stores, Next.js web apps, Kotlin Android apps, AURION/GGUF private AI, WhatsApp bots, dashboards, cloud DevOps, and live HLS streaming.",
    sections: [
      [
        "Websites, stores & digital brand presence",
        "High-speed Next.js and custom websites, multi-language landing pages, 11,000+-scale e-commerce catalogues, and technical Search Console + Google Images optimization.",
      ],
      [
        "Web applications, portals & dashboards",
        "Authenticated client and admin portals, SaaS MVPs, booking and clinic/school systems, POS/inventory dashboards, and server-validated REST/webhook integrations.",
      ],
      [
        "Android, PWA & custom desktop software",
        "Native Kotlin + Jetpack Compose Android builds, installable offline-capable PWAs, Windows/Linux desktop tools, and domain-specific Python/TypeScript automation.",
      ],
      [
        "Cloud AI, WhatsApp bots & private AURION local models",
        "Gemini, Claude, and AURION-powered assistants, bilingual Urdu/English WhatsApp bots, and air-gapped local GGUF/Ollama deployments with persistent SQLite memory.",
      ],
      [
        "Live HLS streaming & automated broadcast systems",
        "Adaptive `hls.js` web/mobile TV players, IMDb/EPG catalogue UIs, and self-healing 24/7 FFmpeg broadcast pipelines.",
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
      "How TEKNORYN TECHNOLOGIES approaches modern AI software engineering — combining AURION 3.1, Gemini, Claude, structured workflows, and human review.",
    sections: [
      [
        "Why practical AI beats noisy demos",
        "Modern AI technologies summarize documents, classify enquiries, accelerate coding, draft Urdu and English responses, and guide visitors through complex choices. Real production software pairs inference with strict input validation, spending caps, privacy rules, and human accountability.",
      ],
      [
        "Architecture for safe AI applications",
        "At TEKNORYN TECHNOLOGIES, AI integrations separate model inference from privileged mutations. Browser assistants run behind App Check and explicit consent, Vercel endpoints enforce schema bounds, and private deployments can run 100% locally via AURION GGUF.",
      ],
      [
        "Choosing the right model family",
        "AURION 3.1 excels at private multimodal & Urdu-first organization tasks; Claude Opus leads deep architectural reasoning; Claude Sonnet balances speed and code quality; and Gemini via Firebase AI Logic powers App-Check-protected web flows.",
      ],
      [
        "Human-in-the-loop by default",
        "Final quotes, scope commitments, database writes, and production releases always stay under human engineering sign-off.",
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
        "Millions of users in Pakistan and global mobile-first markets browse on mid-range Android phones over variable networks. Smooth scrolling, lightweight WebP visuals, bottom-bar thumb navigation, and instant static delivery matter far more than bloated bundles.",
      ],
      [
        "When an installable PWA is the smartest first release",
        "A well-engineered Next.js Progressive Web App installs directly to the Android home screen, launches full-screen, caches core assets, and updates instantly without app-store delays — cutting initial launch cost dramatically.",
      ],
      [
        "When native Android with Kotlin & Jetpack Compose wins",
        "When deep OS sensors, background services, or Google Play billing are essential, native Kotlin and Jetpack Compose deliver first-class Android performance.",
      ],
    ],
  },
  {
    slug: "muaaz-iqbal-founder-engineering-vision",
    title:
      "Engineering with accountability: Muaaz Iqbal on Mizanora, AURION & TEKNORYN TECHNOLOGIES.",
    category: "Founder & studio",
    read: "5 min read",
    summary:
      "How founder Muaaz Iqbal brings lessons from Mizanora, AURION 3.1 on Hugging Face, Asaan Lang, and 90+ public repositories into TEKNORYN TECHNOLOGIES.",
    sections: [
      [
        "From Kasur to open-weights AI & global web platforms",
        "Founded by Muaaz Iqbal in Kasur, Punjab, Pakistan under the Mizanora umbrella (`mizanoraorg.web.app`), TEKNORYN TECHNOLOGIES grew out of shipping real public systems end to end — from the 11,000+ product Mizanora marketplace and AURION 3.1 multimodal AI suite to Asaan Lang, BarakatWave TV, and SIRAVEX.",
      ],
      [
        "Modern coding velocity, uncompromising verification",
        "Every TEKNORYN release combines TypeScript, Next.js 16, Firebase security rules, Vercel serverless APIs, and automated Playwright + WCAG 2.2 AA accessibility suites so clients receive rock-solid engineering at the market’s most accessible prices.",
      ],
      [
        "Direct founder accountability & durable ownership",
        "Every client engagement features written scope clarity, clean Git repository handover, documented environment configuration, and direct accountability from first conversation to launch.",
      ],
    ],
  },
];

export const policies = [
  {
    slug: "privacy",
    title: "Privacy & Data Protection Policy",
    effectiveDate: "December 4, 2026",
    summary:
      "How TEKNORYN TECHNOLOGIES (a Mizanora venture) collects, minimizes, protects, retains, and deletes personal and project information.",
    sections: [
      [
        "1. Data Controller & Direct Contact",
        "TEKNORYN TECHNOLOGIES, operating under the Mizanora ecosystem in Kasur, Punjab, Pakistan (led by Founder Muaaz Iqbal), acts as the data controller for information submitted through https://teknoryn.web.app. Privacy enquiries, data exports, corrections, and deletion requests are handled directly via mezanora.market@gmail.com or WhatsApp +92 306 2015326.",
      ],
      [
        "2. Data Minimization & What We Collect",
        "Public browsing requires zero sign-in and uses zero advertising cookies or IP geolocation trackers. Regional pricing uses only your browser’s local timezone and language preference on your device. Anonymous route analytics record only the visited page path, coarse device class (mobile/tablet/desktop), and a random rate-limit token — never IP addresses, names, or personal identifiers. When you create an account and explicitly submit a project brief, we process your Firebase Authentication UID, verified email, display name, submitted project brief fields, timestamps, and portal messages.",
      ],
      [
        "3. Sub-Processors & Infrastructure Security",
        "Authenticated sessions and private enquiry records are hosted on Google Firebase (Authentication, Cloud Firestore, App Check, and Firebase Hosting CDN) under strict custom-claim security rules so only the verified brief owner and verified studio administrator can read an enquiry. Stateless public API endpoints (`/api/health`, `/api/seo-status`, `/api/quote-preview`, `/api/chat`, `/api/analytics`) execute on Vercel Inc. serverless infrastructure over TLS 1.3 without storing personal profiles.",
      ],
      [
        "4. Optional AI Features & Strict Consent",
        "Local planning tools (`/assistant/`, local draft save/download, and on-device `/face-search/`) run in your browser without uploading personal files. Studio Chat (`/chat/`) processes only the typed prompt without account linkage and blocks credential strings. Live Firebase AI Help (`/ai-help/`), when enabled by the administrator, requires explicit checkbox consent and sends only your typed prompt plus up to six recent turns — never private portal records.",
      ],
      [
        "5. Retention, Export & Verified Deletion SLA",
        "Browser-local drafts (`localStorage`) remain strictly on your device until you click Clear Draft. Submitted Firestore project briefs and messages are retained for active project collaboration and legal accounting records, and are permanently deleted or exported within 14 calendar days of a verified owner request to mezanora.market@gmail.com.",
      ],
    ],
  },
  {
    slug: "security",
    title: "Information Security & Cryptography Policy",
    effectiveDate: "December 4, 2026",
    summary:
      "Technical security controls, Content-Security-Policy, HSTS, zero-trust authorization, secret hygiene, and vulnerability disclosure.",
    sections: [
      [
        "1. Transport & Browser Hardening",
        "All traffic to `teknoryn.web.app` and `teknoryn-api.vercel.app` is encrypted via HTTPS/TLS 1.3 with HTTP Strict-Transport-Security (`max-age=63072000; includeSubDomains; preload`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and a host-pinned Content-Security-Policy with zero wildcard origins.",
      ],
      [
        "2. Zero-Trust Authentication & Firestore Rules",
        "Privileged routes (`/portal/`, `/admin/`) carry `noindex, nofollow, noarchive` directives and enforce verified Firebase Authentication tokens. Administrator capabilities require a server-minted custom boolean claim (`admin === true`) verified inside Cloud Firestore rules — client-side storage is never trusted for elevation.",
      ],
      [
        "3. Secret Hygiene & Supply-Chain Verification",
        "Service-account credentials remain step-scoped inside GitHub Actions secrets and are never embedded in client bundles. Automated CI pipelines enforce TypeScript typechecking, ESLint, secret-leak assertions, Firestore emulator security-rule tests, and Playwright E2E checks before every production deploy.",
      ],
      [
        "4. Responsible Vulnerability Disclosure (`security.txt`)",
        "Security researchers may report suspected vulnerabilities in good faith to mezanora.market@gmail.com (published at `/.well-known/security.txt`). We acknowledge valid reports within 72 hours and remediate confirmed issues promptly.",
      ],
    ],
  },
  {
    slug: "terms",
    title: "Terms of Service",
    effectiveDate: "December 4, 2026",
    summary:
      "Clear commercial terms governing use of the TEKNORYN TECHNOLOGIES website, tools, and commissioned engineering engagements.",
    sections: [
      [
        "1. Agreement to Terms & Studio Identity",
        "By accessing `https://teknoryn.web.app` or commissioning services from TEKNORYN TECHNOLOGIES (a Mizanora venture founded by Muaaz Iqbal in Kasur, Punjab, Pakistan), you agree to these Terms of Service alongside any project-specific written Service Agreement.",
      ],
      [
        "2. Written Scope & Proposal Governance",
        "Published website prices are transparent regional launch starting bands (including the 10% first-project discount for new clients). Binding commercial work begins only when both parties approve a written scope specifying deliverables, exclusions, currency, milestone schedule, and acceptance criteria.",
      ],
      [
        "3. Lawful & Ethical Engineering",
        "In accordance with Mizanora’s ethical principles, TEKNORYN TECHNOLOGIES builds lawful, honest software only and declines gambling, deceptive/fraudulent schemes, malware, unauthorized scraping, or rights-infringing content.",
      ],
      [
        "4. Governing Law & Good-Faith Resolution",
        "Unless otherwise specified in a signed cross-border Service Agreement, engagements are governed by the applicable laws of Pakistan, with good-faith written escalation between principals before formal proceedings.",
      ],
    ],
  },
  {
    slug: "cookies",
    title: "Cookie & Browser Storage Policy",
    effectiveDate: "December 4, 2026",
    summary:
      "Complete inventory of browser `localStorage`, session tokens, and zero-ad-tracker architecture.",
    sections: [
      [
        "1. Zero Advertising or Cross-Site Tracking Cookies",
        "TEKNORYN TECHNOLOGIES does not load Google Analytics, Meta Pixel, third-party ad networks, or behavioral profiling cookies on any public or private route.",
      ],
      [
        "2. Transparent Functional Storage Inventory",
        "We use strictly functional browser storage only when triggered by your actions: `teknoryn-theme` stores your selected color theme (`navy`, `amoled`, `light`, `aurora`); `teknoryn:motion` remembers if you pause decorative animations; `teknoryn:brief:v1` holds an optional local project draft only when you click Save Local Draft; and Firebase Authentication / App Check use essential session storage strictly on `/portal/`, `/admin/`, and `/start-project/`.",
      ],
      [
        "3. Memory-Only Realtime Listeners & User Control",
        "Firestore enquiry and message listeners use memory-only client caching rather than persistent IndexedDB dumps on shared computers. You can clear saved drafts with one click in the form or clear site data in your browser settings at any time.",
      ],
    ],
  },
  {
    slug: "refunds",
    title: "Milestone Billing, Cancellation & Refund Policy",
    effectiveDate: "December 4, 2026",
    summary:
      "Fair milestone-based billing, cancellation rights, and refund protections for Pakistan and international clients.",
    sections: [
      [
        "1. Milestone-Based Protection",
        "No payment is captured automatically on this website. Projects are structured into clear milestones (e.g., Discovery & UI Prototype -> Core Build -> QA & Handover) so you review tangible progress before advancing.",
      ],
      [
        "2. Pre-Work & Unstarted Milestone Refunds",
        "If you cancel before implementation begins on a paid deposit, unspent deposit funds (less any mutually pre-approved third-party domain or licence purchases transferred to you) are refundable within 7–10 business days.",
      ],
      [
        "3. Active Milestone Review & Fair Settlement",
        "Every deliverable includes an agreed review window to fix any deviation from the written scope at zero extra charge. If a project is paused or cancelled mid-stream, completed and accepted milestones are handed over to you and unstarted future milestones are cancelled without penalty.",
      ],
    ],
  },
  {
    slug: "service-agreement",
    title: "Master Service Agreement Framework",
    effectiveDate: "December 4, 2026",
    summary:
      "Standard structure for deliverables, revision rounds, timelines, acceptance testing, and production handover.",
    sections: [
      [
        "1. Statement of Work (SOW)",
        "Each commissioned engagement receives a concise written Statement of Work naming both parties, exact functional deliverables, supported platforms/browsers, explicit exclusions, milestone dates, and agreed currency (PKR, USD, GBP, EUR, AED, or SAR).",
      ],
      [
        "2. Revisions, Change Requests & Dependencies",
        "Each milestone includes two structured revision rounds within the agreed scope. New features discovered mid-build are quoted transparently as an optional Change Order or queued for Phase 2 so your initial launch stays on budget.",
      ],
      [
        "3. Acceptance, Warranty & Handover",
        "Upon launch handover, we provide Git repository access, deployment runbooks, environment variable documentation, and a 14-day post-handover bug-fix warranty covering any defect against the agreed specification.",
      ],
    ],
  },
  {
    slug: "confidentiality",
    title: "Mutual NDA & Confidentiality Policy",
    effectiveDate: "December 4, 2026",
    summary:
      "Default confidentiality for every client enquiry plus formal Mutual NDA execution before sharing proprietary code or data.",
    sections: [
      [
        "1. Confidential by Default",
        "TEKNORYN TECHNOLOGIES treats every submitted project brief, architecture discussion, pricing quote, and client repository as strictly confidential. We never publish client names, screenshots, or code in our public gallery without separate written permission.",
      ],
      [
        "2. Requesting a Signed Mutual NDA",
        "Select the NDA checkbox in the Start Project brief or message us directly before sending proprietary source code, financial data, or trade secrets. We execute a concise Mutual Non-Disclosure Agreement defining confidential scope, least-privilege access, and post-project credential rotation/deletion.",
      ],
    ],
  },
  {
    slug: "ownership",
    title: "Intellectual Property & Code Handover Policy",
    effectiveDate: "December 4, 2026",
    summary:
      "100% client ownership of bespoke project code upon milestone settlement, with transparent open-source licensing.",
    sections: [
      [
        "1. Full Client Ownership of Bespoke Deliverables",
        "Upon full payment of the agreed milestone or project fee, all right, title, and interest in bespoke application source code, custom UI designs, and project-specific documentation created for your commission assign to you.",
      ],
      [
        "2. Open-Source & Pre-Existing Libraries",
        "Projects built atop open-source frameworks (such as Next.js, React, Tailwind, Kotlin libraries, or Apache-2.0 AURION components) retain their permissive open-source licences (MIT / Apache-2.0) with zero recurring royalty fees to TEKNORYN TECHNOLOGIES.",
      ],
    ],
  },
  {
    slug: "ai-disclosure",
    title: "AI Governance, AURION & Third-Party Model Policy",
    effectiveDate: "December 4, 2026",
    summary:
      "Transparent rules governing human accountability, cloud models (Gemini/Claude), and offline AURION GGUF deployments.",
    sections: [
      [
        "1. Human Engineer Accountability",
        "AI accelerates boilerplate coding, research, and bilingual drafting, while Founder & Lead Engineer Muaaz Iqbal reviews architecture, security rules, accessibility, and commercial commitments. AI output is never treated as an unreviewed contract or binding price.",
      ],
      [
        "2. Client Data Boundaries & Local AURION Option",
        "Confidential client repositories and customer databases are never uploaded to public model training pipelines. Public `/ai-help/` stays owner-gated and consent-locked with a strict six-turn context window and credential filter. Organizations requiring 100% air-gapped sovereignty can commission local AURION 3.1 GGUF/Ollama deployments.",
      ],
    ],
  },
  {
    slug: "acceptable-use",
    title: "Acceptable Use Policy",
    effectiveDate: "December 4, 2026",
    summary:
      "Rules keeping TEKNORYN portals, APIs, and chat endpoints safe, lawful, and abuse-free.",
    sections: [
      [
        "1. Prohibited Conduct",
        "Users may not use TEKNORYN websites, `/api/*` endpoints, or client portals to transmit malware, conduct automated denial-of-service or credential-stuffing attacks, submit stolen credentials/API keys, or commission unlawful, deceptive, or harmful systems.",
      ],
      [
        "2. Safe Submission Hygiene",
        "Do not paste live private keys, bank card numbers, or unredacted government IDs into general intake forms or chat prompts. Automated validators block obvious secret formats to protect your security.",
      ],
    ],
  },
];

/**
 * Studio AI model catalog — led by Founder Muaaz Iqbal's flagship AURION 3.1
 * open-weights multimodal suite under Mizanora alongside enterprise cloud families.
 */
export const aiModels = [
  {
    slug: "aurion",
    family: "AURION 3.1 · Everything (Mizanora)",
    badge: "Founder's Flagship AI",
    blurb:
      "Muaaz Iqbal’s Apache-2.0 multimodal AI suite on Hugging Face — 40 orchestrated models, 9 GGUF tiers (0.6 GB to 233 GB), 119+ languages (Urdu & English), and 100% offline Ollama + SQLite memory.",
    bestFor: [
      "Private offline & org AI",
      "Urdu / Roman-Urdu & 119+ langs",
      "Multimodal code, vision & docs",
    ],
    speed: "fast",
    externalUrl: "https://huggingface.co/muaaziqbal/AURION",
  },
  {
    slug: "opus",
    family: "Claude Opus",
    badge: "Deep reasoning",
    blurb:
      "Frontier reasoning family for complex system architecture, multi-file code audits, and long technical specifications when depth matters most.",
    bestFor: [
      "System architecture",
      "Security & code audits",
      "Complex product specs",
    ],
    speed: "measured",
  },
  {
    slug: "sonnet",
    family: "Claude Sonnet",
    badge: "Fast & balanced",
    blurb:
      "High-velocity engineering and conversational model family combining strong code synthesis with low latency for interactive workflows.",
    bestFor: ["Interactive assistants", "Full-stack coding", "Rapid iteration"],
    speed: "fast",
  },
  {
    slug: "gemini",
    family: "Gemini · Firebase AI Logic",
    badge: "Cloud integrated",
    blurb:
      "Google’s integrated Firebase AI Logic runtime protected by App Check, safety filters, and bounded six-turn context for web & Android apps.",
    bestFor: [
      "App Check web assistants",
      "Bilingual intake helpers",
      "Firebase-native apps",
    ],
    speed: "fast",
  },
] as const;

/** Latest project showcase — the interactive Studio Chat & Engineering Assistant. */
export const chatProject = {
  slug: "studio-chat",
  name: "Studio Chat · AI & Quote Studio",
  category: "AI & Automation",
  type: "Latest project",
  description:
    "Interactive engineering, lowest-pricing quote, coding, and AURION 3.1 assistant powered by our hybrid Vercel API + instant local engine.",
  color: "violet",
  tags: ["Hybrid API + Local", "AURION 3.1 Knowledge", "Instant Quotes"],
  scope:
    "Ask about website/app pricing in PKR or USD, compare architectures, inspect AURION 3.1 specs, or export a ready-to-submit project brief.",
  features: [
    "4 specialist modes: Scope, Lowest Pricing, Architecture & AURION AI",
    "Hybrid Vercel `/api/chat` + zero-latency offline fallback",
    "One-click transcript export & Start-Project handoff",
  ],
};

/** Genuine written studio offers & guarantees. */
export const deals = [
  {
    slug: "launch-discount",
    badge: "Lowest market rate",
    title: "Starter websites from PKR 13,500 ($135)",
    description:
      "Includes our genuine 10% first-project discount — responsive multi-theme UI, WhatsApp CTA, and Search Console SEO built in.",
    highlight: true,
  },
  {
    slug: "free-seo",
    badge: "Included free",
    title: "GSC Sitemaps + WCAG 2.2 AA Audit",
    description:
      "Every website and web app includes clean XML/Image sitemaps, Schema.org JSON-LD, and automated accessibility verification.",
    highlight: false,
  },
  {
    slug: "clean-handover",
    badge: "Zero lock-in",
    title: "100% Code Ownership + 14-Day Warranty",
    description:
      "Full Git repository handover, documented config, and a 14-day post-launch bug-fix warranty on every agreed specification.",
    highlight: false,
  },
  {
    slug: "free-consultation",
    badge: "Direct founder access",
    title: "Free architecture & quote review",
    description:
      "Talk directly with Founder Muaaz Iqbal in English, Urdu, or Roman Urdu — zero agency middlemen or sales pressure.",
    highlight: false,
  },
] as const;

/** Non-zero SSR studio metrics shown across hero, chat, and about pages. */
export const studioStats = [
  { label: "Engineering services", value: 16, suffix: "" },
  { label: "Technical guides", value: 15, suffix: "" },
  { label: "AI model families", value: 4, suffix: "" },
  { label: "Global currencies", value: 35, suffix: "+" },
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
