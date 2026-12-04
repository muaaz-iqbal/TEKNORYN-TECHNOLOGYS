import type { Metadata } from "next";
import { company } from "./content";

export const DEFAULT_SITE_ORIGIN = "https://teknoryn.web.app";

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
export const canonicalOrigin = origin || DEFAULT_SITE_ORIGIN;

export const defaultKeywords = [
  "TEKNORYN TECHNOLOGIES",
  "Teknoryn",
  "Muaaz Iqbal",
  "Muaaz Iqbal Founder",
  "Muaaz Iqbal Developer",
  "AI technologies",
  "AI software development",
  "Android app development",
  "Next.js web applications",
  "custom software development",
  "modern coding studio",
  "SaaS MVP development",
  "AI automation and chatbots",
  "software company Pakistan",
];

type PageMetadataOptions = {
  keywords?: string[];
  images?: { url: string; width?: number; height?: number; alt: string }[];
  ogType?: "website" | "profile" | "article";
};

export function pageMetadata(
  title: string,
  description: string,
  path: string,
  privatePage = false,
  options?: PageMetadataOptions,
): Metadata {
  if (privatePage) {
    return {
      title,
      description,
      robots: {
        index: false,
        follow: false,
      },
      openGraph: {
        title: `${title} | ${company}`,
        description,
        type: "website",
        siteName: company,
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
      },
    };
  }

  const normalizedPath = path === "/" ? "/" : `${path.replace(/\/+$/, "")}/`;
  const canonicalUrl = `${canonicalOrigin}${normalizedPath}`;
  const ogImages = options?.images?.length
    ? options.images.map((img) => ({
        url: img.url.startsWith("http")
          ? img.url
          : `${canonicalOrigin}${img.url}`,
        width: img.width ?? 1200,
        height: img.height ?? 630,
        alt: img.alt,
      }))
    : [
        {
          url: `${canonicalOrigin}/brand/social.jpg`,
          width: 1200,
          height: 630,
          alt: `${company} — Build Intelligent. Solve Better.`,
        },
      ];

  return {
    title,
    description,
    keywords: options?.keywords
      ? [...new Set([...options.keywords, ...defaultKeywords])]
      : defaultKeywords,
    authors: [{ name: "Muaaz Iqbal", url: `${canonicalOrigin}/founder/` }],
    creator: "Muaaz Iqbal",
    publisher: company,
    alternates: { canonical: canonicalUrl },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title: `${title} | ${company}`,
      description,
      type: options?.ogType || "website",
      siteName: company,
      url: canonicalUrl,
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${company}`,
      description,
      images: ogImages.map((img) => img.url),
    },
  };
}

export function jsonLd(data: object) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
