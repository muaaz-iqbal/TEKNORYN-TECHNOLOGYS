# TEKNORYN TECHNOLOGIES · current delivery status

Updated 2026-12-03. Branch: `arena/3c9d23b2-teknoryn-technologys`.

## Pro Level v3 upgrade — current branch

A big public + admin upgrade on top of the enquiry release:

- **Pro-level animation system**: ambient drifting-gradient + grid background,
  gradient text, shimmer, glass surfaces, scroll-reveal, animated counters,
  live pulse badges, floating orbs, app-like shells and animated deal/model
  cards. Respects `prefers-reduced-motion` and the in-page motion pause.
- **New public pages**: `/ai` (Muaaz Iqbal's AI model catalog — Claude Opus,
  Claude Sonnet, Gemini/Firebase AI Logic), `/chat` (Studio Chat — latest
  project showcase, app-like animated chat, local demo), `/face-search`
  (local, privacy-first camera capture + on-device matching demo).
- **Home page**: AI model launch, latest-project showcase, animated offer/deal
  cards, animated studio stats.
- **Admin panel**: new **Analytics** tab (bounded public page-view tracking —
  path + coarse device + rate-limit token only, no IP/location/personal data,
  admin-read), **Variables** tab (admin-settable site variables in
  `settings/site`), **Search Console** tab (sitemap/robots URLs + runtime
  verification token in `settings/searchConsole`), and an expanded **AI** tab
  with a multi-provider model catalog (firebase-ai, gemini-key, anthropic,
  openai).
- **SEO/sitemap**: new public routes added to `sitemap.xml` and `robots.txt`.

All new Firestore rules (analytics, settings/site, settings/searchConsole)
follow the existing deny-by-default + explicit-allow pattern. Live AI stays
owner-gated and off by default; non-firebase providers are admin-side config
for a future trusted backend, never public browser inference.

Latest local checks: **65 unit/contract tests**, typecheck, lint, build,
static export (52 HTML / 2,709 references). Browser/e2e and live deployment
gates still apply before release.

## Studio 0.2 upgrade — current branch

New **10 distinct original banner artworks** (20 responsive WebP variants, under 340 KiB combined), interactive ten-direction Possibility Studio, service/public banners, AI Help feature section and pause/reduced-motion/no-JS/mobile coverage. Package 0.2.0, same approved brand. Optional real `firebase/ai` + Gemini Developer backend adapter with text-only input, consent, app sign-in gate, App Check token requirement, bounded context/output and cancellation. **Live inference is OFF by default**; no provider/model/enforcement/quota/free-tier or real answer is claimed. Written planning guides do not use a model. Genkit/autonomous agent runtimes are not implemented/deployed. [Details, limits and activation](STUDIO-AI-RELEASE.md).

Latest local checks: **41 unit/contract tests, 24 Chromium tests, lint/typecheck/build**, 45 HTML / 1,965 references. Browser AI coverage is default-off/guides/no-request, not enabled production inference. Current-head CI must still complete before release.

Credential cleanup: a renamed tracked upstream env file was removed from the current index, blank `.env.example` restored, private values never echoed/copied. If values were real, owner must revoke/rotate and audit; Git history is not erased. No key rotation claimed. See SECURITY.md.

Readonly owner lookup succeeded in workflow run **46406466335**: the supplied UID matches the expected enabled verified-email account. No role change. Production environment now has a required owner reviewer and protected-branch deployment policy (rechecked); prior HTTP403 setting-write failure did not change it—the owner configured it. Production rules/index/admin/new-site changes remain separate explicit approved workflows.

## Current release: real enquiries, private text chat and owner workflow

