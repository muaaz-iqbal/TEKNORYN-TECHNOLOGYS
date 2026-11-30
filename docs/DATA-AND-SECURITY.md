> Current enquiry release: see [ENQUIRIES-LAUNCH.md](ENQUIRIES-LAUNCH.md) and [STATUS.md](STATUS.md). Verified enquiries/private text chat and direct owner administration are now implemented with an explicit tested deployment gate. Older project/group/storage roadmap sections below remain future design, not live capabilities.

# Firebase data and security blueprint — Phase 2 design, not deployed

## Current boundary

The initial Phase 1 had no SDK. The current iteration implements browser Firebase Authentication and optional (unconfigured) App Check initialization; see `FIREBASE-SETUP.md`. No application data backend is enabled. `firebase/firestore.rules` and `firebase/database.rules.json` deny every client operation, even for authenticated users. They are a lockdown baseline, **not a functional membership ruleset**. Indexes are deliberately empty until real queries exist. Never deploy this baseline over an existing live application's rules without review: it would block that application's client access.

There are no private project records in HTML, public files, or a fake dashboard. The portal/admin now use actual Firebase Auth SDK methods and display only the current account identity. The admin screen recognizes a verified strict boolean custom claim but loads no privileged database data. UI/claim fixture tests are not proof of backend/rules authorization. Database access stays denied until the security gate passes.

## Proposed collection ownership and access

All durable records get server timestamps and schema validation. No unbounded listeners. Query only records the user can access; Firestore rules are not filters. All fields omitted from an allowlist are rejected on client writes. Private membership is checked on **every** operation. User-editable profile fields never grant privileges.

| Collection                         | Owner / read access                                                      | Write model / private boundaries                                                                              | Retention decision                                              |
| ---------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `users/{uid}`                      | User + authorized operations staff                                       | User-safe profile allowlist; server controls role/status/billing IDs. Never public.                           | Account lifetime; reviewed deletion/export and legal exceptions |
| `publicProfiles/{uid}`             | Only opted-in, approved public fields readable publicly                  | Opt-in defaults false; owner submits safe fields; publish through moderation. No email/phone.                 | Unpublish on opt-out; review moderation retention               |
| `enquiries/{id}`                   | Submitter + authorized assigned staff                                    | Authenticated validated intake; server timestamps/reference; no anonymous open write                          | Define expiry for inactive enquiries before launch              |
| `projects/{id}`                    | Owner + explicit collaborators + assigned staff                          | Server-controlled membership/status/price. No client-editable scope agreement fields.                         | Contract and legal retention schedule                           |
| `projects/{id}/milestones/{id}`    | Same project membership                                                  | Assigned staff update; client review through defined actions                                                  | With project                                                    |
| `projects/{id}/messages/{id}`      | Same project membership                                                  | Author sends allowlisted text + authorized file IDs; immutable author; pagination/read markers separately     | With project; deletion/redaction policy required                |
| `projects/{id}/files/{id}`         | Same project membership; staff only as assigned                          | Backend writes confirmed metadata. No HF token, ImgBB delete token, or arbitrary client-trusted object path   | With project; lifecycle plus backup deletion policy             |
| `projects/{id}/internalNotes/{id}` | Assigned privileged staff only                                           | Server validates staff scope; never put notes in a client-readable project doc                                | Reviewed internal retention                                     |
| `quotes/{id}`                      | Related client and assigned staff                                        | Server stores immutable agreed currency/amount snapshot, version, expiry; verified client actions via backend | Financial/legal schedule                                        |
| `invoices/{id}`                    | Related client and finance-authorized staff                              | Server-owned amounts/status/receipts. Proof does not equal payment confirmation                               | Financial/legal schedule                                        |
| `services/{id}`                    | Only published approved public catalogue                                 | Reviewed admin draft/publish; rebuild public static output after publish                                      | Version/audit retention required                                |
| `portfolio/{id}`                   | Published, approved, permissioned only                                   | Admin-reviewed, explicit client permission (named/redacted/anonymous), visibility OFF by default              | Consent-dependent removal and review                            |
| `testimonials/{id}`                | Published approved text only                                             | Completed-project client submits; no self-publishing or fake ratings                                          | Consent-dependent                                               |
| `blogPosts/{id}`                   | Published original reviewed content                                      | Separate drafts; privileged publish action with audit                                                         | Version and attribution history                                 |
| `notifications/{id}`               | Recipient only                                                           | Backend creates; recipient can update read state/preferences within allowlist                                 | Short operational retention, period to be approved              |
| `siteContent/{id}`                 | Approved published fields only                                           | Server/admin reviewed draft-publish                                                                           | Version history                                                 |
| `settings/{id}`                    | Private operational config; explicit sanitized public document if needed | Trusted staff/backend; **no raw secrets in Firestore**                                                        | Version/audit retention                                         |
| `auditLogs/{id}`                   | Least-privilege auditors                                                 | Backend-only append; no client update/delete                                                                  | Retention approved before launch; PII minimization              |
| `accountRequests/{id}`             | Requesting user + authorized privacy staff                               | Validated export/deletion requests; recorded handling                                                         | Minimal records, retention legally reviewed                     |

