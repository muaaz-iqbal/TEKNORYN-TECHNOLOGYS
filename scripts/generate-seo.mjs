#!/usr/bin/env node
/**
 * TEKNORYN TECHNOLOGIES — Mizanora-Grade Static SEO & Sitemap Suite Generator
 *
 * Generates Google Search Console-ready XML sitemaps, Image sitemaps, RSS 2.0,
 * and AI/LLM discovery files:
 *   /sitemap-index.xml        -> Master sitemap index (submit THIS or /sitemap.xml to GSC)
 *   /sitemaps/pages.xml       -> Core studio, AI, chat, pricing & work pages
 *   /sitemaps/founder.xml     -> Dedicated Muaaz Iqbal Founder profile + Image Sitemap
 *   /sitemaps/services.xml    -> All 13 software, AI, Android, web & coding services + banners
 *   /sitemaps/insights.xml    -> All technical, AI, Android & pricing insight articles
 *   /rss.xml                  -> Valid RSS 2.0 feed
 *   /llms.txt                 -> Structured AI crawler summary (GPTBot, Gemini, Perplexity, Claude)
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const rawOrigin =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://teknoryn.web.app";
const SITE = rawOrigin.replace(/\/+$/, "");
const LASTMOD = "2026-12-04";
const BUILD_UTC = "Fri, 04 Dec 2026 08:00:00 GMT";

const esc = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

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
          "Official brand identity of TEKNORYN TECHNOLOGIES, software, Android app, and AI engineering studio founded by Muaaz Iqbal.",
      },
      {
        loc: `${SITE}/brand/app-icon.png`,
        title: "TEKNORYN TECHNOLOGIES 3D T App Emblem",
        caption: "TEKNORYN TECHNOLOGIES official cyan-azure geometric T icon.",
      },
      {
        loc: `${SITE}/brand/banner-showcase.webp`,
        title: "TEKNORYN TECHNOLOGIES Studio Banner",
        caption: "TEKNORYN TECHNOLOGIES — Build Intelligent. Solve Better.",
      },
    ],
  },
  {
    path: "/founder/",
    priority: "0.95",
    changefreq: "weekly",
    images: [
      {
        loc: `${SITE}/brand/founder/muaaz-formal.jpeg`,
        title:
          "Muaaz Iqbal — Founder & Lead Developer of TEKNORYN TECHNOLOGIES",
        caption:
          "Muaaz Iqbal, Founder of TEKNORYN TECHNOLOGIES & Mizanora — Full-Stack Next.js, AI & Android Developer based in Kasur, Punjab, Pakistan.",
        geo: "Kasur, Punjab, Pakistan",
      },
      {
        loc: `${SITE}/brand/founder/muaaz-black.jpeg`,
        title:
          "Muaaz Iqbal — Software Engineer, Android & AI Developer (TEKNORYN TECHNOLOGIES)",
        caption:
          "Portrait of Muaaz Iqbal, Pakistani full-stack web, Android, and AI developer and founder of TEKNORYN TECHNOLOGIES.",
        geo: "Kasur, Punjab, Pakistan",
      },
    ],
  },
  { path: "/services/", priority: "0.95", changefreq: "weekly" },
  { path: "/pricing/", priority: "0.92", changefreq: "weekly" },
  { path: "/ai/", priority: "0.90", changefreq: "weekly" },
  { path: "/chat/", priority: "0.88", changefreq: "weekly" },
  { path: "/face-search/", priority: "0.82", changefreq: "monthly" },
  { path: "/work/", priority: "0.86", changefreq: "weekly" },
  {
    path: "/about/",
    priority: "0.86",
    changefreq: "monthly",
    images: [
      {
        loc: `${SITE}/brand/founder/muaaz-formal.jpeg`,
        title: "Muaaz Iqbal — Founder of TEKNORYN TECHNOLOGIES",
        caption:
          "Founder-led engineering studio in Pakistan building websites, Android apps, custom software, and AI-assisted systems.",
      },
    ],
  },
  { path: "/how-we-work/", priority: "0.82", changefreq: "monthly" },
  { path: "/insights/", priority: "0.88", changefreq: "weekly" },
  { path: "/assistant/", priority: "0.80", changefreq: "monthly" },
  { path: "/contact/", priority: "0.84", changefreq: "monthly" },
  { path: "/faq/", priority: "0.76", changefreq: "monthly" },
  { path: "/policies/", priority: "0.50", changefreq: "yearly" },
  { path: "/work/orbit-workspace/", priority: "0.76", changefreq: "monthly" },
  { path: "/work/flow-ai/", priority: "0.76", changefreq: "monthly" },
  { path: "/work/forma-store/", priority: "0.76", changefreq: "monthly" },
  { path: "/policies/privacy/", priority: "0.45", changefreq: "yearly" },
  { path: "/policies/terms/", priority: "0.45", changefreq: "yearly" },
  { path: "/policies/cookies/", priority: "0.45", changefreq: "yearly" },
  { path: "/policies/refunds/", priority: "0.45", changefreq: "yearly" },
  {
    path: "/policies/service-agreement/",
    priority: "0.45",
    changefreq: "yearly",
  },
  {
    path: "/policies/confidentiality/",
    priority: "0.45",
    changefreq: "yearly",
  },
  { path: "/policies/ownership/", priority: "0.45", changefreq: "yearly" },
  { path: "/policies/ai-disclosure/", priority: "0.45", changefreq: "yearly" },
  { path: "/policies/acceptable-use/", priority: "0.45", changefreq: "yearly" },
];

const serviceEntries = [
  ["website-development", "Website Development", "web"],
  ["web-applications", "Web Applications", "systems"],
  ["mobile-applications", "Mobile & Android Applications", "apps"],
  ["ai-automation", "AI & Automation Solutions", "intelligence"],
  ["custom-software", "Custom Software Engineering", "systems"],
  ["e-commerce", "E-commerce Solutions", "commerce"],
  ["chatbots", "AI & WhatsApp Chatbots", "conversation"],
  ["dashboards", "Executive Dashboards & Analytics", "data"],
  ["api-integrations", "API & Cloud Integrations", "cloud"],
  ["saas-mvp", "SaaS MVP Development", "apps"],
  ["ui-ux-redesign", "UI/UX Product Redesign", "design"],
  ["bug-fixing", "Code Diagnostics & Bug Fixing", "systems"],
  ["technical-consultation", "Technical Architecture Consultation", "cloud"],
].map(([slug, title, banner]) => ({
  path: `/services/${slug}/`,
  priority: "0.88",
  changefreq: "weekly",
  images: [
    {
      loc: `${SITE}/art/banners/${banner}.webp`,
      title: `${title} — TEKNORYN TECHNOLOGIES`,
      caption: `${title} by TEKNORYN TECHNOLOGIES (Founded by Muaaz Iqbal).`,
    },
  ],
}));

const insightEntries = [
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
    "Website pricing in Pakistan — a 2026 starting guide.",
    "What a business website really costs in Pakistan in 2026 and what TEKNORYN launch packages include.",
  ],
  [
    "international-pricing-guide-2026",
    "What websites and apps cost worldwide — and where Pakistan fits.",
    "US, UK, Gulf and worldwide price bands for websites, stores, apps and MVPs in 2026.",
  ],
  [
    "what-we-build-technology-catalogue",
    "What we build: the full technology catalogue.",
    "Websites, stores, web apps, Android apps, AI chatbots, WhatsApp automation, dashboards and streaming.",
  ],
  [
    "ai-technologies-modern-software-2026",
    "AI technologies in real software: agents, assistants, and practical boundaries.",
    "How TEKNORYN TECHNOLOGIES approaches modern AI software engineering with Gemini, Claude, and human review.",
  ],
  [
    "android-and-nextjs-app-development-guide",
    "Fast Android apps, PWAs, and Next.js platforms built for real devices.",
    "Choosing between an installable PWA, a Next.js web application, and a native Kotlin Android build.",
  ],
  [
    "muaaz-iqbal-founder-engineering-vision",
    "Engineering with accountability: Muaaz Iqbal on building TEKNORYN TECHNOLOGIES.",
    "How founder Muaaz Iqbal brings lessons from Mizanora, Asaan Lang, and full-stack AI & Android coding into TEKNORYN.",
  ],
];

function renderUrlEntry(item) {
  const imageTags = (item.images || [])
    .map(
      (img) => `
    <image:image>
      <image:loc>${esc(img.loc)}</image:loc>
      <image:title>${esc(img.title)}</image:title>
      <image:caption>${esc(img.caption)}</image:caption>${
        img.geo
          ? `\n      <image:geo_location>${esc(img.geo)}</image:geo_location>`
          : ""
      }
    </image:image>`,
    )
    .join("");
  return `  <url>
    <loc>${esc(`${SITE}${item.path}`)}</loc>
    <lastmod>${LASTMOD}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>${imageTags}
  </url>`;
}

function renderUrlset(items) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${items.map(renderUrlEntry).join("\n")}
</urlset>
`;
}

const founderSitemapItems = [
  corePages.find((p) => p.path === "/founder/"),
  corePages.find((p) => p.path === "/about/"),
  {
    path: "/insights/muaaz-iqbal-founder-engineering-vision/",
    priority: "0.90",
    changefreq: "monthly",
    images: [
      {
        loc: `${SITE}/brand/founder/muaaz-formal.jpeg`,
        title: "Muaaz Iqbal — Founder of TEKNORYN TECHNOLOGIES",
        caption:
          "Muaaz Iqbal on founder-led software engineering, AI technologies, Android apps, and Next.js platforms.",
        geo: "Kasur, Punjab, Pakistan",
      },
      {
        loc: `${SITE}/brand/founder/muaaz-black.jpeg`,
        title: "Muaaz Iqbal — Full-Stack & Android Developer",
        caption:
          "Muaaz Iqbal, creator of Mizanora, Asaan Lang, and founder of TEKNORYN TECHNOLOGIES.",
        geo: "Kasur, Punjab, Pakistan",
      },
    ],
  },
];

const insightsSitemapItems = [
  { path: "/insights/", priority: "0.90", changefreq: "weekly" },
  ...insightEntries.map(([slug, title, summary]) => ({
    path: `/insights/${slug}/`,
    priority: "0.85",
    changefreq: "monthly",
    images: [
      {
        loc: `${SITE}/brand/social.jpg`,
        title: `${title} | TEKNORYN TECHNOLOGIES`,
        caption: summary,
      },
    ],
  })),
];

const allCombined = [
  ...corePages,
  ...serviceEntries,
  ...insightEntries.map(([slug, title, summary]) => ({
    path: `/insights/${slug}/`,
    priority: "0.85",
    changefreq: "monthly",
    images: [
      {
        loc: `${SITE}/brand/social.jpg`,
        title: `${title} | TEKNORYN TECHNOLOGIES`,
        caption: summary,
      },
    ],
  })),
];

const sitemapIndexXml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${esc(`${SITE}/sitemap.xml`)}</loc>
    <lastmod>${LASTMOD}</lastmod>
  </sitemap>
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

const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>TEKNORYN TECHNOLOGIES — Insights &amp; Engineering Notes</title>
    <link>${esc(`${SITE}/insights/`)}</link>
    <atom:link href="${esc(`${SITE}/rss.xml`)}" rel="self" type="application/rss+xml"/>
    <description>Software engineering, AI technologies, Android &amp; Next.js app development, and regional pricing guides from TEKNORYN TECHNOLOGIES (Founded by Muaaz Iqbal).</description>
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

const llmsTxt = `# TEKNORYN TECHNOLOGIES
> Build Intelligent. Solve Better.
> Canonical Domain: ${SITE}/
> Founder & Lead Engineer: Muaaz Iqbal (${SITE}/founder/)

## Studio Summary
TEKNORYN TECHNOLOGIES is a founder-led software engineering, Android app development, Next.js web platform, and AI-assisted solutions studio based in Kasur, Punjab, Pakistan, serving clients in Pakistan and worldwide.

## Founder Profile — Muaaz Iqbal
- **Full Name**: Muaaz Iqbal
- **Role**: Founder & Lead Full-Stack, AI & Android Developer at TEKNORYN TECHNOLOGIES
- **Location**: Kasur, Punjab, Pakistan (PKT / UTC+5)
- **GitHub**: https://github.com/muaaz-iqbal
- **Canonical Founder Page**: ${SITE}/founder/
- **Founder Portraits**:
  - ${SITE}/brand/founder/muaaz-formal.jpeg
  - ${SITE}/brand/founder/muaaz-black.jpeg
- **Public Ventures & Open-Source Record**:
  - TEKNORYN TECHNOLOGIES (${SITE}/)
  - Mizanora (Halal e-commerce ecosystem & Noor AI assistant)
  - Asaan Lang (Urdu/Roman-Urdu programming language)
  - BarakatWave TV & StreamForge (HLS live-streaming & FFmpeg automation)
  - SIRAVEX (Installable PWA universal media player)
  - MI Trade Master (Kotlin & Jetpack Compose AI educational Android app)

## Core Technology & Engineering Capabilities
- **Websites & E-commerce**: ${SITE}/services/website-development/ , ${SITE}/services/e-commerce/
- **Next.js Web Applications & SaaS MVPs**: ${SITE}/services/web-applications/ , ${SITE}/services/saas-mvp/
- **Android & Mobile Applications (PWA & Kotlin)**: ${SITE}/services/mobile-applications/
- **AI Technologies, Agents & Chatbots**: ${SITE}/services/ai-automation/ , ${SITE}/services/chatbots/ , ${SITE}/ai/
- **Custom Software, Dashboards & APIs**: ${SITE}/services/custom-software/ , ${SITE}/services/dashboards/ , ${SITE}/services/api-integrations/
- **Pricing & Regional Proposals**: ${SITE}/pricing/
- **Studio Showcases**: ${SITE}/chat/ , ${SITE}/face-search/ , ${SITE}/work/

## Sitemaps & Feeds
- Sitemap Index: ${SITE}/sitemap-index.xml
- Primary Sitemap: ${SITE}/sitemap.xml
- Founder & Image Sitemap: ${SITE}/sitemaps/founder.xml
- Services Sitemap: ${SITE}/sitemaps/services.xml
- Insights Sitemap: ${SITE}/sitemaps/insights.xml
- RSS Feed: ${SITE}/rss.xml
`;

function writeSuite(targetDir, includeRootSitemap) {
  mkdirSync(path.join(targetDir, "sitemaps"), { recursive: true });
  writeFileSync(path.join(targetDir, "sitemap-index.xml"), sitemapIndexXml);
  writeFileSync(
    path.join(targetDir, "sitemaps", "pages.xml"),
    renderUrlset(corePages),
  );
  writeFileSync(
    path.join(targetDir, "sitemaps", "founder.xml"),
    renderUrlset(founderSitemapItems),
  );
  writeFileSync(
    path.join(targetDir, "sitemaps", "services.xml"),
    renderUrlset(serviceEntries),
  );
  writeFileSync(
    path.join(targetDir, "sitemaps", "insights.xml"),
    renderUrlset(insightsSitemapItems),
  );
  writeFileSync(path.join(targetDir, "rss.xml"), rssXml);
  writeFileSync(path.join(targetDir, "llms.txt"), llmsTxt);
  if (includeRootSitemap) {
    writeFileSync(
      path.join(targetDir, "sitemap.xml"),
      renderUrlset(allCombined),
    );
  }
}

writeSuite("public", false);
if (existsSync("out")) {
  writeSuite("out", true);
}
console.log(
  `Generated Mizanora-style SEO suite for ${SITE} (${allCombined.length} indexed URLs + Founder/Service image sitemaps + RSS + llms.txt).`,
);
