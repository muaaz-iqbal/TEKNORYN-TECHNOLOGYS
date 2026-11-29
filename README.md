<div align="center">
  <img src="public/brand/wordmark.webp" alt="TEKNORYN TECHNOLOGIES" width="300" />
  <h1>Build Intelligent. Solve Better.</h1>
  <p>Thoughtful digital experiences. Clear scope. Human-led technology.</p>
  <p><strong>Next.js 16 · React 19 · TypeScript · Firebase Auth · Static Hosting</strong></p>
  <p>
    <a href="#start-locally">Quick start</a> ·
    <a href="docs/DEPLOYMENT.md">Go live step by step</a> ·
    <a href="docs/OWNER-UID.md">Owner UID guide</a> ·
    <a href="docs/STATUS.md">Delivery status</a>
  </p>
</div>

![Actual TEKNORYN homepage screenshot: original brand, dimensional interface concept, and scoped services](docs/previews/home.webp)

> **An honest foundation, not a pretend finished platform.** Public website + local project brief + real Firebase Auth integration are implemented. Production Hosting, provider/domain verification, durable projects/chat, private uploads, payment operations, AI and custom email delivery are **not live**. [See exactly what is verified →](docs/STATUS.md)

## Designed with intention

A responsive website for **TEKNORYN TECHNOLOGIES**, founded by **Muaaz Iqbal**, serving Pakistan and international enquiries. The supplied dimensional T and wordmark stay intact. Navy, electric blue and cyan; considered spacing, useful content and restrained depth—not a wall of glowing effects.

- **Original visuals:** custom HTML/CSS product concepts plus AI-generated abstract ribbon/layer artwork. Decorative illustrations are not client work, office photos or proof of delivery.
- **Visible, controllable motion:** gently drifting artwork, floating interface annotations, a process-line highlight and a slow orbital detail. Pause/play control, live OS reduced-motion support and no-JavaScript motion fallback. No fake users, reviews, live traffic or trust counters.
- **A small interactive design study:** switch between Clarity, Structure and Care using keyboard-accessible controls.
- **Lightweight by design:** responsive 720/1440px WebP artwork, lazy-loaded secondary images, no video autoplay or animation library. Four artwork derivatives total approximately **75 KiB**; phones request the smaller versions.
- **Accessible foundations:** semantic headings, visible focus, mobile navigation, real error/loading/empty states and automated axe checks. Automated checks are not a complete accessibility certification.

![Actual interactive design-study section with abstract layered artwork and principle controls](docs/previews/craft.webp)

## What works—and what does not

| Area               | Current reality                                                                                                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Public website     | Homepage, 13 service detail pages, company/founder/process/contact/FAQ pages, 2 original planning articles, policy drafts                                                |
| Work gallery       | Search/filter + 3 clearly labelled original **concepts**, not client case studies                                                                                        |
| Project brief      | Four-step local validation, optional local save/load/clear, explicit PKR/USD, NDA request and **NOT-SUBMITTED** JSON download; nothing is emailed/submitted/uploaded     |
| Accounts           | Real Firebase email/password + Google popup SDK integration, verification/reset requests, session-only auth, profile name, sign-out; live provider checks still required |
| Admin identity     | Verified email + trusted boolean `admin: true` claim; no browser self-promotion, fabricated data or operational CRUD                                                     |
| SEO                | Pre-rendered public HTML (visible without JavaScript), metadata, conditional canonicals/social/schema/sitemap; private routes noindex; no ranking guarantee              |
| Database/storage   | Firestore/RTDB deny-all baseline; no app data reads/writes; upload adapter deliberately unavailable                                                                      |
| Payments/AI/mail   | Not live. No invented banking, paid model calls, welcome-email success or payment confirmation                                                                           |
| Hosting automation | Quality-check YAML + manual main-only service-account JSON-secret Hosting deploy YAML; secret/IAM/environment setup and live verification remain owner actions           |

Legal pages are **review-required drafts**, not legal advice. Community and analytics stay off.

## Start locally

**Requirements:** Node.js **22.17+** (Node 22 recommended), npm. Python 3 is optional for serving the export.

```sh
npm ci
test -f .env.local || cp .env.example .env.local
npm run dev
```

Open the displayed address. The dev server binds to `0.0.0.0`, supports Arena preview origins, and makes no browser calls to a localhost-only backend. Public pages work without Firebase config. The portal explains when config is missing rather than pretending to authenticate.

### Configure only what you need

