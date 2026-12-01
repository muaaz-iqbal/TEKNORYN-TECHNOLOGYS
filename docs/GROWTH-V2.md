# TEKNORYN Growth v2 — December 2026 (version 0.3.0)

This release adds region-aware commercial capability to the public site while
keeping every existing privacy and honesty boundary intact.

## Admin AI settings (v2.2 — API keys from the admin panel)

The Admin Control Toolkit gains an **AI agent** tab that manages live AI without a redeploy:

- **Runtime switch (`settings/ai`):** provider (`firebase-ai` or `gemini-key`), stable Gemini model and an enabled toggle. Verified users' AI Help reads it at request time; if it is missing or undeployable, the build-time environment applies unchanged. Writable only by verified admins.
- **Direct key vault (`settings/aiSecret`):** an optional provider key stored in an admin-only Firestore document. Write-only UI (never displayed back — only the masked tail), shape-checked (`AIza…`), removable, auditable `updatedAt`/`updatedBy`.
- **Boundary kept honestly:** a direct key **cannot** power public inference in this static build — the production CSP only allows the Firebase AI Logic endpoint, and a raw key in every visitor's browser would be public. Public AI goes through the Firebase AI Logic backend, whose serving key is configured once in **Firebase Console → AI Logic**. The stored direct key exists for administrator-side checks and a future trusted backend (Admin SDK reads bypass client rules).
- **Rules gate:** `settings/ai` (verified read, admin write) and `settings/aiSecret` (admin-only) are new Firestore rules with emulator coverage (`tests/rules/settings.test.mjs`). They deploy only through the owner's protected `deploy_enquiries` workflow after review — until then the panel shows an honest "rules not deployed" warning and nothing is stored.
- **Test live inference:** one fixed ping through the real gate (verified account, App Check, budget limits) so the owner can confirm the switch end-to-end.

## Admin panel v2.1 (December 2026)

The `/admin` panel now mounts an **Admin Control Toolkit** above the enquiry inbox, for verified boolean-claim admins only:

- **Overview** — live counts (latest 25: new / in review / closed, newest enquiry time) from the same Firestore admin query the inbox already uses. No new collections, rules or analytics; if rules are missing, it shows an honest warning and invents nothing.
- **Quote helper** — pick any of 60 regions + a service and copy a ready quote line with the 10% first-project discount and the normal rate, straight from the published pricing table.
- **Site status** — read-only view of build-time public config (business email, WhatsApp, production origin/indexability, AI Help on/off, Search Console verification presence). Changing values = update env + redeploy; secrets are never shown.
- **Inbox upgrades** — status filter chips (All / new / in review / closed) and a client-side search across name, type, email and reference on the loaded page.

## What is new (v2.0)

| Feature                     | Where                  | Notes                                                                                                                                                                                                                                                                                   |
| --------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Region-aware launch pricing | `/pricing`             | 60 countries + International (USD). Visitor's region is detected **only** from browser language and IANA timezone — no IP lookup, no network call, no storage. Prices are launch starting points in local currency with a **10% first-project discount** shown against the normal rate. |
| Planner Assistant           | `/assistant`           | Public, indexed page. Fixed scripted planner (not live AI) that asks 5 questions (build type, region, budget band, timeline, must-haves, optional contact) and produces a structured draft brief the visitor can copy or carry into `/start-project`. Runs entirely in the browser.     |
| Founder profile v2          | `/founder`             | Published with the founder's approval, sourced from his public GitHub record (`github.com/muaaz-iqbal`): base, education, focus areas, public build record (Mizanora, Asaan Lang, BarakatWave TV, SIRAVEX, MI Trade Master) and public contact channels.                                |
| Pricing & technology blogs  | `/insights`            | Three new articles: Pakistan pricing guide, international pricing guide, full technology catalogue. Included in the sitemap automatically.                                                                                                                                              |
| Search Console verification | build time             | Set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` and rebuild — the verification `meta` tag is embedded via Next metadata.                                                                                                                                                                     |
| Contact & WhatsApp          | `/contact`, `/founder` | Founder-approved WhatsApp number displayed with a `wa.me` link.                                                                                                                                                                                                                         |

## Enabling Google Search Console (owner steps)

1. Search Console → Add property → **URL prefix** → choose the approved
   production origin.
2. Verification → **HTML tag** → copy the `content="…"` token.
3. Put the token in `.env.local` as
   `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=<token>` (and in GitHub Variables or
   Secrets for the deploy workflow — it is a public-in-build value like the
   other `NEXT_PUBLIC_*` identifiers).
4. Rebuild and deploy. The tag must appear on the live homepage before you
   click **Verify**.
5. Submit `sitemap.xml` and request indexing for key pages. There is no
   ranking guarantee; indexing simply makes the published pages eligible.

Alternative method: drop the `google<code>.html` file into `public/` before
rebuild — both methods work with static hosting.

## What is deliberately NOT in this release

- **IP-address logging / visitor analytics.** A real IP→country analytics
  dashboard needs a server-side or provider path, a privacy-policy update and
  a consent decision. This release uses only browser-local detection. A
  Firestore-based aggregate page-event counter plus an admin dashboard is the
  planned next phase and requires: a new reviewed `analyticsEvents` rules
  addition, App Check review, retention limits and the owner's explicit
  deployment of those rules — same process as the enquiries release.
- **Live AI agent.** `/ai-help` remains the only AI surface and stays
  owner-controlled and off by default. The full requirements-agent master
  prompt is written down in [AI-AGENT-MASTER-PROMPT.md](AI-AGENT-MASTER-PROMPT.md)
  so activation later is a config task, not a redesign.
- **Payments.** Nothing on the site processes money; payment instructions
  remain part of the written proposal.

## Honest boundaries kept

- Prices are launch starting points, approximations at December 2026
  reference rates, and always subordinate to the written quote.
- The assistant is fixed logic — it does not pretend to be AI and never
  invents replies, availability or outcomes.
- Detection is browser-local; no IP addresses are looked up, transmitted or
  stored by the pricing feature.
