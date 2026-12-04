export type StudioChatMode = "general" | "pricing" | "architecture" | "aurion";

export type StudioChatAction = {
  label: string;
  href: string;
  external?: boolean;
};

export type StudioChatReply = {
  title: string;
  body: string;
  bullets?: string[];
  code?: string;
  actions?: StudioChatAction[];
  modeUsed: StudioChatMode;
};

const SECRET_RE =
  /-----BEGIN [A-Z ]*PRIVATE KEY-----|AIza[0-9A-Za-z_-]{20,}|hf_[0-9A-Za-z]{20,}|sk-[0-9A-Za-z_-]{20,}|\bpassword\s*[:=]/i;

export function looksLikeCredential(input: string): boolean {
  return SECRET_RE.test(input);
}

export function generateStudioReply(
  rawPrompt: string,
  mode: StudioChatMode = "general",
): StudioChatReply {
  const q = rawPrompt.trim();

  if (looksLikeCredential(q)) {
    return {
      title: "Security Guardrail — Credential Blocked",
      body: "For your protection, Studio Chat never accepts private keys, tokens, or passwords. Describe the integration or issue without pasting secret values.",
      bullets: [
        "Keep API keys inside environment secrets (`Vercel` / `GitHub Actions`), never in chat prompts.",
        "If a real token was exposed, rotate it immediately in its provider console.",
      ],
      actions: [
        { label: "Security Policy", href: "/policies/security/" },
        { label: "Start Secure Brief", href: "/start-project/" },
      ],
      modeUsed: mode,
    };
  }

  // 1. AURION 3.1 / Hugging Face / Local Offline AI
  if (
    /(aurion|hugging\s*face|gguf|ollama|local\s*ai|offline\s*ai|qwen|multimodal|40\s*model)/i.test(
      q,
    ) ||
    (mode === "aurion" && !/(price|cost|kitne|rate)/i.test(q))
  ) {
    return {
      title: "AURION 3.1 — Everything · Organization Edition",
      body: "**AURION 3.1** is Founder **Muaaz Iqbal’s** flagship Apache-2.0 multimodal AI suite developed under **Mizanora**, published on Hugging Face (`muaaziqbal/AURION` & `mizanora/AURION`).",
      bullets: [
        "**40 Orchestrated Models**: Text reasoning, full-stack coding, vision, medical/surgical reference, image generation, video, music, and native Urdu/multilingual TTS & STT.",
        "**9 Custom GGUF Tiers**: Starts at **0.6 GB** for phones/laptops, **4.7 GB Q4_K_M** & **8.4 GB Q8_0** desktop builds, up to **233 GB** organization servers.",
        "**119+ Languages**: Native Urdu, Roman Urdu, English, Arabic, Pashto, Persian, and Hindi.",
        "**100% Private & Offline**: Runs locally via Ollama with persistent SQLite memory (`~/.aurion/aurion.db`) plus `.docx` / `.xlsx` generation.",
      ],
      code: `# Run AURION 3.1 locally with Ollama (100% offline)\ngit clone https://huggingface.co/muaaziqbal/AURION\ncd AURION\nollama create aurion -f Modelfile\nollama run aurion`,
      actions: [
        {
          label: "hf.co/muaaziqbal/AURION",
          href: "https://huggingface.co/muaaziqbal/AURION",
          external: true,
        },
        {
          label: "hf.co/mizanora/AURION",
          href: "https://huggingface.co/mizanora/AURION",
          external: true,
        },
        {
          label: "Commission Local AI Setup",
          href: "/services/aurion-local-ai/",
        },
      ],
      modeUsed: "aurion",
    };
  }

  // 2. Mizanora & Founder Muaaz Iqbal
  if (
    /(muaaz|founder|owner|ceo|mizanora|kasur|asaan\s*lang|barakat|siravex|m1\s*trader|who\s+built|kon\s+hai)/i.test(
      q,
    )
  ) {
    return {
      title: "Muaaz Iqbal & The Mizanora Ecosystem",
      body: "**TEKNORYN TECHNOLOGIES** is an official software, Android, and AI engineering venture under **Mizanora** (`mizanoraorg.web.app`), founded and led by **Muaaz Iqbal** in Kasur, Punjab, Pakistan.",
      bullets: [
        "**Founder Track Record**: 90+ public repositories, 13.7 MB handwritten code, 11,000+ Mizanora marketplace products, 800+ live streaming channels, and 38 free tools.",
        "**Flagship Creations**: **Mizanora** (Halal marketplace + Noor AI), **AURION 3.1** (Hugging Face), **Asaan Lang** (Urdu/Roman-Urdu programming language), **BarakatWave TV**, **SIRAVEX**, and **MI Trade Master**.",
        "**Direct Accountability**: Every TEKNORYN project is architected and reviewed directly by Muaaz Iqbal (`mezanora.market@gmail.com` · `+92 306 2015326`).",
      ],
      actions: [
        { label: "Founder Profile & 7 Photos", href: "/founder/" },
        {
          label: "Visit Mizanora.web.app",
          href: "https://mizanoraorg.web.app/",
          external: true,
        },
        {
          label: "GitHub @muaaz-iqbal",
          href: "https://github.com/muaaz-iqbal",
          external: true,
        },
      ],
      modeUsed: mode,
    };
  }

  // 3. Pricing / Cost / Rates (English + Roman Urdu)
  if (
    /(price|pricing|cost|rate|quote|budget|kitne|kitna|kharcha|cheap|low|discount|pkr|usd|package)/i.test(
      q,
    ) ||
    mode === "pricing"
  ) {
    return {
      title:
        "Lowest Transparent Direct-Engineering Rates (10% New-Client Offer Included)",
      body: "Because you work directly with Founder **Muaaz Iqbal** under **Mizanora** without agency middlemen, TEKNORYN keeps starting prices the lowest in their class — with **100% source-code ownership** and **GSC SEO** included:",
      bullets: [
        "**Starter Website / Landing Page**: **PKR 13,500** (`$135 USD`) *(standard PKR 15,000 / $150)*",
        "**Business Website (5–12 Pages)**: **PKR 31,500** (`$315 USD`)",
        "**E-commerce Online Store**: **PKR 49,500** (`$495 USD`)",
        "**AI Chatbot (Website / WhatsApp / AURION)**: **PKR 36,000** (`$360 USD`)",
        "**Android & Installable PWA App**: **PKR 72,000** (`$720 USD`)",
        "**Full-Stack Web App / SaaS MVP**: **PKR 99,000** (`$990 USD`)",
        "**Code Audit / GSC / Bug-Fix Sprint**: **PKR 5,500** (`$55 USD`)",
      ],
      actions: [
        { label: "35+ Country Pricing Calculator", href: "/pricing/" },
        { label: "Lock Written Quote", href: "/start-project/" },
      ],
      modeUsed: "pricing",
    };
  }

  // 4. Android / Mobile / Kotlin / PWA
  if (
    /(android|kotlin|mobile\s*app|play\s*store|apk|aab|pwa|jetpack)/i.test(q)
  ) {
    return {
      title: "Android & Mobile Engineering — Native Kotlin vs Installable PWA",
      body: "We engineer mobile products tested for smooth **60fps** touch performance on real budget and flagship Android phones:",
      bullets: [
        "**Installable Next.js PWA (Fastest & Lowest Cost)**: Installs from browser to Android home screen, works offline-ready, updates instantly without store review delays.",
        "**Native Kotlin + Jetpack Compose**: Ideal when you need background services, deep hardware sensors, or Google Play Store `.aab` distribution.",
        "**Starting Investment**: From **PKR 72,000** (`$720 USD`) with our 10% first-project discount.",
      ],
      actions: [
        {
          label: "Mobile App Service",
          href: "/services/mobile-applications/",
        },
        {
          label: "Read Android & PWA Guide",
          href: "/insights/android-and-nextjs-app-development-guide/",
        },
      ],
      modeUsed: "architecture",
    };
  }

  // 5. E-commerce / Online Store
  if (
    /(ecommerce|e-commerce|store|shop|dukan|cart|checkout|cod|catalogue)/i.test(
      q,
    )
  ) {
    return {
      title: "High-Speed E-Commerce Storefronts (Mizanora-Proven Architecture)",
      body: "Built on lessons from scaling **Mizanora** to **11,000+ products**, our e-commerce builds focus on instant mobile browsing, Search Console product indexing, and friction-free checkout:",
      bullets: [
        "**Catalogue & Search**: Fast category filters, WebP product galleries, and Schema.org `Product` rich snippets.",
        "**Checkout Options**: Cash-on-Delivery (COD), WhatsApp instant order confirmation, or eligible regional payment gateways.",
        "**Starting Rate**: From **PKR 49,500** (`$495 USD`) including admin order management and XML sitemaps.",
      ],
      actions: [
        { label: "E-Commerce Service", href: "/services/e-commerce/" },
        { label: "Start Store Brief", href: "/start-project/" },
      ],
      modeUsed: mode,
    };
  }

  // 6. SEO / Google Search Console / Sitemaps
  if (
    /(seo|sitemap|search\s*console|gsc|google\s*index|robots\.txt|ranking)/i.test(
      q,
    )
  ) {
    return {
      title: "Google Search Console, XML & Image Sitemap Engineering",
      body: "Every TEKNORYN build ships with a **Mizanora-grade Search Console architecture** so pages and images index cleanly without fetch errors:",
      bullets: [
        "**Clean XML Hierarchy**: Non-overlapping `/sitemap-index.xml` -> `pages.xml`, `founder.xml`, `services.xml`, `insights.xml` + standalone `/sitemap.xml`.",
        "**Direct HTTP 200 Delivery**: `cleanUrls: false, trailingSlash: false` on Firebase Hosting with `application/xml; charset=utf-8` headers.",
        "**Rich Entity Graphs**: `Organization`, `WebSite`, `ProfilePage`, `Person`, `SoftwareApplication`, `FAQPage`, and `Article` JSON-LD.",
      ],
      code: `Sitemap: https://teknoryn.web.app/sitemap-index.xml\nSitemap: https://teknoryn.web.app/sitemap.xml`,
      actions: [
        {
          label: "Read GSC Engineering Guide",
          href: "/insights/google-search-console-xml-image-sitemap-engineering/",
        },
        { label: "Book SEO / Fix Sprint", href: "/services/bug-fixing/" },
      ],
      modeUsed: "architecture",
    };
  }

  // 7. Coding / Architecture / Next.js / Firebase / Vercel / Security
  if (
    /(code|coding|nextjs|next\.js|typescript|python|firebase|vercel|api|architecture|security|csp|software|stream|hls|ffmpeg)/i.test(
      q,
    ) ||
    mode === "architecture"
  ) {
    return {
      title: "Hybrid Full-Stack & Computer Engineering Architecture",
      body: "TEKNORYN engineers production systems using strict TypeScript, React 19, Next.js 16 static edge delivery on Firebase Hosting (`teknoryn.web.app`), and Vercel Fluid Compute serverless APIs (`teknoryn-api.vercel.app`):",
      bullets: [
        "**Zero-Trust Security**: Host-pinned Content-Security-Policy (no `https://*` wildcards), 2-year HSTS, `X-Frame-Options: DENY`, and server-verified Firebase boolean claims.",
        "**60fps Systems Discipline**: Responsive WebP art under 540 KiB total, non-zero SSR hydration counters, and WCAG 2.2 AA verified themes.",
        "**Languages & Pipelines**: TypeScript, Python, Kotlin Jetpack Compose, FFmpeg/HLS media automation, and automated Playwright + Firestore emulator CI.",
      ],
      code: `// Hybrid Edge + Serverless Pattern\n// 1. Static HTML/WebP served globally from teknoryn.web.app\n// 2. Stateless JSON APIs on teknoryn-api.vercel.app/api/*\nconst res = await fetch("https://teknoryn-api.vercel.app/api/health");`,
      actions: [
        { label: "Read Engineering Blog (15)", href: "/insights/" },
        {
          label: "Cloud & DevOps Service",
          href: "/services/cloud-devops-engineering/",
        },
      ],
      modeUsed: "architecture",
    };
  }

  // 8. Greeting / Default Helpful Concierge (English + Urdu / Roman Urdu)
  if (
    /(^(hi|hello|hey|aoa|assalam|salam|namaste)\b|kaise\s*ho|kya\s*haal)/i.test(
      q,
    )
  ) {
    return {
      title: "Wa Alaikum Assalam! Welcome to TEKNORYN Studio Chat",
      body: "I’m the **TEKNORYN Engineering & Quote Assistant** (under the **Mizanora** ecosystem). Ask me anything in **English, Urdu, or Roman Urdu** — I’ll give you clear technical answers and real numbers right away:",
      bullets: [
        "**Lowest Pricing**: Websites from **PKR 13,500 ($135)**, Stores from **PKR 49,500 ($495)**, Android Apps from **PKR 72,000 ($720)**.",
        "**AI & AURION 3.1**: Explore Muaaz Iqbal’s 40-model Hugging Face suite or plan a WhatsApp/website chatbot.",
        "**Architecture & Fixes**: Next.js, Kotlin, Python, Google Search Console sitemaps, or rapid bug-fix sprints.",
      ],
      actions: [
        { label: "Explore 16 Services", href: "/services/" },
        { label: "See Regional Pricing", href: "/pricing/" },
        { label: "Start a Project Brief", href: "/start-project/" },
      ],
      modeUsed: mode,
    };
  }

  return {
    title: "Project Scope & Engineering Recommendation",
    body: `Great topic — for **"${q.slice(0, 90)}${q.length > 90 ? "…" : ""}"**, we recommend starting with a focused Milestone 1 release so you launch fast at the lowest cost while keeping clean architecture for scale:`,
    bullets: [
      "**Step 1 — Discovery & Scope**: Clarify the core user workflow, platform (Web, Android PWA/Kotlin, or AI automation), and must-have deliverables.",
      "**Step 2 — Lowest Written Quote**: Lock a fixed milestone quote in PKR or USD (including your **10% first-project welcome discount**).",
      "**Step 3 — Tested Delivery & Handover**: Ship with WCAG 2.2 AA accessibility, Search Console SEO, full Git code ownership, and a 14-day warranty.",
    ],
    actions: [
      { label: "Turn into Project Brief", href: "/start-project/" },
      { label: "5-Step Guided Planner", href: "/assistant/" },
      {
        label: "WhatsApp Founder Directly",
        href: "https://wa.me/923062015326",
        external: true,
      },
    ],
    modeUsed: mode,
  };
}
