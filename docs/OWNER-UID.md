# Owner UID & administrator setup

> **Owner action only.** No real admin role has been granted by the agent. Follow this after real Firebase Authentication works. Never paste a password, token, service-account key or ADC file in chat.

[Firebase provider setup](FIREBASE-SETUP.md) · [Hosting/GitHub workflow](DEPLOYMENT.md) · [Current scope](STATUS.md)

## Pehle farq samjhein

| Item                                | Meaning                                                         | Gives admin/deploy access?                                                                     |
| ----------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Firebase project ID (`teknoryn`)    | Which Firebase project                                          | No                                                                                             |
| Web `appId` / API key / auth domain | Public browser app identifiers                                  | No                                                                                             |
| Authentication UID                  | Stable identifier for one user **inside this Firebase project** | No, not by itself                                                                              |
| Google Cloud IAM account            | Owner/operator who can manage the cloud project                 | Only within its approved IAM permissions                                                       |
| Firebase ID token `admin: true`     | Trusted application role assigned with Admin SDK                | Recognized with verified email by this app; future backends still must authorize every request |
| Hosting CI service account          | Dedicated identity for publishing static files                  | Hosting only; do not use it for user-role management                                           |

The same email address in another Firebase project does not establish the same UID or role. Firebase Auth users and Google Cloud project IAM members are not the same list.

## 1 · Create and verify your actual owner account

