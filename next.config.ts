import type { NextConfig } from "next";

const isVercelRuntime =
  process.env.VERCEL === "1" || process.env.NEXT_BUILD_TARGET === "vercel";

const xmlHeaders = [
  { key: "Content-Type", value: "application/xml; charset=utf-8" },
  { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
  { key: "Access-Control-Allow-Origin", value: "*" },
];

const txtHeaders = [
  { key: "Content-Type", value: "text/plain; charset=utf-8" },
  { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
  { key: "Access-Control-Allow-Origin", value: "*" },
];

const nextConfig: NextConfig = {
  // Firebase Hosting (teknoryn.web.app) uses static export into out/;
  // Vercel (teknoryn.vercel.app) runs full serverless Next.js with exact host-matched SEO assets.
  ...(isVercelRuntime
    ? {
        async headers() {
          return [
            { source: "/sitemap.xml", headers: xmlHeaders },
            { source: "/sitemap-index.xml", headers: xmlHeaders },
            { source: "/sitemap-v4.xml", headers: xmlHeaders },
            { source: "/rss.xml", headers: xmlHeaders },
            { source: "/sitemaps/:file*.xml", headers: xmlHeaders },
            { source: "/sitemap.txt", headers: txtHeaders },
            { source: "/robots.txt", headers: txtHeaders },
            { source: "/llms.txt", headers: txtHeaders },
            {
              source: "/admin/:path*",
              headers: [
                { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
              ],
            },
            {
              source: "/portal/:path*",
              headers: [
                { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
              ],
            },
            {
              source: "/start-project/:path*",
              headers: [
                { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
              ],
            },
            {
              source: "/ai-help/:path*",
              headers: [
                { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
              ],
            },
          ];
        },
      }
    : { output: "export" }),
  trailingSlash: true,
  images: { unoptimized: true },
  allowedDevOrigins: ["*.e2b.app", "127.0.0.1", "localhost"],
};

export default nextConfig;
