# Studio 0.2 · artwork, motion and optional Firebase AI Help

## What this release changes

- **10 distinct original AI-generated banners**, not alternate crops counted as new images. Each has 1440px and 640px WebP delivery variants: 20 assets together are under 340 KiB. Raw generations/scratch previews stay ignored in `.arena/`, not public or Git.
- A new **Possibility Studio** on the homepage: ten user-selected directions, keyboard-native buttons, live selected label, previous/next wrap, real service links and no automatic slide changes. Only the selected image is mounted. Native image lazy loading applies below the fold.
- Distinct banners on service and selected public pages, a new AI Help feature banner, restrained transform/opacity movement and global motion controls. System reduced-motion overrides animations. New no-JavaScript controls are hidden; public copy remains pre-rendered. Approved brand/logo/palette remain unchanged.
- `/ai-help/`: useful written planning guides (explicitly **not AI replies**), an optional text-only Firebase AI Logic assistant, privacy/consent and human handover. AI Help is noindex, excluded from the public sitemap and disallowed in robots; it is not a place for indexing conversations.
- Application package version is **0.2.0**. This is a feature release, **not a claim that Firebase or every dependency was upgraded to its latest major**. Existing Firebase 12.10.0 already includes `firebase/ai`. Firebase 13 / rules-testing 6 require Node 24.12+, so they were not forced into the existing Node 22 pipeline or its overrides without a separate migration/test phase. No new runtime dependency is required for this release.

## Live AI is OFF by default

The adapter actually imports `firebase/ai`, uses `getAI` + `GoogleAIBackend` (Gemini Developer API through Firebase AI Logic), `getGenerativeModel` and `generateContent`. It does not call a homemade fake reply function, Google Search, Vertex AI, Genkit, Cloud Functions or a separate agent server.

**No live inference or provider setup is claimed by the agent.** Public browser config is not evidence that the AI Logic provider is enabled. No Gemini private API key is requested or bundled. The deployed Firebase web API key remains a public identifier; API restrictions/App Check/quotas are separate controls.

### Owner activation checklist — no paid upgrades

1. Keep `NEXT_PUBLIC_FIREBASE_AI_ENABLED` false/unset until all checks below are complete.
2. In project `teknoryn`, inspect the **current plan**, Firebase AI Logic setup and **Gemini Developer API** provider. Do not link billing, upgrade to Blaze, start a paid trial or deploy a paid backend. Verify current model availability, free-tier eligibility/region, data-use/retention terms and quotas in the actual account. If the desired model/setup requires billing, stop and seek explicit budget permission. Free operation is conditional, not a guarantee.
3. Register/review this web app's **reCAPTCHA Enterprise App Check** site key/authorized production domains. Verify attestation on the real host and **enforce App Check for Firebase AI Logic** in Console. A client site-key variable or token request does not turn on server enforcement. Do not use production debug tokens or relax enforcement to fix a denial. Review the provider's own terms/quotas as well.
4. Select an explicit currently supported **stable text-only `gemini-…` model ID**. There is deliberately no implicit model default and no `latest`, preview, live/audio/image or experimental model in the current allow-shape. A syntactically valid name is not proof a model is supported or free. Review output/safety support for the actual selected model.
5. Review server/provider quota and abuse controls. UI limits can be bypassed: app sign-in verification, six attempts per tab and ten-second spacing are **client UX safeguards, not backend authorization or hard spend limits**. Reloads/tabs can reset these limits. App Check is abuse protection, not proof of a particular user or a per-user budget. If a hard authenticated per-user quota/spend ceiling is required, do not enable this static-only assistant until a trusted enforcing gateway exists. No paid gateway is provisioned here. Budget alerts alone are not spending caps.
6. Approve the processor/privacy wording and terms for actual commercial use. Do not send private client documents as a smoke test. The website policy copy remains review-required.
7. Set only these **public build variables** in the existing protected Hosting workflow environment:
   - `NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY`: reviewed real web site key.
   - `NEXT_PUBLIC_FIREBASE_AI_MODEL`: exact approved stable text model.
   - `NEXT_PUBLIC_FIREBASE_AI_ENABLED`: `true` only after the above checks.
     Rebuild/redeploy. Runtime variable edits cannot change a static bundle. Hosting validation refuses enabled AI without App Check/model shape; it cannot verify Console enforcement, plan or actual model availability.
8. On the authorized production hostname, test one **synthetic** prompt with consent and a verified account. Check response, safety/error/quota denial, account switch, offline handling, cancellation and no model request without explicit Ask. Confirm invalid/missing App Check requests are denied at the service. Test with the actual model/provider, not fixtures. Stop/disable/rebuild if unsafe, quota/cost assumptions fail or results are unreliable.

Hosting CSP permits only the exact Firebase AI Logic proxy `https://firebasevertexai.googleapis.com`; no wildcard Google API host or direct Gemini provider key is added. Existing Auth/Firestore origins remain specific.

## Conversation limits and data boundary