Code is implemented for verified-account enquiry transmission, an owner/admin private inbox, append-only text chat, admin status changes, strict rate-limited Firestore rules, and a protected manual owner-admin workflow. **The new enquiry rules, cloud index and real owner claim have not been deployed/granted by the agent.** Previous public Hosting publish step succeeded in [run 46294465124](https://github.com/muaaz-iqbal/TEKNORYN-TECHNOLOGYS/actions/runs/46294465124); that does not establish this new release is live.

**Start here: [ENQUIRIES-LAUNCH.md](ENQUIRIES-LAUNCH.md).** Owner confirmed contact `mezanora.market@gmail.com`; it is now the code fallback. A UID was supplied privately in the conversation, not committed as a public role allowlist. The trusted workflow checks the UID/email against Firebase before any grant. Browser signup, email spelling and localStorage never assign admin.

## Implemented

- Verified sign-in required for a real submission; explicit separate transmission consent. Firebase batch acknowledgement—not a locally generated UUID—triggers the success receipt. Local save/download do not submit.
- Bounded immutable brief, owner UID/auth email/server timestamp, initial `new` status, per-UID atomic five-minute enquiry cooldown. Retry checks the original in-memory reference/payload; unknown results are not represented as success/failure. Reload is not a global exactly-once guarantee.
- Owner-filtered 25-per-page enquiry listener; verified strict-boolean admins may query all latest 25. No unverified/denied-admin inbox mounted. Status changes are admin-only and cannot rewrite ownership/brief; no client delete.
- Owner/admin latest-50 private chat with live bounded listener, server timestamp/author/role validation, 2,000-character maximum and atomic ten-second per-UID message cooldown. Append-only; closed threads cannot accept new messages. No fake typing, read receipts, files or email notifications.
- Composite ownerId/createdAt index specification. Protected deploy preflight requires an existing native default database, refuses unknown/unrelated existing rules and saves accepted previous rules source in private auditLogs, creates/waits only for the needed index (no deletion of existing indexes), and deploys Firestore rules only when `deploy_enquiries` is explicitly checked. No automatic database/location/billing provisioning.
- New main-only manual **Owner admin access** workflow: verify / grant / revoke using the existing Environment Secret at owner's explicit request. UID/email match, enabled/verified grant, matching UID confirmation, protected audit request before Auth mutation, preservation of other claims, revocation and completion audit/readback. No new IAM roles or credentials are provisioned. Subsequent partial failures are explicit; they do not imply the claim was unchanged.
- Confirmed email contact, updated local-vs-submitted privacy draft, affordable-by-scope pricing explanation (no invented starting prices), public sitemap regression coverage and polished responsive inbox/chat styling.
- Prior original brand/artwork/motion, no-JavaScript public rendering, public catalogue/concepts/articles/policies and real Auth SDK flows retained. Still static `out/` Hosting; no paid SSR runtime.

## Verification

| Check                          | Result                                                                                                                                                                                                                                                    |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript / lint / formatting | Pass locally at latest checks                                                                                                                                                                                                                             |
| Unit tests                     | 32 pass, including submission/admin policies, public-only config fallback and sitemap privacy                                                                                                                                                             |
| Browser tests                  | 21 pass against production export; Auth uses explicit network fixtures, Firestore requests blocked in those fixtures (no live production users/records)                                                                                                   |
| Actual rules emulator          | 12 rules tests passed in GitHub CI run 46403928173; uses Java 21 / pinned CLI / demo-teknoryn only, no cloud credentials                                                                                                                                  |
| Security coverage              | Cross-owner direct/list/chat access; anonymous/unverified; string vs boolean admin; immutable fields/status; forged timestamps/roles; extra/oversized fields; atomic cooldowns; append-only/closed chat; query limits; deny-default unrelated collections |
| Export                         | 44 HTML documents, 1,871 local references; one H1/metadata, no hidden streamed content, private routes noindex                                                                                                                                            |
| Dependencies                   | Latest local audit reported 0 known vulnerabilities after adding compatible rules test SDK                                                                                                                                                                |

The minimal local sandbox has no Java/emulator download access; real rules tests ran on the GitHub-hosted runner, not locally. Emulator success is not production IAM/index/domain verification. Browser tests do not exercise a real production signup/mail delivery, complete deployed enquiry conversation, or prove manual accessibility certification. Current new workflow/index/admin cloud operations have not been exercised against production by the agent.

## Remaining live gate

1. Review/merge the current release; confirm existing Firestore `(default)` native database/location and unrelated-rule impact.
2. New manual Hosting run from main with `deploy_enquiries` checked. Existing secret must already have reviewed rules/index/Firestore audit IAM. No automatic escalation or billing upgrade.
3. Owner manual verify/grant workflow with supplied UID + confirmed email; refresh signin and test ordinary-user denial/admin inbox.
4. Redacted real two-account submission/chat/status/closed-thread smoke check; validate real Hosting CSP (now includes exact Firestore endpoint), Auth/OAuth, email actions and approved-origin sitemap/robots. Search Console ownership/submission remains owner action, no ranking promise.

## Still not implemented / not enabled

Private attachments/scanning/download backend, project group/milestone management, RTDB presence/typing, payment/quote/invoice verification, operational CMS, Genkit/autonomous AI agents, community, automated welcome/chat emails, monitoring/retention/export automation and legal certification. No fake prices, banking, records, client proof, delivery guarantees or fully-complete-company claim. Legal copy remains review-required.

Existing RTDB rules stay deny-all. Unknown Firestore collections including mail, roles, projects and auditLogs deny browser access—even for app admins. Trusted Admin SDK audit writes bypass client rules and still require IAM. Cooldowns are not complete anti-bot/rate protection; monitor Spark quotas and review App Check before enforcement. No paid service, extension, Cloud Storage, SQL instance, trial or billing upgrade was initiated.

Historical Phase 0/1 and pre-enquiry Phase 2 reports are retained separately and do not describe the current enquiry implementation.
