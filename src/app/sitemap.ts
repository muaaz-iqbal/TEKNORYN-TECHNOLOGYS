import type { MetadataRoute } from "next";
import { canonicalOrigin } from "@/lib/site";
import { publicSitemapUrls } from "@/lib/sitemap";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return publicSitemapUrls(canonicalOrigin);
}
