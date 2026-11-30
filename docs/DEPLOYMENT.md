# Owner launch guide · local → GitHub → Firebase Hosting

> **Status: prepared, not deployed.** These are owner-run setup instructions, not a claim that IAM, GitHub environments, live providers or billing have been changed. Last reviewed: 29 November 2026.

**Architecture:** Next.js static export → `out/` → Firebase **Hosting**. Firebase Auth and the new rule-protected enquiry/chat Firestore integration are browser services. The new enquiry release has its own opt-in database deploy gate. No App Hosting, SSR, API route, Server Action, paid backend or Next.js image server is required.

[README](../README.md) · [Firebase providers, email, AI & SQL](FIREBASE-SETUP.md) · [Detailed owner UID guide](OWNER-UID.md) · [Current status](STATUS.md)

## Choose your path

| Goal                                          | Path                                                                                           |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| See the site now                              | `npm ci` → `npm run dev`. Public pages need no credentials.                                    |
| First live release from your own computer     | Section 2. Use an authenticated owner account; publish **Hosting only**.                       |
| Repeatable reviewed GitHub release            | Sections 3–6. Full service-account JSON in an Actions **Secret**, manual release, `main` only. |
| Become the verified application administrator | [OWNER-UID.md](OWNER-UID.md). Completely separate from the Hosting deploy identity.            |

**A project ID is not a login. A Firebase browser API key is not a deploy credential. A UID is not an admin role.** Never send passwords, service-account JSON, refresh tokens or CLI tokens in chat.

## 1 · Before a public launch

