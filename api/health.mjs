const ALLOWED_ORIGINS = new Set([
  "https://teknoryn.web.app",
  "https://teknoryn.firebaseapp.com",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
]);

function corsHeaders(origin) {
  const allowed =
    origin &&
    (ALLOWED_ORIGINS.has(origin) ||
      origin.endsWith(".vercel.app") ||
      origin.endsWith(".e2b.app"))
      ? origin
      : "https://teknoryn.web.app";
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Cache-Control": "no-store, max-age=0",
    "X-Robots-Tag": "noindex, nofollow",
    Link: '<https://teknoryn.web.app/>; rel="canonical"',
  };
}

export default function handler(req, res) {
  const origin = req.headers?.origin || "";
  const headers = corsHeaders(origin);
  for (const [k, v] of Object.entries(headers)) {
    res.setHeader(k, v);
  }
  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }
  return res.status(200).json({
    ok: true,
    version: "v4",
    service: "teknoryn-vercel-functions",
    canonicalDomain: "https://teknoryn.web.app",
    parentOrganization: "Mizanora",
    founder: "Muaaz Iqbal",
    endpoints: [
      "/api/health",
      "/api/seo-status",
      "/api/quote-preview",
      "/api/analytics",
      "/api/chat",
    ],
    region: process.env.VERCEL_REGION || "local-node",
    runtime: process.version,
    timestamp: new Date().toISOString(),
  });
}
