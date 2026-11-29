# Owner launch guide · local → GitHub → Firebase Hosting

> **Status: prepared, not deployed.** These are owner-run setup instructions, not a claim that IAM, GitHub environments, live providers or billing have been changed. Last reviewed: 29 November 2026.

**Architecture:** Next.js static export → `out/` → Firebase **Hosting**. Browser Firebase Auth is the only connected application service. No App Hosting, SSR, API route, Server Action, paid backend or Next.js image server is required.

[README](../README.md) · [Firebase providers, email, AI & SQL](FIREBASE-SETUP.md) · [Detailed owner UID guide](OWNER-UID.md) · [Current status](STATUS.md)

## Choose your path

| Goal                                          | Path                                                                                   |
| --------------------------------------------- | -------------------------------------------------------------------------------------- |
| See the site now                              | `npm ci` → `npm run dev`. Public pages need no credentials.                            |
| First live release from your own computer     | Section 2. Use an authenticated owner account; publish **Hosting only**.               |
| Repeatable reviewed GitHub release            | Sections 3–6. Keyless Workload Identity Federation (WIF), manual release, `main` only. |
| Become the verified application administrator | [OWNER-UID.md](OWNER-UID.md). Completely separate from the Hosting deploy identity.    |

**A project ID is not a login. A Firebase browser API key is not a deploy credential. A UID is not an admin role.** Never send passwords, service-account JSON, refresh tokens or CLI tokens in chat.

## 1 · Before a public launch

