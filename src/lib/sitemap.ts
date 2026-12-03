import { services, projects, articles, policies } from "./content";
export function publicSitemapUrls(
  origin: string | undefined,
): { url: string }[] {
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
    "/assistant",
    "/faq",
    "/policies",
    "/ai",
    "/chat",
    "/face-search",
    ...services.map((s) => `/services/${s.slug}`),
    ...projects.map((p) => `/work/${p.slug}`),
    ...articles.map((a) => `/insights/${a.slug}`),
    ...policies.map((p) => `/policies/${p.slug}`),
  ];
  return paths.map((path) => ({ url: `${origin}${path}/` }));
}