Retention is intentionally not invented. The founder/legal reviewer must approve periods, deletion mechanics, backup expiry, financial obligations, and provider processors before customer data is stored.

## Planned indexes

Implement only after query review: enquiries `(ownerUid, createdAt desc)` / `(status, createdAt desc)`; projects `(memberUids array-contains, updatedAt desc)` / `(status, updatedAt desc)`; messages `(createdAt desc, __name__)`; quotes/invoices `(clientUid, createdAt desc)`; notifications `(recipientUid, read, createdAt desc)`; public content `(published, publishedAt desc)`.

Every project document uses an unpredictable Firestore-generated ID. A separate random human reference such as `TKN-2026-…` is display-only. Authorization never relies on a reference's secrecy.

## RTDB transient data

- `presence/{uid}/{connectionId}`: owner-only connection writes, authorized visibility policy; `onDisconnect` cleanup. Expose no broad user directory.
- `typing/{projectId}/{uid}`: project-authorized writers/readers, timestamped, TTL/pruning design.
- No durable messages, invoices, files, scope, or client details in RTDB.

RTDB cannot query Firestore rules. **Design a trusted membership mirror/custom-token strategy** with revocation, short-lived access, and backend synchronization before permitting project typing. Do not use “authenticated == true” as a substitute for project membership. Keep default deny until emulator tests cover revocation and cross-project access.

## Trusted admin bootstrap (future)

1. Configure Firebase project and enable Google plus email/password Auth in staging. Require verified email for sensitive actions. Add real authorized domains; keep production/staging separate.
2. Founder signs in and verifies ownership of the intended account through an out-of-band channel. Obtain that real UID; do not derive it from an email or put a guessed UID into source.
3. From an explicitly authorized local/admin environment, use Firebase Admin SDK with application-default/workload identity credentials to set custom claims on the verified UID. Preserve unrelated claims. Record actor, target, timestamp, role, and approval without secrets.
4. Reauthenticate/refresh ID token; backend verifies revoked tokens and the privileged claim plus assigned project scope. Keep a separate least-privilege finance/content role where appropriate.
5. Client fields cannot assign roles. No signup endpoint accepts an admin flag. No “first signup becomes admin” behavior. Revoke tokens and claims on removal and audit it.

`scripts/admin-claims.mjs` now provides a trusted local dry-run-by-default bootstrap. It has NOT been applied: owner UID and trusted local deployment/admin credentials are not supplied. See `FIREBASE-SETUP.md` before use. No client can execute the Admin SDK script.

## Phase 2 security test gate

Emulator tests must cover anonymous reads/writes, owner versus stranger, collaborators, removed collaborators, unverified users, project reassignment, client attempts to change status/price/member IDs/role, hidden internal notes, forged message author/file ID, quote transitions, notification recipient, content draft leakage, audit append-only behavior, RTDB membership changes, and rule limits. Only then replace deny-all rules.

## Frontend and hosting posture

React encodes text. JSON-LD escapes `<`. User strings are not injected as HTML. No trackers or third-party fonts. Local drafts are unencrypted and explicitly opt-in: do not store sensitive content, avoid shared devices, clear after use. Draft parser allowlists fields, rejects wrong types and oversized values, and does not copy unknown role/prototype fields.

Hosting sets CSP, `nosniff`, a restricted Permissions Policy, referrer policy, and private-route robots headers. Static Next.js hydration currently requires inline scripts; CSP permits `script-src 'unsafe-inline'`. A hash-based build CSP is future hardening, not a claimed strict CSP. The CSP now allowlists Firebase Auth, the supplied auth domain and optional App Check/reCAPTCHA origins. Unconfigured storage, AI and mail origins remain blocked. Validate these headers on actual Hosting and review any future allowlist change. `frame-ancestors 'none'` is for real hosting, not the Arena iframe preview. Firebase supplies production HTTPS. No cookie sessions/CSRF-relevant backend exists yet; design CSRF, exact CORS, token validation, request limits, and rate limits with the backend.

Dependencies are lockfile-pinned. Run `npm audit`, a CI secret scanner, dependency checks, and code review before each deploy. Firebase web API identifiers are public configuration, not authorization; protect them with allowed APIs/domains, App Check where supported, and tested rules. Provider tokens, admin credentials, payment credentials, and delete tokens are always backend-only.