- [ ] Confirm project `teknoryn`, current Spark plan and available Hosting quotas in the console. Do not accept a billing upgrade to fix an unrelated error.
- [ ] Confirm the public hostname and legal copy. The default Hosting name must actually be available in this project; do not infer launch from a URL in these instructions.
- [ ] Follow [Firebase setup §1](FIREBASE-SETUP.md#1-firebase-console--pehle-yeh-karein): enable Email/Password + Google, exact authorized domains, email templates and abuse controls.
- [ ] Confirm official contact email. The supplied `MEZANORA.MARKET@GMAL.COM` remains unresolved; leave business email blank rather than guessing.
- [ ] Understand that briefs are local downloads, uploads/chat/projects/payments/AI/custom mail are unavailable, and `/admin/` is an identity gate—not an operational console.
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
# Stop if this is not the intended account/project. The next command publishes live content.
npx --yes firebase-tools@15.37.0 deploy --only hosting --project teknoryn
```

Never substitute a broad `firebase deploy`: that could also deploy deny-all database rules. Do not use `next start`; this project serves prebuilt files. No runtime env change can fix an old browser bundle: **change variables → rebuild → redeploy**.

## 3 · Understand the two checked-in workflows

### [Quality checks](../.github/workflows/ci.yml)

Runs on pull requests, pushes to `main`, and manual dispatch. Read-only repository token, no cloud secrets, no deploy, no privileged `pull_request_target`. Installs locked dependencies; checks format, lint, TypeScript, units, audit, build, export and browser tests. Auth tests use visibly fake public identifiers and explicit network interception. Failed browser diagnostics retain only test data for three days; don't use real personal data in test fixtures.

### [Deploy Firebase Hosting (manual)](../.github/workflows/firebase-hosting.yml)

Runs **only when an owner manually dispatches it from `main` and types `teknoryn`**. Uses the `firebase-production` environment. Rebuilds/tests the exact export, installs a pinned CLI, then exchanges a GitHub OIDC token for short-lived Google credentials. Publishes **only Hosting** to the fixed project. Does not assign admin, update databases, enable AI/email, or change billing. Releases are serialized, not cancelled halfway through.

The YAML references full action commit SHAs. Review action/CLI upgrades as code changes. The deployment guard deliberately rejects missing config, preview origins, a different project/auth domain, malformed WIF identifiers or another branch.

**Important:** declaring `environment:` does not itself configure reviewers. Configure protection **before the first dispatch**. Environment protection availability depends on GitHub plan/repository visibility; if you cannot enforce your required approval policy, keep the workflow disabled and use reviewed local releases instead. Do not weaken the cloud trust condition to compensate.

## 4 · One-time keyless Google trust setup (owner only)

This changes cloud IAM. The agent has **not run any of these commands**. Review them with the project owner; they create no paid app runtime, but API/service terms and quotas still apply. Stop if prompted to attach billing. The setup operator needs permission to manage service accounts, WIF and the selected IAM bindings; do not give those provisioning permissions to the CI deploy account.

Install Google Cloud CLI locally. Sign in with the owner account, confirm the project, and verify the repository's numeric identity (also recheck these if the repository is transferred):

```sh
gcloud auth login
gcloud projects describe teknoryn --format='value(projectId,projectNumber)'
gh api repos/muaaz-iqbal/TEKNORYN-TECHNOLOGYS --jq '{id,owner_id:.owner.id,full_name,default_branch}'
# Reviewed repository ID: 1476795537; owner ID: 359947247; default branch: main.
```

Set local nonsecret shell identifiers. Project **number** is different from project ID:

```sh
PROJECT_ID=teknoryn
PROJECT_NUMBER="$(gcloud projects describe "$PROJECT_ID" --format='value(projectNumber)')"
POOL_ID=github-hosting
PROVIDER_ID=github-main
SA_ID=github-hosting
SA_EMAIL="$SA_ID@$PROJECT_ID.iam.gserviceaccount.com"
```

Check existing resources first; if they already exist, inspect/reuse them rather than blindly recreating or overwriting their policy. Enable only reviewed prerequisite APIs. No Cloud Run/Functions/Storage/SQL APIs or billing are needed by the static export:

```sh
gcloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com firebasehosting.googleapis.com --project="$PROJECT_ID"
gcloud iam service-accounts create "$SA_ID" --project="$PROJECT_ID" --display-name='GitHub Hosting deploy only'
```

Give the dedicated deploy identity Hosting access, **not Owner/Editor/Firebase Admin**. The Firebase CLI's own GitHub integration source also requests API Keys Viewer for CLI deploys. This role can read public web-key metadata, so treat it as a real permission, not “no access.” Do not reuse this identity for UID management:

```sh
gcloud projects add-iam-policy-binding "$PROJECT_ID" --member="serviceAccount:$SA_EMAIL" --role=roles/firebasehosting.admin
gcloud projects add-iam-policy-binding "$PROJECT_ID" --member="serviceAccount:$SA_EMAIL" --role=roles/serviceusage.apiKeysViewer
```

These permissions are a reviewed starting point for this static-only CLI path, **not a remotely tested deployment guarantee**. If an actual audited denial specifically requires `serviceusage.services.use`, review adding `roles/serviceusage.serviceUsageConsumer` to this identity only. Do not solve permission errors with broad Editor/Owner, Auth Admin, Functions Developer or Run Viewer. Hosting Admin is powerful for Hosting (including site deletion); a reviewed narrower custom role is possible later. API enablement is the owner's setup task, not CI's authority.

Create a pool and tightly restricted GitHub provider. The restriction binds numeric repository/owner IDs, `main`, manual dispatch, this workflow file, and the protected environment subject. **Do not omit the condition or trust the whole GitHub organization.**

```sh
gcloud iam workload-identity-pools create "$POOL_ID" --project="$PROJECT_ID" --location=global --display-name='Reviewed Hosting releases'

gcloud iam workload-identity-pools providers create-oidc "$PROVIDER_ID" \
  --project="$PROJECT_ID" --location=global --workload-identity-pool="$POOL_ID" \
  --issuer-uri='https://token.actions.githubusercontent.com' \
  --attribute-mapping='google.subject=assertion.sub,attribute.repository_id=assertion.repository_id,attribute.repository_owner_id=assertion.repository_owner_id' \
  --attribute-condition="assertion.repository_id == '1476795537' && assertion.repository_owner_id == '359947247' && assertion.ref == 'refs/heads/main' && assertion.event_name == 'workflow_dispatch' && assertion.workflow_ref == 'muaaz-iqbal/TEKNORYN-TECHNOLOGYS/.github/workflows/firebase-hosting.yml@refs/heads/main' && assertion.sub == 'repo:muaaz-iqbal/TEKNORYN-TECHNOLOGYS:environment:firebase-production'"

gcloud iam service-accounts add-iam-policy-binding "$SA_EMAIL" \
  --project="$PROJECT_ID" --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/projects/$PROJECT_NUMBER/locations/global/workloadIdentityPools/$POOL_ID/attribute.repository_id/1476795537"
```

The provider condition must remain attached and exact. Do not add a broader provider to this same pool that bypasses these restrictions. `roles/iam.workloadIdentityUser` is bound on this service account, not on the whole project. No downloadable service-account key, `FIREBASE_TOKEN` or GitHub cloud secret is needed by this workflow. Allow several minutes for IAM propagation before diagnosing a failure.

Get the full provider resource name (not its display name):

```sh
gcloud iam workload-identity-pools providers describe "$PROVIDER_ID" \
  --project="$PROJECT_ID" --location=global --workload-identity-pool="$POOL_ID" --format='value(name)'
printf '%s\n' "$SA_EMAIL"
```

## 5 · GitHub environment and public build variables

Repository → Settings → Environments → create **`firebase-production`**.

1. Add required reviewer(s) where supported; prevent self-approval if your policy/plan supports it.
2. Restrict deployment branches/tags to **selected branch `main` only**. Do not permit arbitrary tags or wildcard feature branches.
3. Keep workflow/code changes behind review and protect the default branch. The WIF condition adds an independent `main` restriction.
4. Under **Environment variables** (not a committed env file), add:

| Variable                                 | Value/source                                                                                          |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `GCP_WORKLOAD_IDENTITY_PROVIDER`         | Full `projects/NUMBER/locations/global/workloadIdentityPools/POOL/providers/PROVIDER` printed above   |
| `FIREBASE_DEPLOY_SERVICE_ACCOUNT`        | Dedicated `github-hosting@teknoryn.iam.gserviceaccount.com`                                           |
| `NEXT_PUBLIC_SITE_URL`                   | Approved actual production HTTPS origin, no slash/path; setting this enables public indexing metadata |
| `NEXT_PUBLIC_FIREBASE_API_KEY`           | Firebase Project settings → web app config `apiKey`; intentionally public browser identifier          |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`       | `teknoryn.firebaseapp.com` (matches the reviewed CSP)                                                 |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID`        | `teknoryn`                                                                                            |
| `NEXT_PUBLIC_FIREBASE_APP_ID`            | Same web app's `appId`                                                                                |
| `NEXT_PUBLIC_BUSINESS_EMAIL`             | Optional; **leave unset until the owner confirms it**                                                 |
| `NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY` | Optional; only after actual domain registration/testing                                               |

No UID, admin credential, ImgBB key, HF token, SMTP password or Gemini secret belongs in these frontend variables. `NEXT_PUBLIC_FIREBASE_DATABASE_URL` is reserved and unused; this workflow does not enable it. GitHub variables are public/nonsecret configuration; anything prefixed `NEXT_PUBLIC_` is embedded in the output anyway. Configure a future backend's secrets separately, not here.

## 6 · Run, verify, roll back

After the reviewed workflows reach `main`:

1. Actions → **Quality checks**: confirm green checks for the release commit.
2. Actions → **Deploy Firebase Hosting (manual)** → Run workflow → branch `main` → type **`teknoryn`**.
3. Review the requested `firebase-production` approval and exact commit. Approve only when you intend to publish live content.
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

| Symptom                                                       | What to check                                                                                                                                                                                          |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Workflow missing in Actions                                   | Manual workflow must first exist on the default branch. Local saved files are not yet a merged GitHub workflow.                                                                                        |
| Deploy job skipped                                            | Select `main`, and type exactly `teknoryn`. Other branches intentionally cannot publish.                                                                                                               |
| Missing variables / origin rejected                           | Configure `firebase-production` variables. Use a real approved origin, no trailing slash. Guard logs names, not secret values.                                                                         |
| Approval not requested                                        | Environment protection is not configured/available; pause releases and fix the protection policy first.                                                                                                |
| OIDC “attribute condition” / 403                              | Check numeric repository IDs, workflow path, ref, `workflow_dispatch`, exact environment name, provider mapping and account binding. Do not weaken the trust boundary.                                 |
| IAM credentials / `iam.serviceAccounts.getAccessToken` denied | Check Workload Identity User binding on the correct deploy account and prerequisite API, not Owner/Editor grants.                                                                                      |
| Firebase CLI permission denied                                | Read the exact denied permission, API enablement and service-account roles; confirm Hosting exists and wait for IAM propagation. Least-privilege setup is not live-tested here.                        |
| Auth disabled or unauthorized domain                          | Console provider settings + exact browser hostname; environment variables are build-time.                                                                                                              |
| Admin still denied after grant                                | Verified account, correct project/UID, strict boolean claim and fresh signin; not localStorage or a public UID field.                                                                                  |
| No mail/project/upload feature                                | Auth email requests are implemented; custom email/data/backend features are not. No YAML can turn an unimplemented backend into a working one.                                                         |
| Arena badge says active after merge                           | GitHub PR merge and Arena session status are separate. PR #1 was confirmed merged; refresh/reopen the session or use Arena support for a stale badge. Do not merge a different PR to change the badge. |

## References

- [Firebase CLI / CI authentication](https://firebase.google.com/docs/cli#cli-ci-systems)
- [Firebase Hosting GitHub integration](https://firebase.google.com/docs/hosting/github-integration) (official generated integration uses a service-account key; this repository deliberately uses a reviewed keyless CLI workflow instead)
- [Google auth action / WIF setup](https://github.com/google-github-actions/auth#setup)
- [Firebase predefined product roles](https://firebase.google.com/docs/projects/iam/roles-predefined-product#hosting)
- [Firebase CLI GitHub service-account roles source](https://github.com/firebase/firebase-tools/blob/main/src/init/features/hosting/github.ts)

Cloud policies/quotas and provider docs change. Revalidate at setup time. This guide does not claim remote IAM, deploy, OAuth or email verification has passed.
