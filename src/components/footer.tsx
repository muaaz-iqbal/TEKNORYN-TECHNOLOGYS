import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Globe2,
  Rss,
  FileCode2,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { businessEmail } from "@/lib/enquiries";
import { aurionShowcase, parentBrand } from "@/lib/content";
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
            platforms, and AURION AI solutions built with human accountability
            and market-lowest transparent pricing.
          </p>

          <a
            href={parentBrand.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mizanora-footer-badge"
          >
            <Image
              src={parentBrand.logoSmall}
              alt="Mizanora official gold emblem"
              width={26}
              height={26}
              style={{ borderRadius: 6 }}
            />
            <span>
              <strong>A Mizanora Venture</strong>
              <small>mizanoraorg.web.app</small>
            </span>
            <ArrowUpRight size={13} />
          </a>

          <div className="footer-meta-chips">
            <span className="location">
              <MapPin size={13} />
              Kasur, Punjab, Pakistan
            </span>
            <span className="location">
              <Globe2 size={13} />
              Pakistan &amp; 35+ Global Currencies
            </span>
          </div>
        </div>

        <div>
          <h3>Capabilities</h3>
          <Link href="/services/">All 16 Services</Link>
          <Link href="/services/website-development/">Website Development</Link>
          <Link href="/services/mobile-applications/">
            Android &amp; Mobile Apps
          </Link>
          <Link href="/services/web-applications/">Next.js Web Apps</Link>
          <Link href="/services/aurion-local-ai/">Private &amp; Local AI</Link>
          <Link href="/pricing/">Lowest Pricing &amp; Quotes</Link>
        </div>

        <div>
          <h3>AI &amp; Studio Labs</h3>
          <Link href="/video/">Official 3D Intro Video</Link>
          <Link href="/chat/">Studio Chat &amp; Quote AI</Link>
          <Link href="/ai/">AI Model Catalog</Link>
          <a
            href={aurionShowcase.founderUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Sparkles size={12} />
            AURION 3.1 (Hugging Face)
          </a>
          <Link href="/face-search/">On-Device Face Search</Link>
          <Link href="/assistant/">5-Step Brief Planner</Link>
          <Link href="/work/">Concept Gallery</Link>
        </div>

        <div>
          <h3>Mizanora &amp; Founder</h3>
          <Link href="/founder/">Founder — Muaaz Iqbal</Link>
          <a href={parentBrand.url} target="_blank" rel="noopener noreferrer">
            Mizanora Ecosystem
            <ArrowUpRight size={12} />
          </a>
          <Link href="/about/">About TEKNORYN</Link>
          <Link href="/how-we-work/">How We Work</Link>
          <Link href="/insights/">Tech &amp; Coding Blog (15)</Link>
          <Link href="/contact/">Contact Studio</Link>
          <a href={`mailto:${businessEmail}`}>Email TEKNORYN</a>
        </div>

        <div>
          <h3>Trust, Security &amp; SEO</h3>
          <Link href="/portal/">Client Session</Link>
          <Link href="/admin/">Admin Control Center</Link>
          <Link href="/policies/privacy/">Privacy Policy</Link>
          <Link href="/policies/security/">
            <ShieldCheck size={12} />
            Security Policy
          </Link>
          <Link href="/policies/">All 10 Policies</Link>
          <Link href="/sitemaps/">
            <FileCode2 size={12} />
            Sitemaps Directory
          </Link>
          <a href="/.well-known/security.txt">security.txt</a>
          <a href="/sitemap-index.xml">Sitemap Index (XML)</a>
          <a href="/rss.xml">
            <Rss size={12} />
            RSS Feed
          </a>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>
          © {new Date().getUTCFullYear()} TEKNORYN TECHNOLOGIES ·{" "}
          <code>teknoryn.web.app</code> · Under{" "}
          <a
            href={parentBrand.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontWeight: 600 }}
          >
            Mizanora
          </a>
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
