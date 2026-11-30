# Firebase Spark setup — TEKNORYN TECHNOLOGIES

Updated 2026-11-29. Project ID supplied by founder: **`teknoryn`**.

**New walkthroughs:** [Owner launch + JSON-secret GitHub Hosting workflow](DEPLOYMENT.md) · [Find/verify UID + trusted admin setup](OWNER-UID.md). These include exact environment variables, manual release gates, ADC, dry-run/grant/revoke, and partial-failure handling. Prior public Hosting deployment succeeded; the new enquiry/admin release has its own live gate. See [ENQUIRIES-LAUNCH.md](ENQUIRIES-LAUNCH.md).

## Ab code mein kya connected hai?

- Next.js `output: "export"` → `out/` → **Firebase Hosting** (not App Hosting).
- `/portal/`: real Firebase email/password signup/signin, Google popup signin, verification request/refresh, password reset, session-only persistence, display-name update, sign-out.
- Signup ke baad branded **in-app welcome**. Yeh welcome email bhejne ka claim nahi karta.
- `/admin/`: verified email + strict `admin: true` custom claim recognition. No first-user-admin or email-address shortcut. The new enquiry inbox/status/chat implementation is rule-protected after its database deployment; unrelated CRUD is not built.
- Firebase browser IDs supplied for this session are in ignored `.env.local`; `.env.example` stays blank. Re-enter web configuration in any new build environment. The browser web API key is a public app identifier, **not** a server credential and **not** authorization. Database rules/custom claims remain essential.
- No `getAnalytics`, measurement collection, Storage SDK, AI request, SMTP send, Functions deployment, SQL instance, or Extension installation is triggered by this app.

**Live console state, current plan, production email delivery and Google OAuth are not verified from this sandbox.** Standard Firebase CLI/ADC credential files were not present. Web configuration does not grant deployment/admin access. A prior public Hosting publish step succeeded; the agent has not performed the new enquiry deployment or a real role grant.

## 1. Firebase Console — pehle yeh karein

Open the `teknoryn` project in Firebase Console. Confirm the project and current plan before editing anything. Do not attach a billing account or accept an automatic upgrade.

### Authentication

1. Build → Authentication → Get started (if not already enabled).
2. Sign-in method/providers → **Email/Password ON**. Email-link/passwordless is not required. Phone/SMS is not a launch requirement.
3. Enable **Google** and choose an actual owner-controlled support email in the provider setup. Check the Google consent screen and OAuth project settings if prompted.
4. Settings → Authorized domains: ensure `teknoryn.web.app` and `teknoryn.firebaseapp.com` are present. Add the actual custom hostname if used.
5. For a temporary Arena test, add the **exact current preview hostname** only if you trust that preview. Do not paste a URL path or `https://` into the hostname field. Remove temporary domains when no longer needed. Test Google popup signin in a top-level browser tab, not only an embedded preview iframe.
6. Configure a password policy (the app requires at least 12 characters for new passwords; existing-account signin does not impose a new minimum). Enable email-enumeration protection where supported and test provider linking/collisions. Accounts with different providers are not automatically linked by this UI.
7. Review quotas, abuse controls and authorized API/referrer restrictions for the public web key. Do not treat key restrictions as a substitute for authentication/rules. Do not revoke a working Firebase key merely because it appears in its intended public bundle; review unexpected use and rotate only through a controlled configuration change if necessary.

### Default Firebase Auth email actions — no Extension needed

Authentication → Templates:

- Review **email verification** and **password reset** templates.
- Configure the supported sender name/subject/body/reply-to controls to TEKNORYN branding, within Firebase's template restrictions.
- Keep Firebase's hosted action handler, normally under `https://teknoryn.firebaseapp.com/__/auth/action`. Do not point it at a nonexistent Next.js `/auth/action` route. No custom action-handler route is implemented.
- Test a real verification link and password-reset link, expiry, spam folder and sender identity yourself after provider setup. Provider request acceptance does not prove inbox delivery.
- Firebase sends these transactional **Auth** emails; it does not automatically send arbitrary welcome, milestone, chat, invoice or marketing notifications.

