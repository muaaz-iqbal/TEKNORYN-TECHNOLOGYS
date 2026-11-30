# Enquiries, private chat & owner admin · release guide

Implementation under review on the current branch; the real rules-emulator step passed in GitHub CI run `46403928173`. **Not yet deployed; no real admin claim granted by the agent.** This is a focused enquiry/inbox/text-chat release, not completion of every company/payment/upload/AI feature. The previous Hosting publish step succeeded in run `46294465124`; that does not deploy these new changes.

## Owner path after merge

1. Firebase Console: confirm an existing **native `(default)` Cloud Firestore database** in `teknoryn`. If absent, create deliberately in an approved location on Spark, with locked rules—not test mode. Do not upgrade billing. Firebase Auth must allow the real hostname and user email must be verified.
2. Run **Deploy Firebase Hosting (manual)** from `main`, type `teknoryn`, and tick **deploy_enquiries**. It runs actual rules-emulator tests before credentials, checks the existing database, saves the previous rules source in protected `auditLogs`, creates/waits for only the required enquiry index without deleting existing indexes, deploys only the reviewed Firestore rules, then publishes Hosting. Preflight refuses unknown existing rule sources rather than overwrite another application: only no prior release, the exact deny-all baseline or this exact reviewed ruleset is accepted. Reconcile other rules independently before release. Review any unrelated collections before replacing rules: the new rules permit only enquiries and rate metadata; other client access remains denied. No RTDB/Storage/Functions/billing resources are created.
3. The workflow waits up to six minutes for the ownerId/createdAt index to finish; if it times out, inspect the existing build before retrying. Open `/portal/`, sign in and verify email. Prepare/review a brief; check the separate transmission consent; click **Submit enquiry securely**. Only Firebase acknowledgement produces a confirmed reference. Local save/download remain local copies, not submission receipts.
4. Run **Owner admin access (manual)** from `main`: choose `verify`, supply the real UID and matching email. Then run `grant`, repeating the UID in `confirm_uid`. The script checks the real account email/verification, writes a protected audit request **before** changing the claim, preserves other claims and revokes refresh tokens. Sign out/in afterward, open `/admin/`, and select the real enquiry to reply. No first-user/email/localStorage admin shortcut exists.

### Existing Actions secret

The owner explicitly requested direct workflow administration. Both protected manual workflows can use the already configured **`FIREBASE_SERVICE_ACCOUNT_JSON`** Environment Secret in **`firebase-production`**. The key is never bundled into the website. **No new secret value is requested in chat.** This reuses the owner-approved cloud credential for manual administration; it is not an automatic Hosting side effect.

The key's service account must already have the reviewed permissions for its requested operation: Hosting deploy, Firestore rules/indexes deployment and audit writes, or Auth user lookup/custom-claim update/revocation. The workflows do not grant IAM or silently expand privileges. A Hosting-only account may correctly fail admin/rules operations. Prefer separate purpose-scoped credentials when operating a larger staff setup; do not add broad Owner/Editor simply to bypass a denial.

Configure required reviewers and main-only environment/branch protection before use. The YAML alone does not create reviewers. If key creation/admin use is prohibited by organizational policy, use approved local ADC instead; do not weaken policy.

## What is implemented

- Authenticated **verified-email** owner submission to `enquiries/{random UUID}`; strict bounded field whitelist, immutable owner/email/brief/server timestamp and initial `new` status.
- Separate explicit consent for transmission. Reference success after actual SDK commit only, never a local generated ID presented as receipt. Offline sends are blocked. After a slow/uncertain request, users are told to check the portal, not that delivery failed/succeeded. Retry uses the original in-memory ID/payload; browser reload is not an exactly-once guarantee.
- Atomic server-validated five-minute per-UID enquiry cooldown. This is not full anti-bot protection: account farming/quotas still require owner monitoring and reviewed App Check/abuse controls. No unlimited-free promise.
- Owner-constrained 25-per-page inbox with cursor navigation; strict verified boolean admins may query 25-per-page across users with cursor navigation. Cursor controls load older/newer enquiries without unbounded queries. Only admins change status (`new`, `in_review`, `closed`), not submitted owner/content. Delete is denied.
- Private owner/admin conversation, latest 50 messages with live Firestore updates; 2,000-character text limit; atomic ten-second per-sender cooldown. Sender identity/role/server timestamp enforced; messages append-only. Closed threads reject all new messages until admin reopens them.
- Memory-only browser Firestore caching, not persistent offline private storage. Listeners are bounded, released on unmount and not mounted for unverified/unauthorized accounts. Pending local writes are not rendered as confirmed server messages.
- Confirmed contact fallback: **mezanora.market@gmail.com**. Mailto opens a mail app; it does not prove send/delivery. No SMTP/welcome/chat email is connected.
- Existing sitemap/canonicals use the approved `NEXT_PUBLIC_SITE_URL`. Private portal/admin/start-project remain noindex. No ranking guarantee. Correct Firebase default suffix is `web.app`, not `we.app`.

## Not included

Private attachments, file scanning, group membership/project milestones, RTDB presence/typing/read receipts, push/email notifications, payments/quotes/invoices, operational CMS, AI and community remain unavailable. No false counters/testimonials or invented cheap prices. Scope-controlled pricing remains quote-based until owner approves actual PKR/USD numbers.

## Testing and release gate

`npm test`: pure config/validation/admin policy tests. `npm run test:e2e`: production-export browser/axe tests; Auth uses explicit intercepted fixtures. `npm run test:rules`: **real Firestore emulator** rules tests and requires `FIRESTORE_EMULATOR_HOST`; it refuses production fallback.

CI and deployment install Java 21 and pinned Firebase CLI, then run:

```sh
firebase emulators:exec --config firebase/emulators.json --only firestore --project demo-teknoryn --non-interactive "npm run test:rules"
```

No demo data/credentials are deployed to production. The emulator checks cross-owner reads/writes/list queries, verification/strict admin roles, immutable fields/status changes, schema/length/timestamp abuse, atomic cooldowns, closed/append-only chat, query bounds and deny-default unrelated collections. Emulator success does not prove real IAM/index readiness/deliverability or provider setup. Final production smoke checks must use owner-approved test accounts and redacted data.

## Failure handling / rollback

- Permission denied: verify email/UID/claims, confirm the secure rules were deployed, check cooldown; do not switch to test mode.
- Missing database/index: configure the existing intended default database/index; no automatic paid provisioning is attempted.
- Enquiry-deploy preflight fails before rules changes if it cannot verify native DB or store/read the protected previous-rules source. Restore reviewed prior rules from the protected audit record/console if needed; Hosting rollback alone does not restore Firestore/Auth.
- Admin pre-audit failure means no claim update attempted. If claim change succeeds but revocation/completion audit/verification fails afterward, the workflow exits nonzero and the role may already have changed. Inspect/reconcile; do not assume failure means no change.
- Old ID tokens may remain valid until expiry; trusted future endpoints must check revocation. No claim of instant global revocation from a UI refresh.
- Enquiry pages and latest-50 chat windows are bounded views, not a complete export/archive. No automated deletion/backups/retention service is claimed. Monitor usage and arrange an owner-approved retention/export policy.
