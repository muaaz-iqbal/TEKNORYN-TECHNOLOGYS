"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Menu,
  X,
  ArrowUpRight,
  UserRound,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { BrandLogo } from "./brand-logo";
import {
  THEMES,
  ThemeIcon,
  ThemeSwitcherBar,
  useTheme,
} from "@/features/experience/theme-provider";

const mainLinks = [
  ["Services", "/services/"],
  ["Pricing", "/pricing/"],
  ["Our Work", "/work/"],
  ["How We Work", "/how-we-work/"],
  ["Founder", "/founder/"],
  ["Insights", "/insights/"],
  ["AI", "/ai/"],
] as const;

export function Header() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const { theme, cycleTheme } = useTheme();
  const activeTheme = THEMES.find((t) => t.id === theme) || THEMES[0];

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link
          href="/"
          className="brand"
          aria-label="TEKNORYN TECHNOLOGIES home"
          onClick={() => setOpen(false)}
        >
          <BrandLogo priority showTagline />
        </Link>

        <nav aria-label="Main navigation" className="desktop-nav">
          {mainLinks.map(([label, url]) => {
            const base = url.replace(/\/$/, "");
            const active = pathname === base || pathname.startsWith(`${base}/`);
            return (
              <Link
                key={url}
                href={url}
                aria-current={active ? "page" : undefined}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="theme-cycle-btn"
            onClick={cycleTheme}
            aria-label={`Switch color theme (current: ${activeTheme.label})`}
            title={`Theme: ${activeTheme.label} — click to switch`}
          >
            <ThemeIcon id={theme} size={15} />
            <span>{activeTheme.short}</span>
          </button>

          <Link className="portal-link" href="/portal/">
            <UserRound size={15} />
            <span>Session</span>
          </Link>

          <Link className="button button-small" href="/start-project/">
            Start a Project
            <ArrowUpRight size={15} />
          </Link>
        </div>

        <button
          type="button"
          className="mobile-toggle icon-button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="mobile-drawer">
          <div className="container">
            <div className="mobile-drawer-themes">
              <span className="mobile-drawer-label">
                <Sparkles size={13} />
                App Theme
              </span>
              <ThemeSwitcherBar compact />
            </div>

            <nav
              id="mobile-nav"
              className="mobile-nav"
              aria-label="Mobile navigation"
            >
              {[
                ["Services", "/services/"],
                ["Pricing & Quotes", "/pricing/"],
                ["Our Work", "/work/"],
                ["How We Work", "/how-we-work/"],
                ["About Studio", "/about/"],
                ["Founder — Muaaz Iqbal", "/founder/"],
                ["Insights & Guides", "/insights/"],
                ["AI Models", "/ai/"],
                ["Studio Chat", "/chat/"],
                ["Face Search", "/face-search/"],
                ["AI Help", "/ai-help/"],
                ["Client Session Portal", "/portal/"],
                ["Admin Control Center", "/admin/"],
                ["Start a Project", "/start-project/"],
              ].map(([label, url]) => (
                <Link key={url} href={url} onClick={() => setOpen(false)}>
                  <span>
                    {url === "/admin/" && (
                      <ShieldCheck
                        size={14}
                        style={{ marginRight: 7, verticalAlign: "-2px" }}
                      />
                    )}
                    {label}
                  </span>
                  <ArrowUpRight size={15} />
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
