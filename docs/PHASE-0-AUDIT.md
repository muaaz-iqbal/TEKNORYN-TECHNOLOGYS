# Phase 0 — repository audit and implementation decision

Audit date: 2026-11-29. Branch: `arena/56907ca2-teknoryn-technologys`.
Base: `28b8e8cc2f31b2ec63c9a8efb20b877b3aa5bb7c`.

## Findings before implementation

| Area                       | Finding                                                                                                                                                          |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework                  | None. Repository contained a single 22-byte README and Git metadata.                                                                                             |
| Package manager / lockfile | None. Selected npm and committed a lockfile.                                                                                                                     |
| Routes / existing features | No application, routes, API, tests, or deploy config to preserve.                                                                                                |
| Firebase                   | No SDK, configuration, project alias, rules, credentials, or known project plan. Spark is a target, not an observed account setting.                             |
| Environment                | No environment files in the initial checkout. No credential values requested or copied.                                                                          |
| Assets                     | Ten founder-supplied PNG files in the attachment directory; no assets in the original repo.                                                                      |
| Biography                  | Only name, company founder role, market, and working approach are treated as approved. External search results were not silently imported into the founder page. |
| Accounts / integrations    | No verified Firebase project, ImgBB account, private HF bucket/backend, email provider, AI provider, payment setup, or production domain.                        |

## Brand asset inventory

| Attachment   | Dimensions | Content / selected use                                               |
| ------------ | ---------- | -------------------------------------------------------------------- |
| image-1.png  | 280×268    | Light app icon variant; available source                             |
| image-2.png  | 273×280    | Dark app icon → favicon + 192px app icon                             |
| image-3.png  | 288×266    | Transparent dimensional T → optimized T asset                        |
| image-4.png  | 1536×1024  | Full company identity → 1200×630 social image                        |
| image-5.png  | 1536×1024  | Supplied brand composition; not presented as a separate client asset |
| image-6.png  | 1536×376   | Supplied banner; available source                                    |
| image-7.png  | 1536×1024  | Supplied identity sheet; available source                            |
| image-8.png  | 1536×1024  | Supplied identity sheet; available source                            |
| image-9.png  | 1774×887   | Supplied banner and icon composition; available source               |
| image-10.png | 1536×337   | Transparent approved wordmark → header/footer WebP                   |

Used source PNGs are preserved under `assets/source/`, with optimized derivatives under `public/brand/`. Other attachments are not needed in the build. No replacement logo was drawn. Portfolio interface artwork is original HTML/CSS concept illustration, not scraped project screenshots or claimed client work.

## Safest low-budget architecture

1. **Next.js App Router + React/TypeScript, `output: 'export'`.** Pre-render useful public content. Deploy `out/` to static Firebase Hosting, not Firebase App Hosting. No Node runtime or paid Functions needed for Phase 1.
2. **Local editable content** is the deliberate Phase 1 source of truth. Future Firestore content publishing needs a reviewed build/redeploy flow for static SEO pages; it is not implemented CMS behavior today.
3. **Phase 2:** modular Firebase Authentication, Firestore, RTDB, App Check where supported. Configure independent staging resources, then emulator-tested least-privilege rules. No Firebase SDK is currently initialized.
4. **Phase 4:** protected backend for ImgBB public media and private HF bucket file handling. Never ship provider tokens in a static bundle. Choose a backend only after privacy, reliability, quotas, authentication, and price review. A free sleeping Space is not a production availability guarantee.
5. **No paid resources created.** Cloud Storage and Cloud Functions are not part of this Spark-first phase. A bucket, Space, service account, billing account, or subscription must not be created without approval.

## Official documentation checked

Live pages retrieved on the audit date:

- [Firebase plans](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans): Spark requires no payment information; usage and feature limitations still apply. The page gives Firestore examples of 50,000 reads and 20,000 writes/day; check product-specific limits again before deployment.
- [Cloud Storage billing requirements](https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024): Cloud Storage requires Blaze even for default buckets. Spark is not a viable Cloud Storage upload plan.
- [ImgBB API](https://api.imgbb.com/): image upload, up to 32MB; prefer POST/multipart for local files. Product policy will use a lower configurable cap. Public media only.
- [HF Storage Buckets](https://huggingface.co/docs/hub/storage-buckets): mutable, non-versioned, public/private storage. Persistent data requires separate backups.
- [HF S3 compatibility](https://huggingface.co/docs/hub/storage-buckets-s3): official gateway, namespace-scoped endpoint and generated S3 credentials; do not assume an arbitrary S3 feature is supported. No signed URL feature is relied upon here.
- [Spaces disk](https://huggingface.co/docs/hub/spaces-storage): local disk is ephemeral; attach buckets for persistence.
- [HF storage pricing](https://huggingface.co/storage): pricing page retrieved, but machine-readable extraction was not sufficient for a reliable quote. No free/private allowance or monthly price is asserted.
- [Google helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) and [spam policies](https://developers.google.com/search/docs/essentials/spam-policies): original, useful pages; no fabricated outcomes or scaled thin SEO pages.

The backend/provider implementation is deliberately deferred, not inferred from names like “S3-like.” Recheck current API limitations, terms, private-data suitability, quotas, and actual account billing before integration.

## Phased checklist and gates

- [x] **0:** initial audit, asset inventory, source verification, architecture and risk plan.
- [x] **1:** pre-rendered public routes, responsive brand foundation, concept gallery, honest contact/pricing states, local brief builder, policies, SEO generation, checks.
- [ ] **1 launch gate:** founder content/service approval, official contact, production domain, legal review, real-device/browser review. This gate blocks public commercial launch, not local preview.
- [ ] **2 (partially implemented):** Auth/verification/reset/sign-out UI and SDK, optional App Check initialization, and trusted local claims tool now exist. Console/provider/live checks, schema implementation, RTDB presence and emulator-tested rules still block completion; see `FIREBASE-SETUP.md`.
- [ ] **3:** authenticated durable intake, reference generation after successful write, projects, milestones, notifications, export/deletion requests.
- [ ] **4:** backend trust boundary, real ImgBB/HF adapters, MIME/signature validation, membership checks, quotas, scanning policy, progress/cancel/retry, durable Firestore chat, ephemeral RTDB typing/presence.
- [ ] **5:** functional admin workflows, internal-note separation, immutable audit trail, reviewed CMS draft/publish, permissions.
- [ ] **6:** quote acceptance/change/rejection, PKR/USD snapshots, invoices, configured manual payment instructions/proof and human confirmation.
- [ ] **7:** provider-agnostic AI tools, permissioned tasks, consent, budgets, human approvals, evaluations.
- [ ] **8:** optional community remains OFF until moderation, reporting, blocking, privacy, and opt-in controls pass review.
- [ ] **9:** full auth/rules/storage/chat/payment/admin integration tests, real-browser QA, performance audits, disaster recovery drill, approved deployment.

Before every gate: run the applicable tests, record what is working/unconfigured/blocked, and review operating costs. Do not call a fail-closed stub a live integration.
