import Link from "next/link";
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
  return <Icon size={23} strokeWidth={1.6} />;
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
      className={`button ${secondary ? "button-secondary" : ""} ${className}`}
    >
      {children}
      <ArrowUpRight size={17} />
    </Link>
  );
}
export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="eyebrow">
      <span />
      {children}
    </div>
  );
}
export function PageHeading({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description: string;
}) {
  return (
    <div className="page-heading">
      <DecorativeArt name="vision-ribbon" className="heading-art" />
      <div className="container">
        <Eyebrow>{label}</Eyebrow>
        <h1>{title}</h1>
        <p>{description}</p>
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
        <p>A rough idea is a perfectly good place to start.</p>
      </div>
      <ButtonLink href="/start-project">
        Let’s talk about your project
      </ButtonLink>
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