- [ ] Confirm project `teknoryn`, current Spark plan and available Hosting quotas in the console. Do not accept a billing upgrade to fix an unrelated error.
- [ ] Confirm the public hostname and legal copy. The default Hosting name must actually be available in this project; do not infer launch from a URL in these instructions.
- [ ] Follow [Firebase setup §1](FIREBASE-SETUP.md#1-firebase-console--pehle-yeh-karein): enable Email/Password + Google, exact authorized domains, email templates and abuse controls.
- [ ] Owner confirmed `mezanora.market@gmail.com`; it is now the default contact. Review any env override.
- [ ] Understand that local save/download differ from explicit verified enquiry submission; current inbox/text chat requires the new secure database release. Uploads/project milestones/payments/AI/custom mail remain unavailable.
- [ ] Protect `main` with review and require **Quality checks / quality** where your GitHub plan/settings permit. Do not run unreviewed PR code with deploy permissions.

## 2 · First deployment from the owner's machine

Use Node 22.17+ and the existing lockfile/configuration. Do not rerun `firebase init` over this project; it can replace working settings.

```sh
npm ci
test -f .env.local || cp .env.example .env.local
# Fill the four public Firebase identifiers privately in your editor.
# Set NEXT_PUBLIC_SITE_URL only to the approved HTTPS origin (no trailing slash).
# Leave business email/App Check blank until approved/configured.
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npm run test:export
npm audit --audit-level=moderate
```

In one terminal serve the export, then in another run browser checks:

```sh
python3 -m http.server 3100 --bind 0.0.0.0 --directory out
# Separate terminal:
TEST_BASE_URL=http://127.0.0.1:3100 npm run test:e2e
```

The supplied browser runner is for Linux x64. On another supported OS, install Playwright Chromium/dependencies (`npx playwright install chromium`, or `--with-deps` on Linux), then use `npx playwright test` with the same `TEST_BASE_URL`. Browser tests require all four Firebase browser identifiers and use intercepted Auth responses, not real users.

Now authenticate **on your own computer** through Firebase's normal browser flow:

```sh
npx --yes firebase-tools@15.37.0 login
npx --yes firebase-tools@15.37.0 projects:list
# Prepare a credential-free Hosting config with the same authDomain as the build.
node --env-file=.env.local scripts/prepare-hosting-config.mjs
# Stop if this is not the intended account/project. The next command publishes live content.
npx --yes firebase-tools@15.37.0 deploy --only hosting --project teknoryn --config .firebase-hosting.generated.json
```

Never substitute a broad `firebase deploy`: that could also deploy deny-all database rules. Do not use `next start`; this project serves prebuilt files. No runtime env change can fix an old browser bundle: **change variables → rebuild → redeploy**.

## 3 · Understand the two checked-in workflows

### [Quality checks](../.github/workflows/ci.yml)

Runs on pull requests, pushes to `main`, and manual dispatch. Read-only repository token, no cloud secrets, no deploy, no privileged `pull_request_target`. Installs locked dependencies; checks format, lint, TypeScript, units, audit, build, export and browser tests. Auth tests use visibly fake public identifiers and explicit network interception. Failed browser diagnostics retain only test data for three days; don't use real personal data in test fixtures.

### [Deploy Firebase Hosting (manual)](../.github/workflows/firebase-hosting.yml)

Runs **only when an owner manually dispatches it from `main` and types `teknoryn`**. Uses the `firebase-production` environment. Rebuilds/tests the export, generates Hosting-only configuration with matching Auth CSP, installs the pinned CLI, then authenticates using the **full service-account JSON from a GitHub Actions Secret**. The secret is available only to its validation and authentication steps, not the build or browser. Publishes **Hosting only**. No automatic UID/role updates, database creation, AI/email or billing changes. Explicit `deploy_enquiries` additionally requires emulator tests, existing native DB and protected prior-rules backup; it creates/waits only for its specific index (never deletes existing indexes), then deploys reviewed Firestore rules before Hosting. Unrelated browser collections remain denied. See [ENQUIRIES-LAUNCH.md](ENQUIRIES-LAUNCH.md). Releases are serialized.

**This replaces the previous WIF workflow at the owner's request.** Remove/ignore `GCP_WORKLOAD_IDENTITY_PROVIDER`, `FIREBASE_DEPLOY_SERVICE_ACCOUNT`, `WIF_PROVIDER` and `DEPLOY_SERVICE_ACCOUNT`; none is required now. There is no `id-token: write` permission. A JSON private key is a long-lived credential with greater leakage/rotation risk than keyless WIF, even though Google access tokens obtained with it are short-lived. The workflow is **not keyless**.

Action refs remain pinned to full commit SHAs. A successful validation only proves JSON/config structure, not that the key is active, IAM is sufficient, custom-domain ownership is correct, or a deployment succeeded.

**Important:** `environment:` in YAML does not configure reviewers. Configure protection before dispatch. Where your GitHub plan/repository visibility cannot enforce the required approvals, keep Actions deployment disabled and use reviewed local releases instead. Never expose this key to PR workflows.

## 4 · Prepare the service-account JSON safely (owner only)

These are instructions for the owner; the agent has **not created a key or changed IAM**. Never paste the JSON into chat or commit it to the repository. Prefer a separate Hosting-only service account rather than the default broad Firebase Admin SDK account.

### Recommended dedicated identity

1. Google Cloud Console → select project **`teknoryn`** → IAM & Admin → Service Accounts.
2. Inspect existing accounts first. Create a dedicated identity such as `github-hosting` if needed. Do not give it Owner, Editor, Firebase Admin, Auth Admin or private database access just to deploy static pages.
3. Grant the reviewed starting roles **Firebase Hosting Admin** (`roles/firebasehosting.admin`) and **API Keys Viewer** (`roles/serviceusage.apiKeysViewer`). The latter is used by Firebase CLI; it can read public web-key metadata. These are not a remotely verified permission guarantee. If an actual audited denial requires `serviceusage.services.use`, review a narrowly scoped Service Usage Consumer grant. Do not solve errors with broad Owner/Editor.
4. The owner should confirm Hosting exists and prerequisite APIs are already enabled. No paid app runtime or billing upgrade is required by this static site. Stop on unexpected upgrade prompts.
5. On the chosen account → **Keys → Add key → Create new key → JSON**. This creates/downloads a sensitive private key. Follow your organization's security policy; if key creation is prohibited, do not bypass that policy—use an administrator-approved keyless approach instead.
6. Keep the download outside the checkout in protected owner storage, open it locally and copy the **entire JSON object**, including the outer braces. It should identify `type: service_account`, `project_id: teknoryn`, its `client_email`, and its private key. Do not copy only the private-key field, browser `firebaseConfig`, a filename, or base64.

The format validator accepts a valid `teknoryn` service-account email without forcing the name `github-hosting`. An existing `firebase-adminsdk-…` identity may pass the format check but can have excessive access: **acceptance does not mean least privilege**. Review/narrow its IAM or use the dedicated account above. At the owner’s explicit request the separate protected Owner admin access workflow can use the existing secret, only if its identity already has reviewed Auth/audit rights; it does not escalate IAM. Prefer purpose-specific identities for a larger staff setup.

### Store as an Actions Secret—not a variable

Repository → **Settings → Environments → `firebase-production` → Environment secrets → Add secret**:

- **Name:** `FIREBASE_SERVICE_ACCOUNT_JSON`
- **Value:** the entire unchanged downloaded JSON object.

Alternatively, a repository Actions secret with the same name is supported, but an environment secret keeps access narrower. Use one authoritative value; an environment secret of the same name overrides a repository secret. A stale environment secret can otherwise hide your corrected repository secret.

The repository-secret path is Settings → Secrets and variables → Actions → **Secrets** → New repository secret. Do **not** use the Variables tab. Do not put the JSON into `NEXT_PUBLIC_*`, `.env.example`, workflow YAML, issue/PR text or chat. Do not echo it or turn on shell tracing. The workflow passes it to the auth action through `credentials_json`; generated credential files remain ignored and the action cleans up its credential file afterward. Credentials are never copied to `out/` or a build artifact.

If you already placed the key in a normal variable, log, commit or chat, remove that exposure and **revoke/replace the key** in Google Cloud; moving the same exposed key to Secrets is not sufficient. Rotate keys according to your policy and delete revoked/unused copies securely. Keep `main`/workflow changes reviewed; a workflow running with this secret has its cloud authority.

## 5 · Environment, public build variables and Auth domain

Repository → Settings → Environments → create/select **`firebase-production`**.

1. Configure required reviewers and prevent self-approval where supported.
2. Restrict deployment branches/tags to selected branch **`main` only**. Do not permit arbitrary tags or feature branches.
3. Add `FIREBASE_SERVICE_ACCOUNT_JSON` under **Environment secrets**, as above.
4. Prefer **Environment variables** for the public configuration below. For compatibility, the updated workflow also accepts these **exact same names in Secrets** if the matching Variable is empty. You do not need to move already saved public identifiers just to satisfy the lookup. Values remain public in the built browser bundle either way.
5. **Precedence:** a nonempty Variable wins over a same-name Secret. Review both environment and repository scopes if an old Variable hides a corrected Secret. Do not use aliases such as `FIREBASE_API_KEY` when the workflow expects `NEXT_PUBLIC_FIREBASE_API_KEY`. No names are guessed or auto-renamed. Only the seven public keys in the table can fall back; never the private JSON.

| Variable                                 | Value/source                                                                                                                                                   |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                   | Approved actual HTTPS production origin, e.g. `https://teknoryn.web.app`, without a trailing slash/path. This enables indexing metadata; approve launch first. |
| `NEXT_PUBLIC_FIREBASE_API_KEY`           | Firebase Project settings → web app `apiKey` (intentionally public browser identifier, not the private JSON)                                                   |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`       | The web app's exact lowercase **hostname**, normally `teknoryn.firebaseapp.com`; no `https://`, slash, path or port                                            |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID`        | `teknoryn`                                                                                                                                                     |
| `NEXT_PUBLIC_FIREBASE_APP_ID`            | Same Firebase web app's `appId`                                                                                                                                |
| `NEXT_PUBLIC_BUSINESS_EMAIL`             | Optional override of the confirmed `mezanora.market@gmail.com`                                                                                                 |
| `NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY` | Optional; only after real domain/site registration/testing                                                                                                     |

The public web identifiers and deployment JSON are **different configurations**. The JSON authenticates the CLI; it does not supply the four browser Auth values automatically. No UID, HF/ImgBB token, SMTP password or Gemini secret belongs in public variables. `NEXT_PUBLIC_FIREBASE_DATABASE_URL` remains unused.

### Why the Auth-domain error happened and what changed

The old guard accepted only `teknoryn.firebaseapp.com`. The new guard accepts:

- `teknoryn.firebaseapp.com` (the normal default).
- `teknoryn.web.app`, **only if deliberately configured/tested as the Firebase Auth helper host**.
- A syntactically valid exact custom hostname, for example your own configured `auth.YOUR_DOMAIN`; it must actually serve Firebase's OAuth helper endpoints and be configured in Firebase/Google OAuth. Do not just substitute an unrelated website hostname.

Other projects' `*.firebaseapp.com`/`*.web.app`, wildcard/preview hosts, schemes, ports, paths and CSP injection are rejected. Host validation does not prove DNS/ownership or OAuth setup. The safest default is the `authDomain` supplied by this project's Firebase web configuration.

`prepare-hosting-config.mjs` generates the ignored, credential-free **`.firebase-hosting.generated.json`** from the reviewed base config. It replaces the exact Auth origin in `connect-src` and `frame-src` with the same validated host used by the browser build—**no wildcard CSP**. Security/robots/cache headers are preserved; database/emulator config is excluded. The workflow deploys explicitly with this generated config. The base `firebase.json` retains the default hostname for clarity.

When using a custom authDomain, owner setup still includes Firebase Auth authorized domains and the OAuth redirect URI `https://YOUR_AUTH_HOST/__/auth/handler` where required by the provider. Do not point the helper at a nonexistent Next.js route. Test Google signin in a top-level tab. After any public-variable change: **rebuild and redeploy**. No private JSON goes into this generated config.

### Checking “missing” without exposing credentials

The validation step now lists each allowed public name with `set` or `not set`; it never prints values. Business email and App Check are optional, so `not set` for those two is not an error. If a required key is `not set`, check exact spelling and the environment/repository scope. If it is `set` but invalid, correct its value privately; check nonempty Variables before editing a fallback Secret.

A secret-count badge (for example “11 secrets”) proves only a count, not that all expected public variable names or values exist. Never share a screenshot of revealed secret values. Service-account JSON or private-key material detected under a public name is refused before the build.

## 6 · Run, verify, roll back

After the reviewed workflows reach `main`:

1. Actions → **Quality checks**: confirm green checks for the release commit.
2. Actions → **Deploy Firebase Hosting (manual)** → Run workflow → branch `main` → type **`teknoryn`**.
3. For the first enquiry release, tick `deploy_enquiries` only after reviewing existing database/rules impact. Review the requested `firebase-production` approval and exact commit. Approve only when you intend to publish live content.
4. Watch validation/build/test steps and the final CLI deploy result. A skipped job or passed build is **not deployment success**. Do not print credential files in logs.
5. Open the URL actually reported by Firebase. Complete the checklist below. Only then mark the release verified.

### Live smoke checklist (not completed by the agent)

- [ ] Home, direct nested service route, refresh, missing route/404, mobile menu, project brief/download.
- [ ] Images load; decorative motion is visible without flicker; pause/play and OS reduced motion work.
- [ ] Real signup/signin/logout; verify email by opening the real delivered link; real password reset with expiry/error paths.
- [ ] Google popup works in a **top-level browser tab** on an authorized hostname; blocked popup/domain errors are useful.
- [ ] `/portal/` shows the correct own UID only; ordinary users cannot pass `/admin/`. Admin role checks follow the separate owner guide.
- [ ] HTTPS/security headers actually appear. Example: `curl -I https://YOUR_APPROVED_HOST/portal/`. Check CSP and `Cross-Origin-Opener-Policy: same-origin-allow-popups`; no unexpected console CSP blocks. Python preview does **not** validate Firebase headers.
- [ ] Private route robots meta/header are noindex. `/sitemap.xml` contains only approved public URLs; `/robots.txt`, canonicals and social image are correct. No indexing/ranking guarantee.
- [ ] No private database, upload, billing or AI service has accidentally been enabled; review Hosting usage/quota and retention.

**Rollback:** Firebase Console → Hosting → release history → select the known-good release → rollback, if supported for that site/release. Confirm the resulting live version. Alternatively restore the reviewed application code through a new PR and manually deploy that commit. Rolling back Hosting does **not** roll back Auth users, claims, console configuration or databases. Do not disable security headers just to bypass an OAuth problem.

## Troubleshooting

| Symptom                                                        | What to check                                                                                                                                                                                                                                                      |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Invalid WIF_PROVIDER` / dedicated account error still appears | You ran the old workflow. Merge this update, select `main` and start a **new run**; re-running the old failed run can reuse old workflow code. WIF variables are no longer used.                                                                                   |
| `Missing FIREBASE_SERVICE_ACCOUNT_JSON`                        | Add the exact name under environment **Secrets** or repository Actions **Secrets**, not Variables. Confirm the environment is `firebase-production`.                                                                                                               |
| JSON/key validation fails                                      | Paste the complete downloaded service-account JSON unchanged, not a file path/base64/browser config. Check project `teknoryn`. Errors deliberately never print the JSON.                                                                                           |
| Key revoked/disabled or invalid JWT                            | Review the cloud account/key state and system time; create a policy-approved replacement key and update the authoritative secret. Local structural validation cannot test live key validity.                                                                       |
| Unexpected/invalid Auth domain                                 | Copy the web app's lowercase hostname only. The default is `teknoryn.firebaseapp.com`; custom domains require real helper/redirect setup and the updated generated config.                                                                                         |
| Workflow missing                                               | The manual workflow must be on the default branch. Saved local files are not merged GitHub code.                                                                                                                                                                   |
| Deploy skipped                                                 | Select `main` and type exactly `teknoryn`.                                                                                                                                                                                                                         |
| Missing public variables / origin rejected                     | Use the exact names in `firebase-production` Variables or Secrets (public-only fallback). A nonempty Variable takes precedence; remove/update stale duplicates. Check validation's name-only `set/not set` report. A private JSON does not replace browser config. |
| Approval not requested                                         | Environment protection is not configured/available; pause releases and fix protection first.                                                                                                                                                                       |
| Firebase CLI permission denied                                 | Read the exact denied permission; inspect the JSON account's IAM and enabled APIs. Do not grant broad Owner/Editor or upgrade billing as a workaround.                                                                                                             |
| Custom-domain popup/CSP failure                                | Confirm generated config was used, exact host serves Firebase helper, authorized domains/redirect URI are correct, and inspect actual Hosting headers.                                                                                                             |
| Admin denied / no project, mail or upload feature              | Deploy credentials do not grant an app role or implement a backend. Follow the separate UID guide; unfinished features remain unavailable.                                                                                                                         |
| Arena still says active after merge                            | GitHub merge and Arena session status are separate; refresh/reopen or contact Arena support for the badge.                                                                                                                                                         |

## References

- [Firebase CLI / CI authentication](https://firebase.google.com/docs/cli#cli-ci-systems)
- [Google auth action: service-account key JSON](https://github.com/google-github-actions/auth#service-account-key-json)
- [Firebase Hosting GitHub integration](https://firebase.google.com/docs/hosting/github-integration)
- [Firebase predefined product roles](https://firebase.google.com/docs/projects/iam/roles-predefined-product#hosting)
- [Firebase CLI GitHub role source](https://github.com/firebase/firebase-tools/blob/main/src/init/features/hosting/github.ts)

Prior Hosting publish success was verified in run 46294465124; this new enquiry/admin release has not been applied by the agent. No cloud key/IAM/billing change was performed. Keep the private key private and rotated; a passed build or JSON check is not deployment success.