- Explicit consent + app verified-email sign-in gate; a real App Check token is obtained before generation. Client gates are not server-enforced Auth policy.
- 1,200-character trimmed question; obvious credential-pattern rejection (not complete DLP); at most six recent **complete user/model messages** in request context. Only typed text and prior AI turns are included. No enquiries, account profile, private chat, local draft, files or admin claim context is read by the adapter.
- Fixed public-service planning instruction; no tool/function definitions, database writes, file attachments, grounding/search, external messages or autonomous actions. System instructions alone cannot guarantee model behavior; the absence of tools/private context is the actual application capability boundary.
- One candidate, 512 maximum output tokens, medium-and-above safety settings, normal STOP completion required. Blocked, empty, truncated or unusable answers are not shown as successful. Model text is React-escaped plain text, not HTML/Markdown execution or a trusted external link.
- Six attempted generations per loaded client module/tab and ten-second spacing. Failed provider attempts can still use quota. Clearing the transcript does **not** reset the tab budget. No app-layer automatic retry.
- AbortController / 30-second UI deadline / SDK timeout; only the current request may update its transcript. Unmount/account switch aborts and hides old content. Cancellation/timeout stops waiting and ignores late responses but **does not guarantee cancellation of backend processing or avoid charges**. If token setup stays pending, the runtime may remain busy and refuse further requests until settled; no duplicate provider call is forced.
- Transcript in React page memory only; no app DB/localStorage persistence or prompt logging. Route/reload/account changes clear UI history. Google/Firebase's actual processing/retention is independent; clearing the page is not provider deletion.
- AI cannot quote binding prices, accept projects, grant admin, contact people, refund/charge, publish, deploy or operate on project records. A human must approve consequential decisions. Generated answers can be wrong, including after the instruction asks for accuracy.

## Genkit / autonomous agents: intentionally NOT deployed

Genkit flows, server-side agent tools, background jobs and Cloud Functions are not a browser feature switch. They need an approved trusted runtime, real ID-token/App Check validation, enforced per-user quotas, provider key isolation, model/tool evaluations, narrowly allowlisted capabilities, idempotency, audit logs and separate human approvals for consequential side effects. Firebase Functions deployment normally requires Blaze; no billing upgrade/runtime was authorized or created. Do not import `firebase-admin`, a service-account JSON or Genkit server secrets into the static site. This release is scoped planning assistance, not a pretend autonomous company operator.

## Validation and release

At latest local checks: lint/typecheck/build pass, 41 unit/contract tests, 24 Chromium tests, 45 exported HTML documents / 1,965 local references. Automated accessibility/reduced-motion/no-JS/mobile/art loading and AI-default-off/no-model-request coverage is included. AI policy tests cover config gating, bounded input/history, credential rejection, safe errors, client limits, no-private-tool adapter shape and protected build config. An additional enabled-build/signed-out UI gate and accessibility test passed with synthetic model/site-key config and all model/Auth/App Check requests blocked. These are **not live AI provider/model/attestation or enabled signed-in inference tests**; do not infer successful real answers from them. Earlier actual Firestore rules tests remain in CI and must pass again for the release.

The prior enquiry release was merged through PR #5. Its readonly owner identity workflow succeeded; no claim grant or enquiry rules/index release was performed by the agent at that checkpoint. Production Environment owner-review/branch policy is now observable. A newly dispatched production mutation still requires owner approval; do not bypass it. See `ENQUIRIES-LAUNCH.md` for the existing native default database, rules-source review, private rollback backup, exact-index-only provisioning and admin grant gates.

## Credential cleanup

A renamed upstream `.env…` file with nonempty private-provider fields had been tracked despite the intended ignore convention. It is removed from the current index, stays ignored locally, and a **blank `.env.example` is restored**. `SECURITY.md` is made truthful rather than retaining unrelated template support versions. A regression test allows no other tracked `.env*` files. No values are printed/copied into this guide, frontend or tests. If real keys were present, revoke/rotate at each issuer and audit use; removal does not erase Git history/forks/caches. No key rotation or history rewrite is claimed.

## Deployment regression follow-up

Hosting run `46411871271` failed at production-export browser tests **before cloud credentials**; its deployment/rules/index steps did not run. The full signed log host was inaccessible from this sandbox, so its exact test errors could not be independently downloaded. A local build with App Check configured reproduced Auth fixture failures: SDK requests waited for real reCAPTCHA instead of remaining network-fixtured. Test-only shared Playwright fixtures now serve synthetic reCAPTCHA/App Check responses and block real Auth/Firestore/AI effects; application code and production App Check enforcement are unchanged. Local-brief assertions distinguish synthetic background attestation from project transmission. CI now builds with a synthetic nonempty site key to cover this path, and GitHub reporter/short-lived failed-test artifacts make future Hosting test errors inspectable. These fixtures do not establish real attestation or live provider success.

The separate owner grant run `46411875612` completed successfully. Its script confirms the boolean claim via real Auth readback after mutation. Sign out/sign in for a fresh token; this does not mean enquiry rules or the new site were deployed.

### Index readiness follow-up

Run `46602138128` passed all 24 browser tests, cloud authentication and existing-database/rules-backup preflight, but failed at the required enquiry index step. Firestore rules/Hosting publish were skipped. The old script swallowed every API error into the same message; full signed logs are inaccessible here, so index IAM denial versus an API/resource-name issue is **not confirmed**. An index creation could already have been accepted even if subsequent operation-name validation failed—do not assume failure means no index exists.

The helper now waits on the authoritative exact index list/state rather than assuming the returned long-running operation name format. Existing READY indexes return read-only; existing builds are waited for; concurrent ALREADY_EXISTS creation is rechecked. No DELETE/PATCH, broad index deployment, IAM expansion or database/billing provisioning. Credential tokens are refreshed through ADC for each request. Bounded HTTP requests/polling fail closed. Safe GitHub error annotations expose only the operation stage, numeric HTTP status and allowlisted API status (not raw response text, URLs or credentials). A 403 requires owner review of the existing service account's index-list/create IAM, not opening client rules. `roles/datastore.indexAdmin` is the narrowly relevant predefined role if an owner decides it is appropriate; no grant is made by the helper.

Transport-contract tests cover existing ready/building indexes, pagination, exact create body, canonical operation IDs, 409 races, 403 and quota diagnostics, repair state, timeout and malformed responses. These mocked API tests do not establish actual cloud IAM or production readiness. Re-run the latest reviewed workflow with owner approval; do not skip the index readiness gate to make deployment appear successful.
