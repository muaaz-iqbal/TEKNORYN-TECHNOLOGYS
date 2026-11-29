# TEKNORYN TECHNOLOGIES — current status

Updated 2026-11-29. Branch: `arena/56907ca2-teknoryn-technologys`.

## Delivery scope

Phase 0/1 public site remains working. This iteration adds **Phase 2 Firebase Authentication foundation** and a detailed owner setup guide. It does not complete the entire client platform, data permissions, email automation, AI, or production launch.

**Start with [FIREBASE-SETUP.md](FIREBASE-SETUP.md)** for the exact console steps, Firebase Hosting deploy command, email/AI/SQL cost decisions and UID bootstrap process. The earlier Phase 1-only report is retained as `PHASE-1-STATUS.md` for history; its old “no Auth SDK” statements do not describe the current build.

## New functionality implemented

- Firebase modular browser SDK, lazily initialized on `/portal/` and `/admin/` only, consuming founder-supplied web configuration through ignored `.env.local`. No provider/admin secrets in browser configuration or Git. `.env.example` stays blank; new build environments must configure the identifiers themselves.
- Real SDK operations: email/password signup and signin, Google popup signin, email verification request, refresh of verification/ID-token claims, password reset, session-only persistence, display-name update and sign-out.
- Account loading, invalid credentials, provider-disabled, unauthorized hostname, network/quota/popup errors; generic account-existence-safe reset messaging. No successful operation is inferred from a failed provider request.
- Partial-signup handling: account creation remains acknowledged if a later profile/email operation fails. Failed email requests do not become an inbox-delivery claim. Verification resend cooldown is UX, not a substitute for Firebase abuse protection.
- Branded in-app welcome with current-user-only identity/status/UID. Future project/chat/notification capabilities are clearly unavailable, not fabricated records or working controls.
- Strict verified-email + boolean `admin: true` claim recognition on admin identity screen. User profile fields, localStorage, signup order and email spelling never assign admin. No privileged database data is fetched, even for a recognized claim.
- Trusted local Admin SDK bootstrap script, **dry-run by default**, with explicit matching UID confirmation before writes; preserves unrelated claims, checks enabled/verified target on grant, attempts token revocation and audit, and reports partial follow-up failures. It has **not** granted any real role. It is not a browser endpoint.
- Optional App Check initialization only when a site key is configured; no key supplied, no enforcement claimed.
- Escaped branded HTML/plain-text welcome template renderer. It is **not** a mail sender and has no automatically triggered welcome/notification delivery.
- `.firebaserc` selects the supplied `teknoryn` project. Static `out/` Hosting architecture retained. Hosting CSP now allowlists Auth/optional App Check endpoints and OAuth-compatible popup policy; actual hosting header validation is pending.
- README, privacy/cookie draft, security blueprint and current setup/status documentation updated.

## Verified this iteration

| Check                            | Result                                                                                                                                                                                                                       |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Production static build          | Pass with the supplied browser identifiers in local build environment                                                                                                                                                        |
| Static export checks             | 44 HTML documents, 1,802 local references; one H1/title/description, private-route noindex                                                                                                                                   |
| Unit tests                       | 20 pass: config validation, claim strictness, safe auth error mapping, template escaping, plus retained brief/storage/SEO tests                                                                                              |
| Browser tests                    | 16 pass against production static preview: 9 public/local-brief checks + 7 explicit Firebase network-fixture checks                                                                                                          |
| Auth fixture coverage            | Signup, verification request, profile update, sign-out, invalid signin, reset, reset-quota failure, partial signup/email failure, standard-user admin denial, strict admin claim recognition, mobile/automated accessibility |
| Accessibility/visual checks      | Automated axe A/AA-tagged checks pass on tested public/account layouts; desktop 1440px and mobile 390px signin screenshots reviewed                                                                                          |
| TypeScript / ESLint / formatting | Pass at final verification                                                                                                                                                                                                   |
| Dependency audit                 | 0 known vulnerabilities reported after compatible SDK pinning and patched gRPC override                                                                                                                                      |

### Important test boundary

Auth browser tests run the actual Firebase SDK against **explicitly intercepted test responses**. They create no real production user, send no email, grant no role and do not establish live provider, Google OAuth, deliverability, revocation, backend or database-rule correctness. They are clearly marked fixtures in test source. There is no mock-success mode in application code.

No Java executable is available here; Firestore/RTDB emulator/rules tests have not run. The repository's database rules stay deny-all. **Remote console rules, enabled providers, plan/quota state and actual email delivery have not been inspected or verified.** A client UI gate is not server authorization.

## Still blocked / not enabled

- Owner must enable Email/Password + Google providers, authorized hostnames and Auth templates, then run real-account/email/OAuth smoke checks.
- The supplied web config is not a CLI/Google Cloud login. No standard Firebase CLI login or local ADC credential file was found; no ADC path environment variable was set. Hosting deploy/admin grants are not possible with the public web key alone. No secrets are requested in chat.
- Official support email is **unconfirmed**: supplied `MEZANORA.MARKET@GMAL.COM`, possibly intended `mezanora.market@gmail.com`. Neither has been silently substituted/published. Confirm before setting public contact or sender settings.
- Real owner UID, trusted role grant, production domain/launch/legal approval remain pending.
- Durable intake/project IDs, Firestore project/member rules, RTDB presence/typing, chat, private storage/uploads/scanning, quotes/invoices/manual payment confirmation, operational admin/CMS/audits and actual notifications remain unimplemented/unconfigured.
- Community stays off. Analytics stays off. No `getAnalytics` call is present.
- Database models/access and backup plans are documented but not a live, validated data layer. Existing database rules are never blindly deployed from this branch.

## Provider/cost decisions

- **Spark-first static Hosting:** supported architecture; quotas and service limits apply. Not SSR, not unlimited-free hosting. No paid Next.js runtime needed.
- **Auth verification/reset:** use Firebase's built-in Auth email actions, not an Extension. Quotas/delivery/sender controls need owner review.
- **Custom welcome/notification emails:** template is ready, delivery is not. Need an approved trusted backend/provider, verified sender, rate/idempotency/delivery controls. No unrestricted browser mail queue.
- **Extensions:** official installation docs require Blaze; current official docs also display deprecation/management shutdown notice. No Extension installed; not chosen as the new mail system's foundation.
- **AI Logic:** optional Gemini Developer API free-tier path is documented, not enabled. Needs current eligibility/model/App Check/quota/privacy checks. No Gemini key/model is bundled or called.
- **Genkit:** tooling is not a free hosted backend. No secret-holding server flow is placed in static Hosting/browser code.
- **SQL Connect/Data Connect path:** current docs describe a limited 90-day Spark trial, not perpetual free SQL. No trial instance or database resource created; Firestore-first architecture retained.
- **Cloud Storage:** not used; Blaze requirement remains. ImgBB/private-HF design unchanged and disabled pending backend implementation.

**No hosting deployment, billing upgrade, paid resource, SQL trial, extension install, SMTP email, AI request, production account creation or admin grant was performed by the agent.** No recurring provider cost was initiated. Current live-account checks and production launch are explicitly pending.

## Next owner actions

1. Confirm the support address spelling.
2. Complete Authentication provider/domain/template setup from `FIREBASE-SETUP.md`.
3. Perform real signup/verification/reset/Google tests on an authorized top-level host, then supply/verify your own UID out of band.
4. From the owner's authenticated machine, review the export and deploy **only hosting** with `firebase deploy --only hosting --project teknoryn`.
5. Complete the database membership/rules/emulator gate before enabling durable private client records. Approve any email/AI/backend costs separately.
