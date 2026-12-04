import Link from "next/link";
import {
  FileCode2,
  FileText,
  Globe2,
  Image as ImageIcon,
  Rss,
  Search,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";
import { canonicalOrigin, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(
  "Sitemaps Directory — XML, Plain-Text & Image Sitemaps",
  "Complete directory of TEKNORYN TECHNOLOGIES sitemaps: plain-text URL feed, master sitemap index, Muaaz Iqbal founder portraits image sitemap, services, insights, and RSS feed.",
  "/sitemaps/",
);

const SITEMAP_ROWS = [
  {
    path: "/sitemap.txt",
    title: "Plain-Text URL Sitemap (Instant Fetch)",
    badge: "59 Public URLs · text/plain",
    description:
      "One canonical HTTPS URL per line with zero XML namespace overhead — recommended alongside sitemap-index.xml for instant Google Search Console discovery.",
    icon: FileText,
  },
  {
    path: "/sitemap-index.xml",
    title: "Master Sitemap Index (Mizanora Standard)",
    badge: "4 Dedicated Child Sitemaps · application/xml",
    description:
      "Advertised in robots.txt. Links pages.xml, founder.xml, services.xml, and insights.xml so Google crawls every category cleanly.",
    icon: Search,
  },
  {
    path: "/sitemap.xml",
    title: "Complete Standard Sitemap 0.9",
    badge: "All 59 Public Studio Routes",
    description:
      "Single-file XML sitemap listing the homepage, all 16 engineering services, 15 technical articles, AI catalog, pricing, founder profile, and studio policies.",
    icon: FileCode2,
  },
  {
    path: "/sitemaps/founder.xml",
    title: "Founder Muaaz Iqbal & Mizanora Image Sitemap",
    badge: "8 Official Portraits & Brand Emblems",
    description:
      "Google Image Sitemap indexing all 7 verified public photographs of Founder Muaaz Iqbal plus the Mizanora parent emblem.",
    icon: ImageIcon,
  },
  {
    path: "/sitemaps/services.xml",
    title: "16 Software, AI & Android Services Sitemap",
    badge: "16 Services + WebP Banners",
    description:
      "Covers Website Development, Next.js Web Apps, Android Apps, Private AURION Local AI, Custom Software, E-Commerce, Chatbots, Cloud DevOps, and Streaming.",
    icon: Globe2,
  },
  {
    path: "/sitemaps/insights.xml",
    title: "15 Engineering, AI & Coding Articles Sitemap",
    badge: "15 Long-Form Technical Guides",
    description:
      "Indexes AURION 3.1 Hugging Face documentation, 2026–2027 software engineering guides, Pakistan & global pricing benchmarks, and Search Console architecture.",
    icon: FileCode2,
  },
  {
    path: "/sitemaps/pages.xml",
    title: "Core Studio, AI Labs & Policy Pages Sitemap",
    badge: "26 Core & Policy Routes",
    description:
      "Covers Home, Pricing, AI Catalog, Studio Chat, Face Search, Assistant, Work Portfolio, FAQ, Contact, Sitemaps Directory, and all 10 legal policies.",
    icon: ShieldCheck,
  },
  {
    path: "/sitemap-v4.xml",
    title: "Combined v4 URL + Image Sitemap",
    badge: "Fresh Cache-Bypass Endpoint",
    description:
      "Unified URL + Google Image XML feed useful when testing a fresh Search Console submission slug.",
    icon: FileCode2,
  },
  {
    path: "/rss.xml",
    title: "RSS 2.0 Syndication Feed",
    badge: "15 Technical Articles · RSS 2.0",
    description:
      "Valid RSS 2.0 feed accepted by feed readers and Google Search Console Sitemaps.",
    icon: Rss,
  },
] as const;

export default function SitemapsDirectoryPage() {
  return (
    <>
      <section className="page-heading">
        <div className="container">
          <p className="eyebrow">SEARCH CONSOLE · MIZANORA SEO ARCHITECTURE</p>
          <h1>Sitemaps &amp; Search Indexing Directory</h1>
          <p className="lead">
            Every XML, plain-text, Google Images, and RSS sitemap published by
            TEKNORYN TECHNOLOGIES — engineered for clean HTTP 200 delivery,
            host-matched canonical URLs, and zero-redirect Googlebot crawling.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cards-grid">
            {SITEMAP_ROWS.map((item) => {
              const Icon = item.icon;
              return (
                <article className="card" key={item.path}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                      marginBottom: 10,
                    }}
                  >
                    <span className="pill">
                      <Icon size={13} /> {item.badge}
                    </span>
                  </div>
                  <h2 style={{ fontSize: 19, marginBottom: 8 }}>
                    {item.title}
                  </h2>
                  <p style={{ marginBottom: 14 }}>{item.description}</p>
                  <p className="auth-small" style={{ marginBottom: 12 }}>
                    <code>{`${canonicalOrigin}${item.path}`}</code>
                  </p>
                  <a
                    href={item.path}
                    className="button button-secondary button-small"
                  >
                    Open {item.path} <ExternalLink size={13} />
                  </a>
                </article>
              );
            })}
          </div>

          <div className="card" style={{ marginTop: 28 }}>
            <h2 style={{ fontSize: 20, marginBottom: 10 }}>
              Google Search Console Submission Checklist
            </h2>
            <ul className="policy-list">
              <li>
                <strong>No leading slash in GSC:</strong> Because Search Console
                already pre-fills the property prefix, type{" "}
                <code>sitemap-index.xml</code> and <code>sitemap.txt</code>{" "}
                without a leading <code>/</code>.
              </li>
              <li>
                <strong>Vercel Deployment Protection:</strong> On Vercel
                projects, keep{" "}
                <em>
                  Settings → Deployment Protection → Vercel Authentication
                </em>{" "}
                disabled for public domains so Googlebot always receives{" "}
                <code>200 OK</code> without an SSO login redirect.
              </li>
              <li>
                <strong>Explore Studio Pages:</strong> Visit{" "}
                <Link href="/founder/">Founder Muaaz Iqbal</Link>,{" "}
                <Link href="/video/">Official 3D Studio Video</Link>,{" "}
                <Link href="/services/">16 Engineering Services</Link>,{" "}
                <Link href="/pricing/">Transparent Pricing</Link>, and{" "}
                <Link href="/insights/">Technical Insights</Link>.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
