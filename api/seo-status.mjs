const ALLOWED_ORIGINS = new Set([
  "https://teknoryn.web.app",
  "https://teknoryn.firebaseapp.com",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
]);

export default function handler(req, res) {
  const origin = req.headers?.origin || "";
  const allowed =
    origin && (ALLOWED_ORIGINS.has(origin) || origin.endsWith(".e2b.app"))
      ? origin
      : "https://teknoryn.web.app";
  res.setHeader("Access-Control-Allow-Origin", allowed);
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Cache-Control", "public, max-age=300");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  return res.status(200).json({
    ok: true,
    canonicalOrigin: "https://teknoryn.web.app",
    sitemaps: [
      "https://teknoryn.web.app/sitemap-index.xml",
      "https://teknoryn.web.app/sitemap.xml",
      "https://teknoryn.web.app/sitemaps/pages.xml",
      "https://teknoryn.web.app/sitemaps/founder.xml",
      "https://teknoryn.web.app/sitemaps/services.xml",
      "https://teknoryn.web.app/sitemaps/insights.xml",
    ],
    feeds: [
      "https://teknoryn.web.app/rss.xml",
      "https://teknoryn.web.app/llms.txt",
      "https://teknoryn.web.app/robots.txt",
    ],
    founderEntity: {
      name: "Muaaz Iqbal",
      url: "https://teknoryn.web.app/founder/",
      portraits: [
        "https://teknoryn.web.app/brand/founder/muaaz-formal.jpeg",
        "https://teknoryn.web.app/brand/founder/muaaz-black.jpeg",
      ],
    },
  });
}
