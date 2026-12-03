import { businessEmail } from "@/lib/enquiries";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Globe2 } from "lucide-react";
export function Footer() {
  return (
    <footer>
      <div className="container footer-main">
        <div className="footer-brand">
          <Link href="/" aria-label="TEKNORYN TECHNOLOGIES home">
            <Image
              src="/brand/wordmark.webp"
              alt="TEKNORYN TECHNOLOGIES"
              width={235}
              height={52}
            />
          </Link>
          <p>
            Thoughtful technology.
            <br />
            Practical solutions. Human at the core.
          </p>
          <span className="location">
            <Globe2 size={14} />
            Based in Pakistan. Building beyond borders.
          </span>
        </div>
        <div>
          <h3>Explore</h3>
          <Link href="/services">Our Services</Link>
          <Link href="/work">Our Work</Link>
          <Link href="/how-we-work">How We Work</Link>
          <Link href="/pricing">Pricing</Link>
          <Link href="/assistant">Plan with Assistant</Link>
        </div>
        <div>
          <h3>Studio</h3>
          <Link href="/ai">AI Models</Link>
          <Link href="/chat">Studio Chat</Link>
          <Link href="/face-search">Face Search</Link>
          <Link href="/about">About TEKNORYN</Link>
          <Link href="/founder">Meet the Founder</Link>
        </div>
        <div>
          <h3>Company</h3>
          <Link href="/insights">Insights</Link>
          <a href={`mailto:${businessEmail}`}>
            Email TEKNORYN
            <ArrowUpRight size={12} />
          </a>
          <Link href="/contact">
            Contact
            <ArrowUpRight size={12} />
          </Link>
        </div>
        <div>
          <h3>Good to know</h3>
          <Link href="/faq">FAQs</Link>
          <Link href="/ai-help/">AI Help & planning</Link>
          <Link href="/policies/privacy">Privacy Policy</Link>
          <Link href="/policies/terms">Terms of Service</Link>
          <Link href="/policies">All Policies</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getUTCFullYear()} TEKNORYN TECHNOLOGIES.</span>
        <span>
          Build Intelligent. <b>Solve Better.</b>
        </span>
        <span className="footer-founder">
          Founded by{" "}
          <Link href="/founder">
            Muaaz Iqbal
            <ArrowUpRight size={12} />
          </Link>
        </span>
      </div>
    </footer>
  );
}
