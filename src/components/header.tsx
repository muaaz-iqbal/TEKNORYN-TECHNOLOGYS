"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, ArrowUpRight, ChevronDown, UserRound } from "lucide-react";
const links = [
  ["Services", "/services"],
  ["Our Work", "/work"],
  ["How We Work", "/how-we-work"],
  ["About", "/about"],
  ["Insights", "/insights"],
  ["AI", "/ai"],
];
export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link
          href="/"
          className="brand"
          aria-label="TEKNORYN TECHNOLOGIES home"
          onClick={() => setOpen(false)}
        >
          <Image
            src="/brand/wordmark.webp"
            alt="TEKNORYN TECHNOLOGIES — Build Intelligent. Solve Better."
            width={235}
            height={52}
            priority
          />
        </Link>
        <nav aria-label="Main navigation" className="desktop-nav">
          {links.map(([label, url]) => (
            <Link
              key={url}
              href={url}
              aria-current={pathname.startsWith(url) ? "page" : undefined}
            >
              {label}
              {label === "Services" && <ChevronDown size={12} />}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <Link className="portal-link" href="/portal">
            <UserRound size={15} />
            Client Portal
          </Link>
          <Link className="button button-small" href="/start-project">
            Start a Project
            <ArrowUpRight size={15} />
          </Link>
        </div>
        <button
          className="mobile-toggle icon-button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav
          id="mobile-nav"
          className="mobile-nav"
          aria-label="Mobile navigation"
        >
          {[
            ...links,
            ["Chat", "/chat/"],
            ["Face Search", "/face-search/"],
            ["AI Help", "/ai-help/"],
            ["Client Portal", "/portal"],
            ["Start a Project", "/start-project"],
          ].map(([label, url]) => (
            <Link key={url} href={url} onClick={() => setOpen(false)}>
              {label}
              <ArrowUpRight size={15} />
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