1. Enable providers and authorize the exact hostname using [FIREBASE-SETUP.md §1](FIREBASE-SETUP.md#1-firebase-console--pehle-yeh-karein).
2. Open the real authorized site in a top-level tab. Visit **Client Portal** → create an account with your owner-controlled email and a unique password (at least 12 characters for signup), or use Google after its real provider setup.
3. For email/password, request verification and open the actual delivered Firebase link. Check spam. A UI message that a request was accepted is **not proof** of delivery/verification.
4. Return to the account page, refresh verification, and confirm **Verified**. If necessary sign out/sign in. Check the correct account, not a second Google profile.
5. Do not create multiple accounts just to bypass an error; inspect the provider/domain/password/quota error first. Never disable rules to fix signup.

## 2 · Find the exact UID in two places

**In the app:** open `/portal/`, sign in, locate **Account UID** in your own identity details and copy it exactly. The UID is not your password or email. The account page does not provide other users' private records.

**Independently in Firebase Console:** select project **`teknoryn`** → Build → Authentication → Users → locate your verified owner-controlled email → inspect/copy its UID. Check provider, disabled status and verification state.

Both values must match **character for character**. Verify ownership out of band before granting anything. A UID provided by an unknown person is not permission to promote that person. Do not add UID lists to public source code or make the first signup an administrator.

If you cannot find the user in this project's console, stop. Check build-time Firebase project config and which Google account is signed into the console. A fixture UID such as `test-fixture-user` is **never** your production owner UID.

## 3 · Prepare a trusted local environment

Use your secure personal/owner-managed machine, not the public browser, a GitHub PR runner, shared device or static website. Install Node 22.17+, npm and Google Cloud CLI. Clone/review this repo and run `npm ci`.

The owner tool uses **Application Default Credentials (ADC)**. `firebase login` and `gcloud auth login` alone do not necessarily create ADC for the Admin SDK:

```sh
gcloud auth application-default login
# Choose the owner-authorized Google account through Google's browser flow.
# If your organization requires an approved quota project:
gcloud auth application-default set-quota-project teknoryn
```

The signed-in principal needs the narrowly approved Auth user-read/update permissions (for example the Firebase Authentication Admin role, `roles/firebaseauth.admin`). The tool also attempts a protected Firestore `auditLogs` write; that requires an **existing** Firestore database and appropriate trusted IAM write permission. The Admin SDK bypasses client Security Rules. Never open browser rules or silently create a database/billing resource to make that audit succeed. Ask your cloud administrator if permission is missing; do not give the Hosting CI account these privileges.

ADC is sensitive even though it is not in this repo. Do not `cat` it into chat, logs or screenshots. Do not generate/download a service-account JSON key as a shortcut. Organizational policy may require a different approved ADC/impersonation flow; arrange that with your administrator.

## 4 · Dry-run first (no role change)

Set this local shell value to the **real matching UID from section 2**. Replace the placeholder; do not execute a real grant with a sample UID:

```sh
VERIFIED_OWNER_UID='REPLACE_WITH_THE_VERIFIED_REAL_UID'
node scripts/admin-claims.mjs --project teknoryn --uid "$VERIFIED_OWNER_UID"
```

Expected: **DRY RUN ONLY**. The default dry-run does not load credentials, contact Firebase, verify the user exists, or change anything. It only previews intent. Double-check the target project/UID yourself.

The script rejects other project IDs, a missing/overlong UID, or an applied change without exactly matching `--confirm-uid`.

## 5 · Explicitly grant the reviewed role

Only after owner approval, verified ownership, and a successful real signup/verification:

```sh
node scripts/admin-claims.mjs \
  --project teknoryn \
  --uid "$VERIFIED_OWNER_UID" \
  --apply \
  --confirm-uid "$VERIFIED_OWNER_UID"
```

What it actually does:

1. Reads this Auth user through the trusted Admin SDK.
2. Refuses a grant if the account is disabled or its email is unverified.
3. Preserves unrelated custom claims and sets **boolean** `admin: true` (not string `"true"`).
4. Attempts to revoke existing refresh tokens so the user signs in again.
5. Attempts a timestamped `auditLogs` record. The record labels this local owner bootstrap; it is not a full staff/auditing system.

**Read all output and exit status.** If the Auth role update succeeds but token revocation or the audit write fails, the script reports a partial failure and exits nonzero. The role may already have changed: **do not assume nonzero means “nothing happened.”** Inspect the user's claims using an approved trusted admin tool, resolve revocation, and record the approved action in your protected audit log. No private tokens should be printed.

If the Firestore database does not exist, this script will not create it just for auditing; the role can change while its audit attempt fails. Plan the approved audit record **before** applying a real grant. Never mark an unaudited partial operation complete.

## 6 · Confirm in the app (not just in the terminal)

1. Sign out fully, then sign in again to get a fresh ID token. Existing refresh sessions are revoked; do not rely on an old tab.
2. Confirm the same verified UID in `/portal/`.
3. Open `/admin/`. Expect **Administrator identity confirmed.** only for the verified account with boolean admin claim.
4. A normal account must remain denied. Editing display name, localStorage, URL, form fields, email text or an exported brief must not change its role.

**This only verifies identity recognition.** There is no operational admin CRUD, private project database, CMS, invoice/payment management or admin email sender yet. Future trusted endpoints must verify signatures, project/audience, revocation/verification and role; database rules must enforce per-record authorization. A hidden/locked button is not backend security.

## 7 · Revoke a role safely

Dry-run revocation:

```sh
node scripts/admin-claims.mjs --project teknoryn --uid "$VERIFIED_OWNER_UID" --revoke
```

Reviewed applied revocation:

```sh
node scripts/admin-claims.mjs \
  --project teknoryn --uid "$VERIFIED_OWNER_UID" \
  --revoke --apply --confirm-uid "$VERIFIED_OWNER_UID"
```

This deletes only `admin`, preserves other claims, then attempts refresh-token revocation and audit. A previously issued ID token can remain valid until expiry unless a trusted backend checks revocation; do not describe client UI refresh as instant global access removal. Investigate compromised accounts separately using approved Auth/IAM procedures.

When finished on a temporary machine, remove its ADC through the supported command (this logs out ADC, not your app account):

```sh
gcloud auth application-default revoke
```

## Common mistakes

| Problem                                                  | Fix                                                                                                              |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| “I put my UID in `.env` but I am not admin”              | No frontend variable grants a role. Use the trusted reviewed claim process.                                      |
| “My email is the founder email, so admin should work”    | Email spelling is not authorization. Correct project + verified user + boolean claim + fresh token are required. |
| “Firebase CLI login works but ADC fails”                 | Different credential flows. Set up approved Application Default Credentials locally.                             |
| “The deploy workflow should set my claim”                | It must not. Keep Hosting identity separate and low privilege.                                                   |
| “Grant command failed, so the claim cannot have changed” | Partial failures can happen after the claim update; inspect and reconcile before retrying.                       |
| “I need Firestore test mode to sign in”                  | False. Firebase Auth works without application database access. Preserve deny-default rules.                     |

**UID sharing:** an identifier is not a password, but avoid posting user/account lists publicly. Owner verification should happen privately through the console and an approved communication channel. No credentials need to be shared with the agent.
