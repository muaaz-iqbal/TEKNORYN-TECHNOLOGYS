/**
 * Vercel Serverless Function — /api/chat
 *
 * Stateless Studio Chat & Engineering Quote Assistant for TEKNORYN TECHNOLOGIES
 * (`https://teknoryn.web.app`, under Mizanora). Validates input bounds, blocks
 * secret/credential patterns without echoing them, and returns structured
 * technical, pricing, Mizanora, and AURION 3.1 guidance.
 */

const ALLOWED_ORIGINS = new Set([
  "https://teknoryn.web.app",
  "https://teknoryn.firebaseapp.com",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
]);

const SECRET_RE =
  /-----BEGIN [A-Z ]*PRIVATE KEY-----|AIza[0-9A-Za-z_-]{20,}|hf_[0-9A-Za-z]{20,}|sk-[0-9A-Za-z_-]{20,}|\bpassword\s*[:=]/i;

function synthesize(prompt, mode = "general") {
  const q = prompt.trim();

  if (SECRET_RE.test(q)) {
    return {
      title: "Security Guardrail — Credential Blocked",
      body: "For your protection, Studio Chat never accepts private keys, tokens, or passwords. Describe your question without secret values.",
      bullets: [
        "Store secrets only in Vercel / GitHub Actions environment vaults.",
        "Rotate any accidentally exposed key in its provider console.",
      ],
      actions: [
        { label: "Security Policy", href: "/policies/security/" },
        { label: "Start Secure Brief", href: "/start-project/" },
      ],
      modeUsed: mode,
    };
  }

  if (
    /(aurion|hugging\s*face|gguf|ollama|local\s*ai|offline\s*ai|qwen|multimodal|40\s*model)/i.test(
      q,
    ) ||
    (mode === "aurion" && !/(price|cost|kitne|rate)/i.test(q))
  ) {
    return {
      title: "AURION 3.1 — Everything · Organization Edition",
      body: "**AURION 3.1** is Founder **Muaaz Iqbal’s** Apache-2.0 multimodal AI suite developed under **Mizanora**, published on Hugging Face (`muaaziqbal/AURION` & `mizanora/AURION`).",
      bullets: [
        "**40 Orchestrated Models**: Text reasoning, coding, vision, medical reference, image generation, video, music, and native Urdu/multilingual TTS & STT.",
        "**9 Custom GGUF Tiers**: **0.6 GB** edge/laptop weights, **4.7 GB Q4_K_M**, **8.4 GB Q8_0**, scaling up to **233 GB** organization servers.",
        "**119+ Languages**: Native Urdu, Roman Urdu, English, Arabic, Pashto, Persian, and Hindi.",
        "**100% Private & Offline**: Runs locally via Ollama with persistent SQLite memory (`~/.aurion/aurion.db`) and `.docx`/`.xlsx` document generation.",
      ],
      code: `# Run AURION 3.1 locally with Ollama\ngit clone https://huggingface.co/muaaziqbal/AURION\ncd AURION\nollama create aurion -f Modelfile\nollama run aurion`,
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

  if (
    /(muaaz|founder|owner|ceo|mizanora|kasur|asaan\s*lang|barakat|siravex|m1\s*trader|who\s+built|kon\s+hai)/i.test(
      q,
    )
  ) {
    return {
      title: "Muaaz Iqbal & The Mizanora Ecosystem",
      body: "**TEKNORYN TECHNOLOGIES** is an official software, Android, and AI engineering venture under **Mizanora** (`mizanoraorg.web.app`), founded and led by **Muaaz Iqbal** in Kasur, Punjab, Pakistan.",
      bullets: [
        "**Verified Track Record**: 90+ public repositories, 13.7 MB handwritten code, 11,000+ Mizanora store products, 800+ live channels, and 38 free tools.",
        "**Flagship Builds**: **Mizanora**, **AURION 3.1** (Hugging Face), **Asaan Lang** (Urdu/Roman-Urdu programming language), **BarakatWave TV**, **SIRAVEX**, and **MI Trade Master**.",
        "**Direct Contact**: `mezanora.market@gmail.com` · WhatsApp `+92 306 2015326`.",
      ],
      actions: [
        { label: "Founder Profile & 7 Photos", href: "/founder/" },
        {
          label: "Visit Mizanora.web.app",
          href: "https://mizanoraorg.web.app/",
          external: true,
        },
      ],
      modeUsed: mode,
    };
  }

  if (
    /(price|pricing|cost|rate|quote|budget|kitne|kitna|kharcha|cheap|low|discount|pkr|usd|package)/i.test(
      q,
    ) ||
    mode === "pricing"
  ) {
    return {
      title:
        "Lowest Transparent Direct-Engineering Rates (10% New-Client Offer Included)",
      body: "Working directly with Founder **Muaaz Iqbal** under **Mizanora** removes agency bloat while keeping enterprise code quality, GSC SEO, and 100% ownership:",
      bullets: [
        "**Starter Website / Landing Page**: **PKR 13,500** (`$135 USD`)",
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

  if (
    /(android|kotlin|mobile\s*app|play\s*store|apk|aab|pwa|jetpack)/i.test(q)
  ) {
    return {
      title: "Android & Mobile Engineering — Native Kotlin vs Installable PWA",
      body: "We build mobile apps tuned for crisp **60fps** touch UX on everyday Android phones:",
      bullets: [
        "**Installable Next.js PWA**: Home-screen installable, offline-capable, zero store delays, lowest launch cost.",
        "**Native Kotlin + Jetpack Compose**: Deep device APIs, background workers, and Google Play `.aab` release.",
        "**Starting Rate**: From **PKR 72,000** (`$720 USD`) with the 10% new-client discount.",
      ],
      actions: [
        {
          label: "Mobile App Service",
          href: "/services/mobile-applications/",
        },
        { label: "Start Mobile Brief", href: "/start-project/" },
      ],
      modeUsed: "architecture",
    };
  }

  if (
    /(seo|sitemap|search\s*console|gsc|google\s*index|robots\.txt|ranking)/i.test(
      q,
    )
  ) {
    return {
      title: "Google Search Console & Image Sitemap Architecture",
      body: "Every TEKNORYN site ships with validated XML & Google Image sitemaps, clean `robots.txt`, and Schema.org JSON-LD:",
      bullets: [
        "**Master Index**: `/sitemap-index.xml` -> `pages.xml`, `founder.xml`, `services.xml`, `insights.xml`.",
        "**Direct Static Delivery**: `application/xml; charset=utf-8` without trailing-slash redirect loops.",
        "**Audit / Fix Sprint**: Available standalone from **PKR 5,500** (`$55 USD`).",
      ],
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

  if (
    /(code|coding|nextjs|next\.js|typescript|python|firebase|vercel|api|architecture|security|csp|software|stream|hls|ffmpeg)/i.test(
      q,
    ) ||
    mode === "architecture"
  ) {
    return {
      title: "Hybrid Full-Stack & Computer Engineering Stack",
      body: "We pair static global CDN delivery (`teknoryn.web.app` on Firebase Hosting) with stateless Node.js Fluid Compute APIs (`teknoryn-api.vercel.app`):",
      bullets: [
        "**Security**: Host-pinned CSP, 2-year HSTS, `X-Frame-Options: DENY`, App Check, and custom boolean Firestore claims.",
        "**Languages**: Strict TypeScript, React 19, Next.js 16, Kotlin Jetpack Compose, Python 3.8+, and FFmpeg/HLS pipelines.",
        "**Quality**: Automated unit, Firestore emulator, and Playwright WCAG 2.2 AA accessibility suites.",
      ],
      code: `const res = await fetch("https://teknoryn-api.vercel.app/api/health");\nconst status = await res.json();`,
      actions: [
        { label: "Read 15 Tech & Coding Blogs", href: "/insights/" },
        {
          label: "Cloud & DevOps Service",
          href: "/services/cloud-devops-engineering/",
        },
      ],
      modeUsed: "architecture",
    };
  }

  if (
    /(^(hi|hello|hey|aoa|assalam|salam|namaste)\b|kaise\s*ho|kya\s*haal)/i.test(
      q,
    )
  ) {
    return {
      title: "Wa Alaikum Assalam! Welcome to TEKNORYN Studio Chat",
      body: "Ask me anything in **English, Urdu, or Roman Urdu** about software engineering, lowest PKR/USD pricing, Android apps, or **AURION 3.1**!",
      bullets: [
        "**Starter Websites**: From **PKR 13,500 ($135)** · **Stores**: **PKR 49,500 ($495)**",
        "**AI Chatbots**: From **PKR 36,000 ($360)** · **Android Apps**: **PKR 72,000 ($720)**",
        "**Flagship AI**: **AURION 3.1** (40 models, 9 GGUF sizes) on Hugging Face",
      ],
      actions: [
        { label: "Explore 16 Services", href: "/services/" },
        { label: "See Lowest Pricing", href: "/pricing/" },
      ],
      modeUsed: mode,
    };
  }

  return {
    title: "Project Scope & Fast-Launch Plan",
    body: `For **"${q.slice(0, 90)}${q.length > 90 ? "…" : ""}"**, we recommend scoping a clean Milestone 1 build with fixed pricing and full source handover:`,
    bullets: [
      "**1. Core Workflow**: Define the primary user problem, target devices, and must-have screens.",
      "**2. Lowest Written Quote**: Receive a fixed PKR or USD milestone proposal (with 10% new-client discount).",
      "**3. Verified Delivery**: Tested on mobile & desktop, Search Console ready, with a 14-day warranty.",
    ],
    actions: [
      { label: "Prepare Project Brief", href: "/start-project/" },
      { label: "5-Step Planner", href: "/assistant/" },
    ],
    modeUsed: mode,
  };
}

export default function handler(req, res) {
  const started = Date.now();
  const origin = req.headers?.origin || "";
  if (
    ALLOWED_ORIGINS.has(origin) ||
    origin.endsWith(".vercel.app") ||
    origin.endsWith(".e2b.app")
  ) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  } else {
    res.setHeader("Access-Control-Allow-Origin", "https://teknoryn.web.app");
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const body =
    typeof req.body === "object" && req.body !== null ? req.body : {};
  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  const rawMode = typeof body.mode === "string" ? body.mode : "general";
  const mode = ["general", "pricing", "architecture", "aurion"].includes(
    rawMode,
  )
    ? rawMode
    : "general";

  if (!prompt || prompt.length > 600) {
    return res.status(400).json({
      ok: false,
      error: "Provide a message between 1 and 600 characters.",
    });
  }

  const reply = synthesize(prompt, mode);
  return res.status(200).json({
    ok: true,
    engine: "vercel-studio-v4",
    latencyMs: Math.max(1, Date.now() - started),
    reply,
  });
}
