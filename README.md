# TEKNORYN TECHNOLOGIES

**Build Intelligent. Solve Better.**

Founder: Muaaz Iqbal. Initial market: Pakistan + international.

A working Next.js / React / TypeScript static website foundation using the founder's supplied brand assets. **Phase 0/1 is built, and Phase 2 now includes a real Firebase Auth account foundation**. This is not the entire nine-phase client platform. Real integrations are not silently simulated.

## Run locally

Requirements: Node.js 22.17+ (Node 22 recommended), npm.

```sh
npm ci
test -f .env.local || cp .env.example .env.local
npm run dev
```

Open the displayed port. The server binds to `0.0.0.0` and allows Arena's `*.e2b.app` preview hosts plus local development origins. The browser has no localhost API dependencies. No credentials are required to explore the public site. Account features use the four browser config values in `.env.local`; the current session is configured from the founder-supplied web app identifiers. See the [step-by-step Firebase setup guide](docs/FIREBASE-SETUP.md).

### Build and verify

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:export
npm audit
```

Static files are exported to `out/`. To test **the production export**, start a separate static server:

```sh
python3 -m http.server 3100 --bind 0.0.0.0 --directory out
# In another terminal:
TEST_BASE_URL=http://127.0.0.1:3100 npm run test:e2e
```

`npm run test:e2e` uses an npm-distributed headless Chromium and extracts its runtime libraries into temporary storage for this restricted Linux x64 sandbox. It does not download a browser from an unapproved CDN. Other operating systems/CI can use installed Playwright browsers directly with `npx playwright test` (install the matching browser/dependencies first). `CHROMIUM_PATH` can override the executable. It defaults to port 3000 unless `TEST_BASE_URL` is set. No dev/test browser sandbox flags affect the built website.

`npm run format` / `npm run format:check` manage source formatting. Generated outputs and dependency directories are ignored.

## Working features

- Branded responsive homepage, services catalogue + 13 scoped detail pages.
- About, minimal approved founder profile, process, contact and FAQ pages.
- Searchable/filterable gallery + 3 **concept** detail pages; original HTML/CSS interface studies, not client claims.
- Explicit PKR/USD proposal selector without invented prices, exchange rates, or payment accounts.
- Two original planning articles and 9 clearly marked legal-review-required policy drafts.
- Four-step **local** project brief: native validation, redacted context, explicit currency, NDA request, review, optional local save/load/clear, JSON download. No submit, upload, email, backend write, or reference ID is claimed.
- Real Firebase email/password signup/signin, Google popup integration, verification/reset requests, session-only persistence, display-name settings and sign-out. Console setup and live provider checks remain.
- Branded account welcome and a verified-email/custom-claim admin identity gate. No fake project data, self-assigned roles, or claim that operational admin tools are ready.
- Pre-rendered public HTML, unique metadata, conditional canonical/OG/schema/sitemap generation, private-route noindex, useful 404, supplied app/favicon assets.
- Unit tests, static export link/heading checks, browser flow and axe accessibility tests.

## Not configured / not implemented

Firebase Authentication integration is implemented but provider enablement/authorized hosts/live OAuth and email checks require the owner. Optional App Check initialization is implemented but not configured or enforced. Firestore/RTDB access, live enquiries, actual project membership authorization, project dashboards, chat, uploads, scanning, admin CRUD/CMS, quotes/invoices, payment verification, AI agents, community, custom welcome/notification emails, external monitoring/backups, production hosting/domain, and Google Search Console verification/indexing are **not live**. The storage adapter is deliberately disabled; database rules deny all client requests. They are scaffolds, not completed integrations.

## Configuration and privacy

`.env.example` contains names and blank placeholders only. Do not paste secrets into chat or Git. Put provider credentials in a future trusted backend's secret store—not `NEXT_PUBLIC_*`, browser storage, a public Firestore document, or URL parameters.

- `NEXT_PUBLIC_SITE_URL`: real approved HTTPS origin only. Unset keeps preview noindex, blocks robots, and omits canonical URLs and sitemap entries. Rebuild after changing it. No placeholder production domain is shipped.
- `NEXT_PUBLIC_BUSINESS_EMAIL`: founder-approved official contact only; enables a mailto link, not automated email delivery.
- Firebase browser IDs now initialize Auth only on account routes. The web API identifier is intentionally public in a browser bundle; it is not an admin/provider secret. Provider tokens remain backend-only unused placeholders. No Cloud Storage or Analytics module is imported, and there is no paid Functions setup.
- Local draft data is unencrypted in the visitor's browser **only when Save is clicked**. Never include secrets; avoid shared devices, clear drafts, and inspect exports before sharing. Nothing is automatically transmitted to TEKNORYN.

## Structure

```text
src/app/                 Next.js static routes, metadata, sitemap, robots
src/components/          Shared brand/UI and interactive feature components
src/lib/content.ts       Reviewed local public catalogue/content (Phase 1 source)
src/lib/intake.ts        Local brief types, parsing and validation
src/lib/providers/       Provider contract and explicit disabled storage adapter
src/lib/firebase/        Browser initialization, config validation, error/claim policies
src/features/account/    Auth observer, real account actions and branded workspace
src/lib/email/           Escaped welcome template renderer (not a mail sender)
public/brand/            Optimized derivatives of supplied logos
assets/source/           Original supplied files used by this build
firebase/                Deny-all baseline rules, empty future indexes
scripts/                 Export verification and sandbox browser runner
tests/                   Unit and browser tests
docs/                    Audit, implementation gates, security, SEO and status
```

No existing app was migrated; the original repository had only this README. npm lockfile is the dependency source of truth. No commit/push/deploy is required to preserve Arena changes.

## Setup and deployment guides

- [Current Firebase Spark/Auth/Hosting/email/AI/SQL setup guide](docs/FIREBASE-SETUP.md)
- [Phase 0 audit and phased task checklist](docs/PHASE-0-AUDIT.md)
- [Firestore schema, RTDB boundary, Firebase/admin setup and access model](docs/DATA-AND-SECURITY.md)
- [Storage/backend/provider implementation plan and constraints](docs/STORAGE-AND-PROVIDERS.md)
- [SEO, Firebase Hosting deployment, costs, backups and launch review](docs/SEO-AND-LAUNCH.md)
- [Design foundation](docs/DESIGN-SYSTEM.md)
- [Current status and QA report](docs/STATUS.md)

**Deployment has not been executed.** `firebase.json` is configured for static Firebase Hosting, not App Hosting. Use `--only hosting` after founder approval. Do not blindly deploy the deny-all baseline over an existing live application. Do not upgrade to Blaze or create chargeable resources without explicit approval.

### Troubleshooting

| Symptom                                       | Explanation / next step                                                                                                     |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Search engines are blocked / sitemap is empty | Intentional with no production origin. Configure the approved URL, rebuild, inspect SEO output, then verify Search Console. |
| Contact email / WhatsApp absent               | Not configured; no invented contact is displayed.                                                                           |
| Portal/admin cannot sign in                   | Check browser env values, enable providers and exact authorized hosts; see `docs/FIREBASE-SETUP.md`.                        |
| Upload unavailable / `NOT_CONFIGURED`         | Backend/provider integration not implemented; do not put a token in frontend env to bypass it.                              |
| Saved draft unavailable                       | Browser storage may be blocked/cleared. No server copy exists; data remains in the active form until navigation.            |
| Dev HMR or clicks appear stalled              | Restart dev after changing `allowedDevOrigins`; use the matching hostname. Test production with `out/` on a separate port.  |
| Browser binary/CDN install fails              | Use the provided sandbox runner on Linux x64 or install browsers/dependencies in supported CI.                              |
| Static-host nested route is 404               | Serve the exported directory with index-file and trailing-slash support; do not use `next start` with static export.        |

## Essential founder inputs for the next gate

1. Confirm whether the intended support address is `mezanora.market@gmail.com`; the supplied spelling `MEZANORA.MARKET@GMAL.COM` is not silently corrected. Hosting project is `teknoryn`; approve the public launch/domain.
2. Approved extended founder biography/portrait/public links (optional—none will be scraped).
3. Confirmed launch-ready services and any approved PKR/USD starting rates.
4. Firebase browser configuration is supplied for this session; reconfigure it for new builds. Obtain the **verified admin UID only after the account exists**. A UID is an identifier, not a secret. Assign admin custom claims from a trusted environment; never accept a role from the browser.
5. Legal review and, later, approved storage/backend/provider accounts with credentials configured privately through secret stores.

## Dependency compatibility

Firebase browser SDK is pinned to 12.10.0 for the Node 22 build environment. Narrow `@firebase/app`/compat overrides keep it on the matching Node-compatible app runtime; the Admin SDK database-compat subtree is pinned for the same reason. The gRPC dependency is overridden to a patched compatible 1.14.x release. Review/upgrade these together, rerun Auth and future database tests, and recheck `npm audit`—do not force the latest Node-24-only runtime into the Node 22 build. Admin SDK is a dev dependency for the trusted local bootstrap only and is never imported by browser code.

Auth browser tests use explicit network fixtures, not production users/emails. Configure a test build with the four browser identifiers to run them; no admin/provider secrets are required. See the setup guide for exact verification limits.
