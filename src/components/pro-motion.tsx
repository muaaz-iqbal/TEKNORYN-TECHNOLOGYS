"use client";
import {
  useEffect,
  useRef,
  useState,
  type ElementType,
  type ReactNode,
} from "react";
import Link from "next/link";

/**
 * Scroll-reveal wrapper: fades + slides children in when they enter the
 * viewport. Respects prefers-reduced-motion (shows immediately).
 * Renders a Next.js Link when `href` is given, otherwise a plain tag.
 */
export function Reveal({
  children,
  delay,
  as: Tag = "div",
  className = "",
  href,
  ...rest
}: {
  children: ReactNode;
  delay?: 1 | 2 | 3 | 4 | 5;
  as?: ElementType;
  className?: string;
  href?: string;
  [key: string]: unknown;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(() => {
    if (typeof window === "undefined") return false;
    return (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      typeof IntersectionObserver === "undefined"
    );
  });
  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);
  const cls = `reveal ${visible ? "reveal-in" : ""} ${className}`;
  if (href) {
    return (
      <Link
        ref={ref as never}
        href={href}
        className={cls}
        data-delay={delay}
        {...rest}
      >
        {children}
      </Link>
    );
  }
  return (
    <Tag ref={ref as never} className={cls} data-delay={delay} {...rest}>
      {children}
    </Tag>
  );
}

/** Fixed, GPU-friendly ambient background: drifting gradients + grid. */
export function ProAmbient() {
  return <div className="pro-ambient" aria-hidden="true" />;
}

/**
 * Displays `value` immediately in server-rendered HTML (so search crawlers,
 * non-JS browsers, and first paint never show zero before hydration) and
 * gently animates when scrolled into view if motion is enabled.
 */
export function StatCounter({
  value,
  suffix = "",
}: {
  value: number;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce || typeof IntersectionObserver === "undefined") {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          const start = performance.now();
          const duration = 900;
          const from = Math.max(1, Math.floor(value * 0.35));
          const tick = (now: number) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(Math.round(from + (value - from) * eased));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);
  return (
    <span className="stat-value" ref={ref}>
      {display}
      {suffix}
    </span>
  );
}
