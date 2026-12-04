# Vercel Serverless Backend + Firebase Hosting (`teknoryn.web.app`) Hybrid Guide

## Live Production Topology

- **Primary Public Domain (User-Facing & SEO Canonical):** `https://teknoryn.web.app` (Firebase Hosting Global CDN)
- **Live Vercel Serverless API Project:**
  - **Team:** `MIAI` (`team_GDEIFqQBwFNUrAKOgFw8dgua`)
  - **Project Name:** `teknoryn-api` (`prj_EJEjZAS8tNoxQRQYsCqpbROwHL6A`)
  - **Production Domain:** `https://teknoryn-api.vercel.app`
  - **Fluid Compute Region:** `iad1` (3 Node.js serverless endpoints promoted to Production)
  - **Root Visitor Behavior:** Opening `https://teknoryn-api.vercel.app/` immediately redirects visitors to `https://teknoryn.web.app/` with `X-Robots-Tag: noindex, nofollow` and `Link: <https://teknoryn.web.app/>; rel="canonical"` so Google only indexes `https://teknoryn.web.app`.

---

## Live Vercel Serverless Endpoints

1. **`GET https://teknoryn-api.vercel.app/api/health`** — Runtime health, Node version, region (`iad1`), and canonical domain verification.
2. **`GET https://teknoryn-api.vercel.app/api/seo-status`** — Returns Mizanora-style XML sitemaps, feeds, and Founder **Muaaz Iqbal** entity URLs.
3. **`GET` / `POST https://teknoryn-api.vercel.app/api/quote-preview`** — Fast regional starting-price and 10% first-project discount calculator (`PKR`, `AED`, `SAR`, `GBP`, `USD`).

Both `firebase.json` (`connect-src` CSP) and `src/lib/vercel-api.ts` (`DEFAULT_VERCEL_API_ORIGIN`) are pre-configured for `https://teknoryn-api.vercel.app`, so the Admin Control Center (`/admin/` → **Cloud** tab) connects to your live Vercel backend automatically.

---

## Optional: Auto-Sync GitHub (`muaaz-iqbal`) to Vercel

Currently your Vercel account's GitHub Login Connection is linked to `muaaziqbalvip`. If you also want automatic Git pushes from `muaaz-iqbal/TEKNORYN-TECHNOLOGYS` to trigger Vercel updates:

1. Open **Vercel Dashboard → Account Settings → Login Connections**.
2. Connect/authorize GitHub user **`muaaz-iqbal`** (or install the Vercel GitHub App on `muaaz-iqbal/TEKNORYN-TECHNOLOGYS`).
3. In Vercel project **`teknoryn-api` → Settings → Git**, connect `muaaz-iqbal/TEKNORYN-TECHNOLOGYS`.

---

## Google Search Console (Mizanora-Style Sitemaps on `teknoryn.web.app`)

Once deployed to Firebase Hosting (`https://teknoryn.web.app`), open **Google Search Console → Sitemaps** for `https://teknoryn.web.app/` and submit:

- `sitemap-index.xml`
- `sitemap.xml`
- `sitemaps/founder.xml` _(indexes Founder Muaaz Iqbal's profile + formal & portrait photos in Google Images)_
- `sitemaps/services.xml`
- `sitemaps/insights.xml`
