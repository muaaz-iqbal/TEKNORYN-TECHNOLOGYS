> Current enquiry release: see [ENQUIRIES-LAUNCH.md](ENQUIRIES-LAUNCH.md) and [STATUS.md](STATUS.md). Verified enquiries/private text chat and direct owner administration are now implemented with an explicit tested deployment gate. Older project/group/storage roadmap sections below remain future design, not live capabilities.

# SEO, deployment, operations, and launch checklist

## SEO implemented

- Next.js static export: meaningful public text exists in exported HTML; it does not depend on a crawler executing the browser app.
- Descriptive titles/descriptions, one H1 per route, semantic sections, internal service/work/article/founder links, useful 404, server-rendered breadcrumbs on detail routes.
- Canonical/OG/Twitter URLs, Organization, Person, Service, Article, and service BreadcrumbList structured data are generated only with a valid configured production HTTPS origin. No invented awards, reviews, prices, addresses, social identities, or contact points.
- `NEXT_PUBLIC_SITE_URL` unset → all routes noindex, robots disallows crawling, sitemap has no entries. This avoids indexing an accidental preview domain. Do not replace it with a fake domain.
- Once the real domain is approved, rebuild with it to emit canonical metadata and the public sitemap. `/portal`, `/admin`, and `/start-project` always noindex and never enter the sitemap. Future private account/chat/file routes must do the same.
- No third-party fonts, advertising, or analytics. Account routes now use Firebase Auth network requests, with optional configured App Check; public marketing pages do not initialize Auth. No hreflang: only an English version exists. Urdu translation and RTL QA are future work.
- Concept projects explicitly disclosed; original planning articles do not claim client outcomes. Human content/service review required before launch. No ranking, indexing, Knowledge Panel, or traffic guarantee.

## Domain and Search Console — founder action after approval

1. Approve the production hostname; configure DNS and Firebase custom-domain HTTPS through the actual owner account. Preview remains a preview until this is done.
2. Configure `NEXT_PUBLIC_SITE_URL=https://your-approved-domain` in the build environment. Set approved official email separately. Never put backend secrets in the frontend build environment.
3. Rebuild, inspect exported canonical URLs, public HTML, OG image, robots and sitemap. Confirm private routes remain noindex. Validate structured data with Google's Rich Results Test and Schema.org validator. Not every valid type produces a rich result.
4. Verify domain ownership in Google Search Console (prefer DNS verification). Submit `/sitemap.xml` after deployment. Inspect representative public URLs and address crawl errors and duplicate canonicals.
5. Check Page Indexing reports; **do not claim indexing until Search Console verifies it**. Check Core Web Vitals field data when enough traffic exists; use lab testing in the meantime.
6. Ongoing: publish only reviewed, original useful work, maintain links, monitor real queries/errors, and remove or redirect genuinely retired pages. No mass city/keyword pages.

## Static Firebase Hosting deployment (not executed)

Prerequisites: owner-approved project/plan, approved service availability/copy and policies, final domain/contact, CLI installed and authenticated out of band. Use **Firebase Hosting**, not App Hosting. Do not connect billing or enable paid products automatically.

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npm run test:export
# Serve out/ locally; run browser tests against it (see README).
# After owner approval, supply the real project ID through the CLI, not a guessed value.
firebase deploy --only hosting --project "$APPROVED_FIREBASE_PROJECT_ID"
```

The `firebase.json` hosting target uses `out/`, real files, clean paths, trailing slashes, and a proper 404. No SPA catch-all masking missing pages. Hosting headers include CSP, referrer/permissions protections, MIME sniffing protection, and private-route noindex. Test headers on actual Hosting before launch. Arena's simple static preview does **not** apply Firebase headers.

Only deploy hosting for Phase 1. Deploy the deny-all database baseline only to an explicitly selected NEW/staging project after review; never overwrite a live application's existing rules blindly. No `.firebaserc` binds the code to a guessed project.

## Cost and quota controls

| Component                             | Current state  | Planning estimate / limit                                                                                                         |
| ------------------------------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Local development and static build    | Working        | No provider spend initiated                                                                                                       |
| Firebase Hosting                      | Not deployed   | Potentially $0 within Spark limits; verify current project limits and traffic, no unlimited availability promise                  |
| Auth / Firestore / RTDB               | Not configured | No requests or spend from this app today; future Spark quotas constrain usage, product/feature limits apply                       |
| Firebase Cloud Storage / Functions    | Not used       | Do not enable as a “free” default; Blaze/billing implications need approval                                                       |
| ImgBB                                 | Not integrated | Account/terms/rate limits need review; not private storage, no cost guarantee                                                     |
| HF private buckets / backend / Spaces | Not configured | Pricing/quota/privacy/reliability review required; no reliable monthly estimate until a real plan and expected usage are approved |
| Domain and email                      | Not configured | External costs vary by provider; require founder approval                                                                         |
| AI / payment processing               | Disabled       | No API usage now; later usage/processing fees require approved budgets and eligible provider                                      |

No recurring service was purchased. Keep future listeners paginated/project-scoped, detach them on navigation, monitor Firebase usage, set application-level quotas, and provide quota-exceeded states. Billing alerts are not hard spending caps; Spark quotas can stop service. Recheck official product pricing immediately before deploy.

## Backup and restore

Phase 1: Git tracks source/config/docs/source logos. `package-lock.json` reproduces dependencies; `out/` is generated, not committed. To restore, recover the branch at a known revision, configure approved public build values, `npm ci && npm run build`, run checks, review, deploy to staging first. Never back up secrets in Git.

Future data: agree retention and recovery-point objectives; export data with an approved trusted process, encrypt backups separately, restrict access, test restores into an isolated project, and reconcile Firebase metadata with provider objects. HF buckets are mutable/non-versioned: keep an independent authorized backup. Do not assume managed Firestore export is available on Spark; verify requirements/cost or design a reviewed quota-aware Admin SDK export. No automated backup is implemented for a nonexistent live database.

## Manual launch QA still required

- Review approved service offerings, biography and optional portrait; configure contact; finalize legal drafts.
- Real Chrome, Edge, Firefox, Safari, Android and iOS device tests; keyboard-only, screen reader, zoom and reduced-motion review.
- Test slow/offline networks, blocked browser storage, invalid/corrupted drafts, static-host 404 behavior and cached asset updates.
- Lighthouse/lab Core Web Vitals, performance budgets, layout-shift checks, and hosting security headers under the actual domain. No Lighthouse score or WCAG certification is claimed.
- Complete the remaining application phases and integration/rules tests before enabling sign-in, uploads, project data, admin operations, chat, AI, or payments.
