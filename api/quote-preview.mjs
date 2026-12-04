const ALLOWED_ORIGINS = new Set([
  "https://teknoryn.web.app",
  "https://teknoryn.firebaseapp.com",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
]);

const BASE_USD = {
  website: 150,
  business: 350,
  ecommerce: 550,
  chatbot: 400,
  android: 800,
  webapp: 1100,
  mvp: 1100,
  bugfix: 60,
};

const REGION_MULTIPLIER = {
  PK: { currency: "PKR", rate: 285, factor: 0.35, round: 500 },
  AE: { currency: "AED", rate: 3.67, factor: 0.9, round: 25 },
  SA: { currency: "SAR", rate: 3.75, factor: 0.9, round: 25 },
  GB: { currency: "GBP", rate: 0.79, factor: 1.0, round: 5 },
  US: { currency: "USD", rate: 1, factor: 1.0, round: 5 },
  INT: { currency: "USD", rate: 1, factor: 1.0, round: 5 },
};

export default function handler(req, res) {
  const origin = req.headers?.origin || "";
  const allowed =
    origin &&
    (ALLOWED_ORIGINS.has(origin) ||
      origin.endsWith(".vercel.app") ||
      origin.endsWith(".e2b.app"))
      ? origin
      : "https://teknoryn.web.app";
  res.setHeader("Access-Control-Allow-Origin", allowed);
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  const params = req.method === "POST" ? req.body || {} : req.query || {};
  const serviceKey = String(params.service || "website").toLowerCase();
  const regionKey = String(params.region || "PK").toUpperCase();

  const usdBase = BASE_USD[serviceKey] ?? BASE_USD.website;
  const reg = REGION_MULTIPLIER[regionKey] ?? REGION_MULTIPLIER.INT;
  const raw = Math.max(
    reg.round,
    Math.round((usdBase * reg.factor * reg.rate) / reg.round) * reg.round,
  );
  const discounted = Math.max(
    reg.round,
    Math.round((raw * 0.9) / reg.round) * reg.round,
  );

  return res.status(200).json({
    ok: true,
    canonicalDomain: "https://teknoryn.web.app",
    service: serviceKey,
    region: regionKey,
    currency: reg.currency,
    standardEstimate: raw,
    firstProjectEstimate: discounted,
    discountPercent: 10,
    note: "Planning estimate only — written TEKNORYN proposal fixes exact scope & currency.",
  });
}
