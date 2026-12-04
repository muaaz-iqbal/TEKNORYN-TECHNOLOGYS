import type { MetadataRoute } from "next";
import { canonicalOrigin } from "@/lib/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const disallowed = [
    "/admin/",
    "/portal/",
    "/start-project/",
    "/ai-help/",
    "/api/",
  ];
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: disallowed,
      },
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow: disallowed,
      },
      {
        userAgent: "Googlebot-Image",
        allow: "/",
        disallow: disallowed,
      },
      {
        userAgent: "GPTBot",
        allow: "/",
        disallow: disallowed,
      },
      {
        userAgent: "ClaudeBot",
        allow: "/",
        disallow: disallowed,
      },
      {
        userAgent: "Google-Extended",
        allow: "/",
        disallow: disallowed,
      },
      {
        userAgent: "PerplexityBot",
        allow: "/",
        disallow: disallowed,
      },
    ],
    sitemap: [
      `${canonicalOrigin}/sitemap-index.xml`,
      `${canonicalOrigin}/sitemap.xml`,
      `${canonicalOrigin}/sitemap.txt`,
      `${canonicalOrigin}/sitemap-v4.xml`,
      `${canonicalOrigin}/rss.xml`,
    ],
  };
}
