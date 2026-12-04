import type { MetadataRoute } from "next";
import { services, projects, articles, policies } from "./content";
import { serviceBanner } from "./banners";

export function publicSitemapUrls(
  origin: string | undefined,
): MetadataRoute.Sitemap {
  if (!origin) return [];
  const base = origin.replace(/\/+$/, "");
  const lastModified = "2026-12-04";

  const coreEntries: MetadataRoute.Sitemap = [
    {
      url: `${base}/`,
      lastModified,
      changeFrequency: "daily",
      priority: 1.0,
      images: [
        `${base}/brand/social.jpg`,
        `${base}/brand/app-icon.png`,
        `${base}/brand/banner-showcase.webp`,
      ],
    },
    {
      url: `${base}/founder/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.95,
      images: [
        `${base}/brand/founder/muaaz-formal.jpeg`,
        `${base}/brand/founder/muaaz-black.jpeg`,
      ],
    },
    {
      url: `${base}/services/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${base}/pricing/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${base}/video/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.92,
      images: [`${base}/media/teknoryn-intro-poster.jpg`],
    },
    {
      url: `${base}/ai/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${base}/chat/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${base}/face-search/`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/work/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${base}/about/`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.85,
      images: [`${base}/brand/founder/muaaz-formal.jpeg`],
    },
    {
      url: `${base}/how-we-work/`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/insights/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.88,
    },
    {
      url: `${base}/assistant/`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/contact/`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.82,
    },
    {
      url: `${base}/faq/`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${base}/sitemaps/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.78,
    },
    {
      url: `${base}/policies/`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.5,
    },
  ];

  const serviceEntries: MetadataRoute.Sitemap = services.map((s) => ({
    url: `${base}/services/${s.slug}/`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.86,
    images: [`${base}/art/banners/${serviceBanner(s.slug)}.webp`],
  }));

  const projectEntries: MetadataRoute.Sitemap = projects.map((p) => ({
    url: `${base}/work/${p.slug}/`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.76,
  }));

  const articleEntries: MetadataRoute.Sitemap = articles.map((a) => ({
    url: `${base}/insights/${a.slug}/`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.84,
  }));

  const policyEntries: MetadataRoute.Sitemap = policies.map((p) => ({
    url: `${base}/policies/${p.slug}/`,
    lastModified,
    changeFrequency: "yearly",
    priority: 0.45,
  }));

  return [
    ...coreEntries,
    ...serviceEntries,
    ...projectEntries,
    ...articleEntries,
    ...policyEntries,
  ];
}