Official [Auth email limits](https://firebase.google.com/docs/auth/limits) currently list Spark examples of 1,000 address-verification emails/day and 150 password-reset emails/day, with other anti-abuse limits. Recheck immediately before launch. The one-minute resend button cooldown is UX only, not server-side rate limiting.

**Support address confirmed by the owner:** `mezanora.market@gmail.com` is now the code fallback. A support mailbox/Reply-To is not automatically an authorized SMTP From address. Do not put Gmail passwords or app passwords in this frontend or chat.

### Firestore / Realtime Database

Do **not** open test-mode rules to “make login work.” Firebase Authentication does not need a Firestore database to create an account. This iteration stores name/email identity in Firebase Auth only.

The current release replaces the earlier Firestore lockdown with strict **enquiry/owner-admin text conversation** rules, including atomic cooldowns and bounded queries. All unrelated client collections and RTDB remain denied. Do not use test mode. See [ENQUIRIES-LAUNCH.md](ENQUIRIES-LAUNCH.md) for the existing native default database, protected backup/index/rules deployment, real-emulator coverage and owner workflow. This does not implement full project group membership or private files.

## 2. Build configuration

Use `.env.example` as a template without overwriting an existing configured `.env.local`:

```sh
npm ci
test -f .env.local || cp .env.example .env.local
```

Configure the four web app identifiers through your local/deployment environment from Firebase Project Settings → Your apps:

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`

No `storageBucket` or `measurementId` is needed for these account features. They are intentionally not consumed. `NEXT_PUBLIC_FIREBASE_DATABASE_URL` is reserved for a later reviewed RTDB integration, not read by this iteration.

`NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY` is optional and currently empty. After registering the real domains/site in App Check and reviewing current reCAPTCHA terms/quotas, a value initializes reCAPTCHA Enterprise App Check on account routes. Monitor metrics and test all flows before enforcement. Debug credentials stay out of production/Git. There is no App Check enforcement claim while it is blank. See the [official setup](https://firebase.google.com/docs/app-check/web/recaptcha-enterprise-provider).

Keep `NEXT_PUBLIC_SITE_URL` empty for the current preview/legal-review state. Set it to `https://teknoryn.web.app` **only when that hostname and public launch are confirmed/approved**; then rebuild to generate public canonicals/sitemap. Private routes always remain noindex. Set business email only after confirmation.

Next.js replaces browser environment variables at **build time**. Editing an env file without rebuilding does not update an existing static export.

## 3. Firebase Hosting deployment — owner action

On the owner's own authenticated machine, install a Node-compatible Firebase CLI per official docs, then:

```sh
firebase login
firebase projects:list
# Confirm that the selected Google account owns/has deployment access to teknoryn.
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npm run test:export
# Serve out/ locally and run the browser tests as described in README.
node --env-file=.env.local scripts/prepare-hosting-config.mjs
firebase deploy --only hosting --project teknoryn --config .firebase-hosting.generated.json
```

**Use `--only hosting`. Do not run a broad `firebase deploy` against unreviewed database rules or future functions.** `.firebaserc` now selects the supplied project and `firebase.json` already points at `out/`. No paid Next.js framework integration, App Hosting, Cloud Run, SSR, API routes, server actions, or image optimization runtime is required for this export.

After the CLI actually confirms deployment, open the Hosting URL it prints. Test nested public pages, custom 404, `/portal/`, reset/verification links, top-level Google popup, noindex and CSP headers. The known project naming suggests `teknoryn.web.app`; no claim is made that this build is currently hosted there.

Hosting configuration now allows the specific Firebase Auth/optional App Check network/frame origins and uses `same-origin-allow-popups` for OAuth compatibility. Its CSP still allows Next.js inline hydration scripts. Test on actual Hosting; Arena's simple preview server does not apply these headers. The deploy workflow now generates `.firebase-hosting.generated.json` with the exact validated build authDomain in CSP; custom hosts still need real Firebase/OAuth helper configuration. See `DEPLOYMENT.md` for the JSON Actions secret setup; no WIF variables are required.

If CLI login is missing/expired, authenticate through the official browser flow on your machine. **Do not send OAuth tokens, passwords, service-account JSON or Firebase CLI login tokens in chat.**

## 4. Owner UID / admin bootstrap

1. Complete a real account signup, verification and signin on an authorized hostname.
2. Your own **Account UID** appears in `/portal/`. UID is not a password. Verify it out of band against Authentication → Users before assigning a role.
3. An already trusted project owner runs `scripts/admin-claims.mjs` from a secure local environment with **Application Default Credentials**. No browser-exposed admin key is needed.

Dry run (no credentials loaded and no network call):

```sh
node scripts/admin-claims.mjs --project teknoryn --uid "$VERIFIED_OWNER_UID"
```

Explicit grant, only after checking the target UID and obtaining founder approval:

```sh
node scripts/admin-claims.mjs --project teknoryn --uid "$VERIFIED_OWNER_UID" --expected-email "$VERIFIED_OWNER_EMAIL" --apply --confirm-uid "$VERIFIED_OWNER_UID"
```

Revoke with the same command plus `--revoke`. The script preserves unrelated claims, requires an enabled verified account for grant, attempts token revocation and an audit record, and exits nonzero if follow-up steps fail. A claim change is not rolled back automatically if auditing fails: review the account immediately and record the change in a protected audit log. Existing project owner credentials—not a signup field—are the authority. A protected audit request is required before Auth mutation; the actor/run are recorded from the protected workflow or trusted local owner. Post-mutation failures remain explicit.

The script has not been applied to a real user. A UID was supplied in the conversation; verify its email match live rather than hardcoding it into public authorization. User must sign in again after role changes. The client recognizing a claim is not a server-side permission grant: all future database/backend actions must independently enforce verified claims and least privilege. The new protected enquiry inbox/status/chat is available after database deployment; unrelated admin CRUD is not.

## 5. Welcome and notification emails

**Available now:** an in-app welcome, built-in Auth verification/reset requests, and a reusable escaped HTML/text welcome-email renderer in `src/lib/email/welcome.ts`.

**Not available now:** automated custom welcome/milestone/chat/invoice/support emails. The renderer is not a mail sender. No SMTP provider, mail queue, welcome trigger, scheduled worker or sender-domain verification is configured. Frontend users cannot write arbitrary mail jobs.

Safe later implementation needs:

- A trusted backend/runtime plus an approved transactional email provider/SMTP service and verified sender identity.
- Verified recipient ownership and notification preferences, backend-generated template names/data only, idempotency, bounded retries, rate limits, delivery/failure tracking and secrets outside the browser.
- No arbitrary `to`/HTML/subject from a public browser into an unrestricted `mail` collection.
- A budget/hosting choice approved separately. Firebase Functions-based email processing requires Blaze; an alternative backend also has its own terms, quotas and reliability considerations.

The [Trigger Email extension docs](https://firebase.google.com/docs/extensions/official/firestore-send-email) require SMTP setup and warn about unrestricted client writes. Official installation instructions [1](https://firebase.google.com/docs/extensions/install-extensions) require Blaze. Current docs also carry an Extensions deprecation notice with management shutdown March 31, 2027 (existing installations' execution has a separate lifecycle); prefer a reviewed self-managed backend for a new system. No Extension was installed.

## 6. AI Logic, Genkit and SQL — kya enable karna hai?

| Product                                              | Spark-first decision                                                                                           | Required before enabling                                                                                                                                                                     |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Firebase Hosting static export                       | Use this for the frontend                                                                                      | Console permissions, approved launch, correct build, quota review                                                                                                                            |
| Firebase Authentication                              | Implemented, console setup required                                                                            | Google/email providers, authorized hosts, real email/OAuth smoke checks                                                                                                                      |
| Firestore / RTDB                                     | Keep intended durable/transient architecture; new enquiry-only client access after tested deployment; RTDB OFF | Real resources/locations, membership design, rules and emulator tests, limits                                                                                                                |
| Firebase AI Logic                                    | OFF; optional Gemini Developer API free-tier path exists                                                       | Owner enables provider in console, current model/free-tier eligibility, App Check, quotas, privacy/consent, model evaluations and spend controls; no private documents without permission    |
| Genkit                                               | OFF; toolkit, not a free hosted server                                                                         | Secure separate runtime for privileged flows/model secrets, authorization, budgets/evaluations; local tools do not make Hosting run backend code                                             |
| SQL Connect / former Data Connect documentation path | OFF; no permanent-free SQL assumption                                                                          | Current docs describe a limited 90-day Spark trial, then archive/access loss without Blaze and later deletion; approve data migration/backup and long-term costs **before** starting a trial |
| Firebase Extensions                                  | Not installed                                                                                                  | Blaze requirement and current lifecycle/deprecation review; avoid founding new production mail on it                                                                                         |
| Firebase Cloud Storage                               | Not used                                                                                                       | Blaze required; keep the intended ImgBB/private-HF provider design instead                                                                                                                   |
| Analytics                                            | OFF                                                                                                            | Founder approval, actual need, consent/privacy review and deliberate implementation; a measurement ID does not constitute consent                                                            |

Official live docs checked on 2026-11-29:

- [Firebase AI Logic pricing](https://firebase.google.com/docs/ai-logic/pricing): SDK is free; model/provider feature costs vary. Gemini Developer API free tier can operate without billing on Spark; paid/API features differ and attaching billing changes pricing behavior. Current docs say AI Logic App Check enforcement applies; review current console state before enabling. No specific model name/allowance is hardcoded.
- [Genkit](https://firebase.google.com/docs/genkit): open-source tooling with separately chosen model/runtime. It does not add SSR or a secret-holding backend to static Hosting.
- [SQL Connect pricing](https://firebase.google.com/docs/sql-connect/pricing): service + Cloud SQL cost components; Spark trial is not perpetual production hosting. Current trial docs specify 90 days, archival if not upgraded, and deletion after a further 90 days. Do not put the only copy of client records there casually.
- [Firebase Auth user management](https://firebase.google.com/docs/auth/web/manage-users) and [limits](https://firebase.google.com/docs/auth/limits).

**No billing upgrade, paid infrastructure, trial database, AI call, extension, or email was initiated.** Spark has quotas and can stop serving operations at limits; “no charge within the selected no-cost quotas” is not “unlimited free forever.”

## 7. Acceptance checks before the next phase

- [ ] Confirm support email spelling.
- [ ] Enable providers and authorize the exact test/hosting hostnames.
- [ ] Manually test real signup, delivered verification/reset links, Google popup and sign-out. Check errors and email quotas too.
- [ ] Supply/verify real owner UID; apply admin claim only from trusted environment.
- [ ] Review App Check setup, web key API restrictions and current plan without upgrading.
- [ ] Finish legal/public service approval before opening commercial intake.
- [ ] Follow ENQUIRIES-LAUNCH.md for tested enquiry-only Firestore deployment; full project membership/RTDB remains a later gate.
- [ ] Deploy Hosting from an authenticated owner machine, then validate real headers, links and SEO.

Browser tests in this repository use explicit intercepted Firebase responses to exercise the **real browser SDK + UI** without creating production users or sending emails. These are not successful live-provider, OAuth, deliverability, Firestore/RTDB emulator, or backend authorization tests. The local sandbox has no Java runtime, but 12 actual Firestore rules-emulator tests passed on the GitHub runner in run 46403928173 using an isolated demo project. Production enquiry rules still require the explicit release gate; RTDB/unrelated collections remain denied.
