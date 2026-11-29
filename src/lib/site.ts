import type { Metadata } from "next";
import { company } from "./content";
export function siteOrigin(
  value = process.env.NEXT_PUBLIC_SITE_URL,
): string | undefined {
  if (!value) return;
  try {
    const u = new URL(value);
    if (
      u.protocol !== "https:" ||
      u.username ||
      u.password ||
      u.pathname !== "/" ||
      u.search ||
      u.hash
    )
      return;
    return u.origin;
  } catch {
    return;
  }
}
export const origin = siteOrigin();
export function pageMetadata(
  title: string,
  description: string,
  path: string,
  privatePage = false,
): Metadata {
  return {
    title,
    description,
    alternates: origin
      ? { canonical: `${origin}${path === "/" ? "/" : `${path}/`}` }
      : undefined,
    robots: {
      index: !!origin && !privatePage,
      follow: !!origin && !privatePage,
    },
    openGraph: {
      title: `${title} | ${company}`,
      description,
      type: "website",
      siteName: company,
      ...(origin
        ? {
            url: `${origin}${path}`,
            images: [
              {
                url: `${origin}/brand/social.jpg`,
                width: 1200,
                height: 630,
                alt: company,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(origin ? { images: [`${origin}/brand/social.jpg`] } : {}),
    },
  };
}
export function jsonLd(data: object) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
