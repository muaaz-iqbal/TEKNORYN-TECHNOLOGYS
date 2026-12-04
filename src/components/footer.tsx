import { businessEmail } from "@/lib/enquiries";
import Link from "next/link";
import { ArrowUpRight, Globe2, Rss, FileCode2, MapPin } from "lucide-react";
import { BrandLogo } from "./brand-logo";
import { ThemeSwitcherBar } from "@/features/experience/theme-provider";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-top-strip">
        <div>
          <strong>App Appearance</strong>
          <span>
            Switch themes anytime — saved automatically on your device.
          </span>
        </div>
        <ThemeSwitcherBar compact />
      </div>

      <div className="container footer-main">
        <div className="footer-brand">
          <Link href="/" aria-label="TEKNORYN TECHNOLOGIES home">
            <BrandLogo showTagline />
          </Link>
          <p>
            Founder-led software engineering, Android applications, Next.js web
            platforms, and practical AI solutions built with human
            accountability.
          </p>
          <div className="footer-meta-chips">
            <span className="location">
              <MapPin size={13} />
              Kasur, Punjab, Pakistan
            </span>
            <span className="location">
              <Globe2 size={13} />
              Serving Pakistan &amp; Global Teams
            </span>
          </div>
        </div>

        <div>
          <h3>Capabilities</h3>
          <Link href="/services/">All Services</Link>
          <Link href="/services/website-development/">Website Development</Link>
          <Link href="/services/mobile-applications/">
            Android &amp; Mobile Apps
          </Link>
          <Link href="/services/web-applications/">Next.js Web Apps</Link>
          <Link href="/services/ai-automation/">AI &amp; Automation</Link>
          <Link href="/pricing/">Pricing &amp; Quotes</Link>
        </div>

        <div>
          <h3>Studio &amp; Labs</h3>
          <Link href="/work/">Concept Gallery</Link>
          <Link href="/ai/">AI Model Catalog</Link>
          <Link href="/chat/">Studio Chat App</Link>
          <Link href="/face-search/">On-Device Face Search</Link>
          <Link href="/assistant/">5-Step Brief Planner</Link>
          <Link href="/ai-help/">AI Help Console</Link>
        </div>

        <div>
          <h3>Company &amp; Founder</h3>
          <Link href="/founder/">Founder — Muaaz Iqbal</Link>
          <Link href="/about/">About TEKNORYN</Link>
          <Link href="/how-we-work/">How We Work</Link>
          <Link href="/insights/">Engineering Insights</Link>
          <Link href="/contact/">
            Contact Studio
            <ArrowUpRight size={12} />
          </Link>
          <a href={`mailto:${businessEmail}`}>
            Email TEKNORYN
            <ArrowUpRight size={12} />
          </a>
        </div>

        <div>
          <h3>Workspace &amp; Feeds</h3>
          <Link href="/portal/">Client Session</Link>
          <Link href="/admin/">Admin Control Center</Link>
          <Link href="/faq/">FAQs</Link>
          <Link href="/policies/privacy/">Privacy Policy</Link>
          <Link href="/policies/">All Policies</Link>
          <a href="/sitemap-index.xml">
            <FileCode2 size={12} />
            Sitemap Index
          </a>
          <a href="/rss.xml">
            <Rss size={12} />
            RSS Feed
          </a>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>
          © {new Date().getUTCFullYear()} TEKNORYN TECHNOLOGIES ·{" "}
          <code>teknoryn.web.app</code>
        </span>
        <span>
          Build Intelligent. <b>Solve Better.</b>
        </span>
        <span className="footer-founder">
          Founded &amp; Engineered by{" "}
          <Link href="/founder/">
            Muaaz Iqbal
            <ArrowUpRight size={12} />
          </Link>
        </span>
      </div>
    </footer>
  );
}
