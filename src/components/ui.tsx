import Link from "next/link";
import { MotionToggle } from "@/features/experience/motion";
import { BannerArt } from "./banner-art";
import type { BannerId } from "@/lib/banners";
import { DecorativeArt } from "./decorative-art";
import {
  ArrowUpRight,
  ArrowRight,
  Globe2,
  Code2,
  Smartphone,
  Sparkles,
  Layers3,
  ShoppingCart,
  MessageSquare,
  ChartNoAxesCombined,
  Workflow,
  Rocket,
  Palette,
  Wrench,
  Compass,
  Check,
} from "lucide-react";

export const iconMap = {
  globe: Globe2,
  code: Code2,
  phone: Smartphone,
  sparkles: Sparkles,
  layers: Layers3,
  cart: ShoppingCart,
  message: MessageSquare,
  chart: ChartNoAxesCombined,
  workflow: Workflow,
  rocket: Rocket,
  palette: Palette,
  wrench: Wrench,
  compass: Compass,
};

export function ServiceIcon({ name }: { name: string }) {
  const Icon = iconMap[name as keyof typeof iconMap] || Code2;
  return <Icon size={22} strokeWidth={1.75} />;
}

export function ButtonLink({
  href,
  children,
  secondary = false,
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  secondary?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`button ${secondary ? "button-secondary" : ""} ${className}`.trim()}
    >
      {children}
      <ArrowUpRight size={16} />
    </Link>
  );
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="eyebrow">
      <span aria-hidden="true" />
      {children}
    </div>
  );
}

export function PageHeading({
  label,
  title,
  description,
  art,
}: {
  label: string;
  title: string;
  description: string;
  art?: BannerId;
}) {
  return (
    <div className={`page-heading ${art ? "banner-heading" : ""}`}>
      {art ? (
        <>
          <BannerArt name={art} className="heading-banner" eager />
          <div className="banner-heading-shade" aria-hidden="true" />
          <div className="banner-heading-orbit" aria-hidden="true" />
        </>
      ) : (
        <DecorativeArt name="vision-ribbon" className="heading-art" />
      )}
      <div className="container">
        <Eyebrow>{label}</Eyebrow>
        <h1>{title}</h1>
        <p>{description}</p>
        {art && (
          <div className="banner-motion-control">
            <MotionToggle scope="page" />
          </div>
        )}
      </div>
    </div>
  );
}

export function CheckItem({ children }: { children: React.ReactNode }) {
  return (
    <li>
      <Check size={17} />
      <span>{children}</span>
    </li>
  );
}

export function CTA() {
  return (
    <section className="container cta-section">
      <DecorativeArt name="vision-ribbon" className="cta-art" />
      <div className="cta-orbit" aria-hidden="true" />
      <div>
        <Eyebrow>YOUR NEXT CHAPTER</Eyebrow>
        <h2>
          Have a problem in mind?
          <br />
          <span>Let’s build the solution.</span>
        </h2>
        <p>
          Whether it is a fast Android app, a Next.js platform, or an AI
          workflow — start with a simple conversation.
        </p>
      </div>
      <div className="cta-actions">
        <ButtonLink href="/start-project/">
          Let’s talk about your project
        </ButtonLink>
        <Link className="button button-secondary" href="/pricing/">
          View regional pricing
          <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}

export function TextLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link className="text-link" href={href}>
      {children}
      <ArrowRight size={16} />
    </Link>
  );
}
