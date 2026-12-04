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
        userAgent: [
          "Googlebot",
          "Googlebot-Image",
          "Bingbot",
          "GPTBot",
          "ClaudeBot",
          "Google-Extended",
          "PerplexityBot",
        ],
        allow: "/",
        disallow: disallowed,
      },
    ],
    sitemap: [
      `${canonicalOrigin}/sitemap-index.xml`,
      `${canonicalOrigin}/sitemap.xml`,
    ],
    host: canonicalOrigin,
  };
}
