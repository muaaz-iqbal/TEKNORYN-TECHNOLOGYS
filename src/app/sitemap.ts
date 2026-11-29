import type { MetadataRoute } from "next";
import { origin } from "@/lib/site";
import { services, projects, articles, policies } from "@/lib/content";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  if (!origin) return [];
  const paths = [
    "",
    "/services",
    "/work",
    "/how-we-work",
    "/about",
    "/founder",
    "/pricing",
    "/contact",
    "/insights",
    "/faq",
    "/policies",
    ...services.map((s) => `/services/${s.slug}`),
    ...projects.map((p) => `/work/${p.slug}`),
    ...articles.map((a) => `/insights/${a.slug}`),
    ...policies.map((p) => `/policies/${p.slug}`),
  ];
  return paths.map((path) => ({ url: `${origin}${path}/` }));
}