| Variable                                 | Purpose                                                                                                                                              |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                   | Approved HTTPS production origin, no trailing slash. **Leave blank for preview:** noindex, blocked robots, empty sitemap. Rebuild after changing it. |
| `NEXT_PUBLIC_BUSINESS_EMAIL`             | Optional owner-confirmed contact. Mailto only—not automated mail delivery. Currently unconfirmed.                                                    |
| `NEXT_PUBLIC_FIREBASE_API_KEY`           | Firebase web app's public `apiKey`                                                                                                                   |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`       | Firebase web app's `authDomain`                                                                                                                      |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID`        | Firebase project ID                                                                                                                                  |
| `NEXT_PUBLIC_FIREBASE_APP_ID`            | Firebase web `appId`                                                                                                                                 |
| `NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY` | Optional, only after real domain registration/testing. Not configured/enforced by default.                                                           |

Find the four Auth identifiers in Firebase Console → Project settings → Your apps → web config. They are intentionally public browser identifiers, **not** admin credentials. New build environments must configure them themselves; `.env.local` is ignored. Static Next.js embeds `NEXT_PUBLIC_*` at **build time**, not at Hosting runtime.

Never place ImgBB/HF/SMTP/AI keys, service-account JSON, refresh tokens or passwords in `NEXT_PUBLIC_*`, Git, a public document, or chat. A future backend requires a separate approved secret store. `NEXT_PUBLIC_FIREBASE_DATABASE_URL` is reserved and not consumed yet.

## Verify the production export

```sh
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npm run test:export
npm audit --audit-level=moderate
```

Serve the resulting `out/` in one terminal:

```sh
python3 -m http.server 3100 --bind 0.0.0.0 --directory out
```

Then test in another terminal:

```sh
TEST_BASE_URL=http://127.0.0.1:3100 npm run test:e2e
```

The provided runner uses npm-distributed Chromium/runtime libraries for this Linux x64 sandbox, avoiding a separate browser CDN download. Other supported OS/CI environments can install Playwright Chromium and use `npx playwright test` with the same base URL. `CHROMIUM_PATH` overrides the executable. Browser sandbox flags are test-only, not website settings. Serve `out/`; do not use `next start` for this static-export app.

**Current local QA:** 27 unit tests + 19 Chromium browser tests passed, plus build/export, typecheck, lint, formatting and automated accessibility checks. Auth tests use **explicit network fixtures**, not real Firebase users/emails. Remote rules, live Google OAuth, email delivery, service-account IAM/key validity and actual Hosting headers remain unverified. [Full boundary →](docs/STATUS.md)

## Go live without guessing

### Recommended order

1. **Enable and test Auth:** [Firebase Console/provider/email guide](docs/FIREBASE-SETUP.md).
2. **Publish a reviewed static release:** [Detailed local + GitHub Hosting guide](docs/DEPLOYMENT.md).
3. **Find and independently verify your UID:** [Owner/admin walkthrough](docs/OWNER-UID.md).
4. **Complete real-host smoke checks:** OAuth, verification/reset links, CSP, direct routes and indexing metadata.
5. Only then consider the next backend phase: membership/rules/emulator tests before durable private data.

### Included GitHub workflow YAML

| File                                                                               | Behavior                                                                                                                                                       |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`.github/workflows/ci.yml`](.github/workflows/ci.yml)                             | PR/main/manual quality checks, fake public test identifiers, no deploy/cloud credentials                                                                       |
| [`.github/workflows/firebase-hosting.yml`](.github/workflows/firebase-hosting.yml) | **Manual**, `main` only, typed project confirmation, protected `firebase-production` environment, service-account JSON Actions secret, Hosting-only deployment |

These files do not configure GitHub reviewers or Google IAM by themselves. Follow the guide to set them up; never weaken trust restrictions or add broad Owner/Editor rights to CI. Store the full service-account key JSON in the **`FIREBASE_SERVICE_ACCOUNT_JSON` Actions Secret**, never an Actions variable, source file or chat. WIF variables and `FIREBASE_TOKEN` are not used. This requested private-key path is not keyless; protect/rotate the key. A passed build/skipped deploy is not a successful release.

**Public config saved as Secrets?** The deploy workflow now reads each explicitly supported `NEXT_PUBLIC_*` name from Variables first, then a same-name Secret if the Variable is empty. These browser values remain **public in the built site** regardless of storage location. A nonempty but stale Variable wins over a corrected Secret—update/remove the duplicate. The private `FIREBASE_SERVICE_ACCOUNT_JSON` remains **Secret-only**, step-scoped and never bundled. The validation step reports names plus `set` / `not set`, not values. If a name is missing in both places, it still fails closed.

**Fix for the earlier deploy errors:** this workflow no longer requires a WIF provider or one hardcoded service-account name. `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` must be a hostname only (normally `teknoryn.firebaseapp.com`); the generated Hosting config keeps CSP synchronized with the validated hostname. Custom hosts still require actual Firebase OAuth-helper configuration. [Exact setup and troubleshooting →](docs/DEPLOYMENT.md)

For an approved local release, after authenticating through the normal Firebase CLI browser flow:

```sh
node --env-file=.env.local scripts/prepare-hosting-config.mjs
npx --yes firebase-tools@15.37.0 deploy --only hosting --project teknoryn --config .firebase-hosting.generated.json
```

**Never blindly run broad `firebase deploy`.** Current database rules deny all; do not overwrite live database rules without review. No billing upgrade, paid resource, SQL trial, Extension install or deployment has been performed by the agent.

## Project map

```text
src/app/                  Static routes, layout, metadata, sitemap, robots
src/components/           Shared brand/UI, concept illustrations, responsive artwork
src/features/account/     Real Firebase Auth observer/actions and own-user identity
src/features/experience/  Motion preference/control and interactive design study
src/lib/firebase/         Lazy browser init, config/error/strict-claim policies
src/lib/intake.ts         Local brief validation and export
src/lib/providers/        Explicit disabled storage adapter, future contracts
src/lib/email/            Escaped welcome template—not a mail sender
public/brand/             Optimized supplied brand assets
public/art/               Responsive generated decorative WebP derivatives
assets/source/            Supplied source logos
assets/generated/         Original generated artwork + provenance notes
firebase/                 Deny-all baseline database rules and future indexes
.github/workflows/        Read-only CI + manual JSON-secret Hosting deploy
scripts/                  Export/config checks, browser runner, local admin bootstrap
tests/                    Units + production-export browser flows
docs/                     Setup, security, design, launch and honest delivery status
```

## Documentation library

| Guide                                                  | Use it for                                                                                                   |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| [Owner launch & GitHub deployment](docs/DEPLOYMENT.md) | Step-by-step JSON secret setup, IAM boundaries, public variables/Auth CSP, release/rollback, troubleshooting |
| [Owner UID & admin](docs/OWNER-UID.md)                 | Find/verify UID, local ADC, dry-run, explicit grant/revoke, partial-failure handling                         |
| [Firebase setup](docs/FIREBASE-SETUP.md)               | Providers, email templates, Spark/AI/SQL/Genkit cost and implementation boundaries                           |
| [Current delivery report](docs/STATUS.md)              | Verified tests and what is still blocked                                                                     |
| [Data & security](docs/DATA-AND-SECURITY.md)           | Future membership model, rules and trusted backend gates                                                     |
| [Storage/provider plan](docs/STORAGE-AND-PROVIDERS.md) | Public/private upload boundary and disabled integration                                                      |
| [SEO & launch](docs/SEO-AND-LAUNCH.md)                 | Metadata, costs, backups and launch review                                                                   |
| [Design foundation](docs/DESIGN-SYSTEM.md)             | Original brand, accessibility and visual constraints                                                         |
| [Phase 0 audit](docs/PHASE-0-AUDIT.md)                 | Original roadmap and implementation gates                                                                    |

## Important operating notes

- **Contact address is unresolved.** The supplied spelling `MEZANORA.MARKET@GMAL.COM` has not been silently changed to a Gmail address. Confirm before publishing/sender setup.
- **Local briefs are unencrypted device storage only when Save is clicked.** Avoid secrets/shared devices, clear drafts and inspect JSON before sharing. Nothing is automatically transmitted.
- **An admin UID is not authorization.** Only a trusted reviewed role assignment can set a custom claim; a backend must still enforce every privileged operation.
- **Spark-first is not unlimited free.** Check current plan/quotas; no paid resources without explicit approval. See the setup guide before AI/SQL/email decisions.
- **PR merge ≠ Arena session badge.** PR #1 was confirmed merged on 29 November 2026. A stale active session label does not undo that merge; refresh/reopen or contact Arena support.
- **Dependencies:** Firebase 12.10.0 + narrowly scoped app/compat overrides retain Node 22 compatibility; patched gRPC override addresses the prior advisory. Review them together; do not `npm audit fix --force` into an incompatible SDK. Admin SDK is a dev-only owner tool, never imported into browser code.

---

<div align="center">
  <strong>Clear conversations. Thoughtful engineering. No invented proof.</strong><br/>
  <sub>TEKNORYN TECHNOLOGIES · Public website and account foundation · Work continues in reviewed, deployable phases.</sub>
</div>
