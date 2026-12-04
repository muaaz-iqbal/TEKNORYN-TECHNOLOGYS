#!/usr/bin/env node
/**
 * TEKNORYN TECHNOLOGIES — Mizanora-Grade Static SEO & Sitemap Suite Generator (v4)
 *
 * Generates clean, RFC-9309 & Google Search Console XSD-compliant XML sitemaps,
 * Image Sitemaps (indexing ALL 7 Muaaz Iqbal photos + Mizanora gold logo),
 * RSS 2.0, robots.txt, and llms.txt:
 *   /sitemap-index.xml        -> Clean non-overlapping master sitemap index
 *   /sitemap.xml              -> Pure standard Sitemap 0.9 URL set (all public URLs)
 *   /sitemap-v4.xml           -> Fresh cache-bypassing combined URL + Image sitemap
 *   /sitemaps/pages.xml       -> Core studio, AI, chat, pricing, work & 10 policy pages
 *   /sitemaps/founder.xml     -> Dedicated Muaaz Iqbal + ALL 7 Portraits + Mizanora Image Sitemap
 *   /sitemaps/services.xml    -> All 16 engineering services + WebP banners
 *   /sitemaps/insights.xml    -> All 15 tech, coding, AI & computer-engineering blog articles
 *   /rss.xml                  -> Valid RSS 2.0 syndication feed
 *   /llms.txt                 -> Structured AI/LLM discovery summary
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const rawOrigin =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://teknoryn.web.app";
const SITE = rawOrigin.replace(/\/+$/, "");
const LASTMOD = "2026-12-04";
const BUILD_UTC = "Fri, 04 Dec 2026 10:30:00 GMT";

const esc = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const FOUNDER_IMAGES = [
  {
    loc: `${SITE}/brand/founder/muaaz-formal.jpeg`,
    title: "Muaaz Iqbal — Founder & Lead Developer of TEKNORYN TECHNOLOGIES",
    caption:
      "Muaaz Iqbal, Founder of TEKNORYN TECHNOLOGIES & Mizanora and creator of AURION 3.1 AI in Kasur, Punjab, Pakistan.",
  },
  {
    loc: `${SITE}/brand/founder/muaaz-black.jpeg`,
    title: "Muaaz Iqbal — Full-Stack Next.js, AI & Android Engineer",
    caption:
      "Portrait of Muaaz Iqbal, Pakistani full-stack web, Android, and AI developer.",
  },
  {
    loc: `${SITE}/brand/founder/muaaz-minar.jpeg`,
    title: "Muaaz Iqbal at Minar-e-Pakistan, Lahore",
    caption:
      "Muaaz Iqbal in front of Minar-e-Pakistan in Lahore, Punjab, Pakistan.",
  },
  {
    loc: `${SITE}/brand/founder/muaaz-polo.jpeg`,
    title: "Muaaz Iqbal — Creator of AURION 3.1 on Hugging Face & Asaan Lang",
    caption:
      "Muaaz Iqbal, creator of AURION 3.1 multimodal AI suite on Hugging Face and Asaan Lang.",
  },
  {
    loc: `${SITE}/brand/founder/muaaz-shades.jpeg`,
    title: "Muaaz Iqbal — Founder of Mizanora & TEKNORYN TECHNOLOGIES",
    caption:
      "Outdoor portrait of Muaaz Iqbal, Founder of Mizanora, Muslim Islam Org, and TEKNORYN TECHNOLOGIES.",
  },
  {
    loc: `${SITE}/brand/founder/muaaz-college.jpeg`,
    title: "Muaaz Iqbal at Islamia Graduate College, Kasur",
    caption:
      "Muaaz Iqbal at Islamia Graduate College, Kasur (Intermediate Computer Science).",
  },
  {
    loc: `${SITE}/brand/founder/m1-traders.jpeg`,
    title: "Muaaz Iqbal — Founder of M1 Traders & MI Trade Master",
    caption:
      "Muaaz Iqbal at his M1 Traders analytics desk — builder of MI Trade Master Android software.",
  },
  {
    loc: `${SITE}/brand/mizanora/logo-512.png`,
    title: "Mizanora Official Gold Emblem — Parent Ecosystem of TEKNORYN",
    caption:
      "Official gold emblem of Mizanora (mizanoraorg.web.app), parent ecosystem of TEKNORYN TECHNOLOGIES.",
  },
];

const corePages = [
  {
    path: "/",
    priority: "1.0",
    changefreq: "daily",
    images: [
      {
        loc: `${SITE}/brand/social.jpg`,
        title: "TEKNORYN TECHNOLOGIES — Build Intelligent. Solve Better.",
        caption:
          "Official brand identity of TEKNORYN TECHNOLOGIES (a Mizanora venture founded by Muaaz Iqbal).",
      },
      {
        loc: `${SITE}/brand/app-icon.png`,
        title: "TEKNORYN TECHNOLOGIES 3D T App Emblem",
        caption: "TEKNORYN TECHNOLOGIES official cyan-azure geometric T icon.",
      },
      {
        loc: `${SITE}/brand/mizanora/logo-512.png`,
        title: "Mizanora — Parent Ecosystem of TEKNORYN TECHNOLOGIES",
        caption:
          "Mizanora official gold emblem (https://mizanoraorg.web.app/).",
      },
    ],
  },
  { path: "/services/", priority: "0.95", changefreq: "weekly" },
  { path: "/pricing/", priority: "0.94", changefreq: "weekly" },
  {
    path: "/video/",
    priority: "0.94",
    changefreq: "weekly",
    images: [
      {
        loc: `${SITE}/media/teknoryn-intro-poster.jpg`,
        title:
          "TEKNORYN TECHNOLOGIES Official 3D Studio Introduction Film (1080p)",
        caption:
          "Official 3D animated introduction video of TEKNORYN TECHNOLOGIES (a Mizanora venture founded by Muaaz Iqbal) — websites from PKR 13,500 ($135), Android apps, and AURION 3.1 AI.",
      },
    ],
  },
  { path: "/ai/", priority: "0.92", changefreq: "weekly" },
  { path: "/chat/", priority: "0.90", changefreq: "weekly" },
  { path: "/face-search/", priority: "0.82", changefreq: "monthly" },
  { path: "/work/", priority: "0.86", changefreq: "weekly" },
  { path: "/how-we-work/", priority: "0.82", changefreq: "monthly" },
  { path: "/insights/", priority: "0.92", changefreq: "weekly" },
  { path: "/assistant/", priority: "0.82", changefreq: "monthly" },
  { path: "/contact/", priority: "0.86", changefreq: "monthly" },
  { path: "/faq/", priority: "0.78", changefreq: "monthly" },
  { path: "/sitemaps/", priority: "0.80", changefreq: "weekly" },
  { path: "/policies/", priority: "0.65", changefreq: "monthly" },
  { path: "/work/orbit-workspace/", priority: "0.76", changefreq: "monthly" },
  { path: "/work/flow-ai/", priority: "0.76", changefreq: "monthly" },
  { path: "/work/forma-store/", priority: "0.76", changefreq: "monthly" },
  { path: "/policies/privacy/", priority: "0.60", changefreq: "monthly" },
  { path: "/policies/security/", priority: "0.60", changefreq: "monthly" },
  { path: "/policies/terms/", priority: "0.55", changefreq: "monthly" },
  { path: "/policies/cookies/", priority: "0.55", changefreq: "monthly" },
  { path: "/policies/refunds/", priority: "0.55", changefreq: "monthly" },
  {
    path: "/policies/service-agreement/",
    priority: "0.55",
    changefreq: "monthly",
  },
  {
    path: "/policies/confidentiality/",
    priority: "0.55",
    changefreq: "monthly",
  },
  { path: "/policies/ownership/", priority: "0.55", changefreq: "monthly" },
  { path: "/policies/ai-disclosure/", priority: "0.55", changefreq: "monthly" },
  {
    path: "/policies/acceptable-use/",
    priority: "0.55",
    changefreq: "monthly",
  },
];

const founderPages = [
  {
    path: "/founder/",
    priority: "0.98",
    changefreq: "weekly",
    images: FOUNDER_IMAGES,
  },
  {
    path: "/about/",
    priority: "0.88",
    changefreq: "monthly",
    images: [FOUNDER_IMAGES[0], FOUNDER_IMAGES[7]],
  },
];

const serviceEntries = [
  ["website-development", "Website Development", "web"],
  ["web-applications", "Web Applications", "systems"],
  ["mobile-applications", "Mobile & Android Applications", "apps"],
  ["ai-automation", "AI & Workflow Automation", "intelligence"],
  [
    "aurion-local-ai",
    "Private & Local AI Systems (AURION / GGUF)",
    "intelligence",
  ],
  ["custom-software", "Custom Software & Computer Engineering", "systems"],
  ["e-commerce", "E-commerce & Digital Storefronts", "commerce"],
  ["chatbots", "Website & WhatsApp AI Chatbots", "conversation"],
  ["dashboards", "Executive Dashboards & Analytics", "data"],
  ["api-integrations", "API & Webhook Integrations", "cloud"],
  [
    "cloud-devops-engineering",
    "Cloud, Serverless & DevOps Engineering",
    "cloud",
  ],
  ["streaming-media-systems", "Live Streaming, HLS & Media Platforms", "apps"],
  ["saas-mvp", "SaaS MVP Development", "apps"],
  ["ui-ux-redesign", "UI/UX Redesign & Accessibility", "design"],
  ["bug-fixing", "Code Audit, Speed & Bug Fixing", "systems"],
  ["technical-consultation", "Technical Architecture Consultation", "cloud"],
].map(([slug, title, banner]) => ({
  path: `/services/${slug}/`,
  priority: "0.88",
  changefreq: "weekly",
  images: [
    {
      loc: `${SITE}/art/banners/${banner}.webp`,
      title: `${title} — TEKNORYN TECHNOLOGIES`,
      caption: `${title} by TEKNORYN TECHNOLOGIES (Founded by Muaaz Iqbal under Mizanora).`,
    },
  ],
}));

const insightEntries = [
  [
    "aurion-multimodal-ai-suite-hugging-face",
    "Inside AURION 3.1 (“Everything”): Building a 40-Model Multimodal AI Suite on Hugging Face.",
    "How founder Muaaz Iqbal engineered AURION 3.1 under Mizanora — 9 GGUF tiers, 40 models, 119+ languages, and offline Ollama + SQLite memory.",
  ],
  [
    "emerging-software-technologies-2027",
    "Top Emerging Software & AI Technologies Shaping 2026–2027: Edge AI, WebGPU, Fluid Compute & Agentic Code.",
    "A practical engineering radar of Edge AI, quantized GGUF SLMs, hybrid static + Fluid Compute, and installable PWAs.",
  ],
  [
    "computer-engineering-systems-architecture",
    "Computer Engineering Fundamentals for Web & Mobile Builders: Memory, CPU Budgets & 60fps Systems.",
    "Why CPU cache locality, 16.67ms frame budgets, WebP quantization, and TLS 1.3 latency define real-device performance.",
  ],
  [
    "modern-full-stack-coding-typescript-python-rust",
    "Modern Full-Stack Coding in 2026: TypeScript, Next.js 16, Python, Kotlin & Domain Languages.",
    "Choosing TypeScript, React 19, Kotlin Jetpack Compose, Python, and lessons from building Asaan Lang.",
  ],
  [
    "google-search-console-xml-image-sitemap-engineering",
    "Solving Google Search Console Sitemap & Image Indexing for Static Next.js & Firebase Hosting.",
    "Fixing GSC fetch issues with RFC-9309 robots.txt, clean XML namespaces, direct HTTP 200 headers, and Image Sitemaps.",
  ],
  [
    "cybersecurity-csp-zero-trust-web-apps",
    "Zero-Trust Web Security: Host-Pinned CSP, HSTS, App Check & Verified Firestore Rules.",
    "Hardening client portals, admin centers, and serverless APIs against XSS, privilege escalation, and secret leaks.",
  ],
  [
    "mizanora-ecosystem-teknoryn-story",
    "The Mizanora Ecosystem: How TEKNORYN TECHNOLOGIES Connects Halal Commerce, AURION AI & Software Craft.",
    "How Mizanora (mizanoraorg.web.app) unites TEKNORYN TECHNOLOGIES, AURION 3.1 on Hugging Face, and 90+ public builds.",
  ],
  [
    "a-better-project-brief",
    "A better project starts with a clearer brief.",
    "You do not need a technical specification to start. You need a useful description of the problem.",
  ],
  [
    "automation-with-human-review",
    "Where automation helps. Where humans stay.",
    "A useful automation has a narrow job, a visible failure state, and someone accountable for the result.",
  ],
  [
    "website-pricing-in-pakistan-2026",
    "Website & app pricing in Pakistan — 2026 ultra-low transparent guide.",
    "How TEKNORYN delivers agency-grade websites starting from PKR 13,500 and stores from PKR 49,500.",
  ],
  [
    "international-pricing-guide-2026",
    "Global software & website pricing in 2026 — maximum value from Pakistan.",
    "US, UK, Gulf, and European software price bands — and how TEKNORYN launches starter sites from $135 USD.",
  ],
  [
    "what-we-build-technology-catalogue",
    "What we build: the complete 16-service technology catalogue.",
    "Websites, stores, web apps, Kotlin Android apps, AURION/GGUF private AI, WhatsApp bots, and HLS streaming.",
  ],
  [
    "ai-technologies-modern-software-2026",
    "AI technologies in real software: agents, assistants, and practical boundaries.",
    "Combining AURION 3.1, Gemini, Claude, structured workflows, and human review.",
  ],
  [
    "android-and-nextjs-app-development-guide",
    "Fast Android apps, PWAs, and Next.js platforms built for real devices.",
    "Choosing between an installable PWA, a Next.js web application, and a native Kotlin Android build.",
  ],
  [
    "muaaz-iqbal-founder-engineering-vision",
    "Engineering with accountability: Muaaz Iqbal on Mizanora, AURION & TEKNORYN TECHNOLOGIES.",
    "How founder Muaaz Iqbal brings lessons from Mizanora, AURION 3.1, and Asaan Lang into TEKNORYN TECHNOLOGIES.",
  ],
];

const insightsSitemapItems = insightEntries.map(([slug, title, summary]) => ({
  path: `/insights/${slug}/`,
  priority: "0.86",
  changefreq: "monthly",
  images:
    slug.includes("muaaz-iqbal") ||
    slug.includes("aurion") ||
    slug.includes("mizanora")
      ? [FOUNDER_IMAGES[0], FOUNDER_IMAGES[1], FOUNDER_IMAGES[7]]
      : [
          {
            loc: `${SITE}/brand/social.jpg`,
            title: `${title} | TEKNORYN TECHNOLOGIES`,
            caption: summary,
          },
        ],
}));

const allUniqueItems = [
  ...corePages,
  ...founderPages,
  ...serviceEntries,
  ...insightsSitemapItems,
];

function renderPureUrlset(items) {
  const rows = items
    .map(
      (item) => `  <url>
    <loc>${esc(`${SITE}${item.path}`)}</loc>
    <lastmod>${LASTMOD}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rows}
</urlset>
`;
}

function renderImageUrlset(items) {
  const rows = items
    .map((item) => {
      const imageTags = (item.images || [])
        .map(
          (img) => `
    <image:image>
      <image:loc>${esc(img.loc)}</image:loc>
      <image:title>${esc(img.title)}</image:title>
      <image:caption>${esc(img.caption)}</image:caption>
    </image:image>`,
        )
        .join("");
      return `  <url>
    <loc>${esc(`${SITE}${item.path}`)}</loc>
    <lastmod>${LASTMOD}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>${imageTags}
  </url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${rows}
</urlset>
`;
}

const sitemapIndexXml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${esc(`${SITE}/sitemaps/pages.xml`)}</loc>
    <lastmod>${LASTMOD}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${esc(`${SITE}/sitemaps/founder.xml`)}</loc>
    <lastmod>${LASTMOD}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${esc(`${SITE}/sitemaps/services.xml`)}</loc>
    <lastmod>${LASTMOD}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${esc(`${SITE}/sitemaps/insights.xml`)}</loc>
    <lastmod>${LASTMOD}</lastmod>
  </sitemap>
</sitemapindex>
`;

const robotsTxt = `# TEKNORYN TECHNOLOGIES (A Mizanora Venture) — robots.txt
# ${SITE}/

User-agent: *
Allow: /
Disallow: /admin/
Disallow: /portal/
Disallow: /start-project/
Disallow: /ai-help/
Disallow: /api/

User-agent: Googlebot
Allow: /
Disallow: /admin/
Disallow: /portal/
Disallow: /start-project/
Disallow: /ai-help/
Disallow: /api/

User-agent: Googlebot-Image
Allow: /

User-agent: GPTBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: PerplexityBot
Allow: /

Sitemap: ${SITE}/sitemap.xml
Sitemap: ${SITE}/sitemap-index.xml
`;

const sitemapTxt =
  allUniqueItems.map((item) => `${SITE}${item.path}`).join("\n") + "\n";

const indexNowKey = "8f3c1d7a94b25e6fa07c4d19b6e2a7f5";

const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>TEKNORYN TECHNOLOGIES — Tech, Coding, AI &amp; Engineering Blog</title>
    <link>${esc(`${SITE}/insights/`)}</link>
    <atom:link href="${esc(`${SITE}/rss.xml`)}" rel="self" type="application/rss+xml"/>
    <description>AURION 3.1 AI, software &amp; computer engineering, TypeScript/Kotlin/Python coding, Search Console SEO, and lowest transparent pricing guides from TEKNORYN TECHNOLOGIES (under Mizanora, founded by Muaaz Iqbal).</description>
    <language>en</language>
    <lastBuildDate>${BUILD_UTC}</lastBuildDate>
${insightEntries
  .map(
    ([slug, title, summary]) => `    <item>
      <title>${esc(title)}</title>
      <link>${esc(`${SITE}/insights/${slug}/`)}</link>
      <guid isPermaLink="true">${esc(`${SITE}/insights/${slug}/`)}</guid>
      <pubDate>${BUILD_UTC}</pubDate>
      <author>mezanora.market@gmail.com (Muaaz Iqbal — TEKNORYN TECHNOLOGIES)</author>
      <description>${esc(summary)}</description>
    </item>`,
  )
  .join("\n")}
  </channel>
</rss>
`;

const llmsTxt = `# TEKNORYN TECHNOLOGIES (A Mizanora Venture)
> Build Intelligent. Solve Better.
> Canonical Domain: ${SITE}/
> Parent Ecosystem: Mizanora (https://mizanoraorg.web.app/)
> Founder & Lead Engineer: Muaaz Iqbal (${SITE}/founder/)
> Flagship AI Suite: AURION 3.1 — Everything · Organization Edition (https://huggingface.co/muaaziqbal/AURION & https://huggingface.co/mizanora/AURION)

## Studio Overview
TEKNORYN TECHNOLOGIES is an official software, Android app, Next.js web platform, and AI engineering studio under the Mizanora ecosystem, founded by Muaaz Iqbal in Kasur, Punjab, Pakistan. We deliver enterprise-grade software with strict security headers, WCAG 2.2 AA accessibility, Search Console SEO, and 100% code ownership at the market's lowest transparent direct rates.

## Lowest Starting Prices (Includes 10% First-Project Discount)
- Starter Website / Landing Page: PKR 13,500 ($135 USD)
- Business Website (5–12 Pages): PKR 31,500 ($315 USD)
- E-commerce Storefront: PKR 49,500 ($495 USD)
- AI Chatbot (Website / WhatsApp / AURION): PKR 36,000 ($360 USD)
- Android & Installable PWA App: PKR 72,000 ($720 USD)
- Full-Stack Web App / SaaS MVP: PKR 99,000 ($990 USD)
- Code Audit / GSC / Bug-Fix Sprint: PKR 5,500 ($55 USD)

## Founder Profile — Muaaz Iqbal & Mizanora Ecosystem
- Full Name: Muaaz Iqbal (Born 27 November 2009 · Kasur, Punjab, Pakistan)
- Education: ICS, Islamia Graduate College, Kasur
- Parent Hub: https://mizanoraorg.web.app/
- GitHub: https://github.com/muaaz-iqbal
- Hugging Face (AURION 3.1): https://huggingface.co/muaaziqbal/AURION · https://huggingface.co/mizanora/AURION
- Official Verified Portraits (Google Images Indexed):
${FOUNDER_IMAGES.map((img) => `  - ${img.loc} (${img.title})`).join("\n")}

## Sitemaps, Governance & Security
- Master Sitemap Index: ${SITE}/sitemap-index.xml
- Fresh Combined URL + Image Sitemap: ${SITE}/sitemap-v4.xml
- Standard Sitemap: ${SITE}/sitemap.xml
- Founder & Portraits Sitemap: ${SITE}/sitemaps/founder.xml
- Services Sitemap (16): ${SITE}/sitemaps/services.xml
- Insights Blog Sitemap (15): ${SITE}/sitemaps/insights.xml
- RSS 2.0 Feed: ${SITE}/rss.xml
- Security Disclosure (RFC 9116): ${SITE}/.well-known/security.txt
- Privacy Policy: ${SITE}/policies/privacy/
- Security Policy: ${SITE}/policies/security/
`;

function writeSuite(targetDir) {
  mkdirSync(path.join(targetDir, "sitemaps"), { recursive: true });
  writeFileSync(path.join(targetDir, "sitemap-index.xml"), sitemapIndexXml);
  writeFileSync(
    path.join(targetDir, "sitemap-v4.xml"),
    renderImageUrlset(allUniqueItems),
  );
  writeFileSync(
    path.join(targetDir, "sitemaps", "pages.xml"),
    renderImageUrlset(corePages),
  );
  writeFileSync(
    path.join(targetDir, "sitemaps", "founder.xml"),
    renderImageUrlset(founderPages),
  );
  writeFileSync(
    path.join(targetDir, "sitemaps", "services.xml"),
    renderImageUrlset(serviceEntries),
  );
  writeFileSync(
    path.join(targetDir, "sitemaps", "insights.xml"),
    renderImageUrlset(insightsSitemapItems),
  );
  writeFileSync(path.join(targetDir, "rss.xml"), rssXml);
  writeFileSync(path.join(targetDir, "llms.txt"), llmsTxt);
  writeFileSync(path.join(targetDir, "sitemap.txt"), sitemapTxt);
  writeFileSync(path.join(targetDir, `${indexNowKey}.txt`), `${indexNowKey}\n`);
  writeFileSync(
    path.join(targetDir, "sitemap.xml"),
    renderPureUrlset(allUniqueItems),
  );
  writeFileSync(path.join(targetDir, "robots.txt"), robotsTxt);
}

writeSuite("public");
if (existsSync("out")) {
  writeSuite("out");
}
console.log(
  `Generated v4 Mizanora-grade SEO suite for ${SITE} (${allUniqueItems.length} unique URLs + ${FOUNDER_IMAGES.length} Founder/Mizanora images + sitemap-v4.xml + RSS + llms.txt).`,
);
