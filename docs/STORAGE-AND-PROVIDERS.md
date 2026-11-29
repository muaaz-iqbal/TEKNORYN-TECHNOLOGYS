# Storage and provider implementation plan

**Status:** contract + explicit disabled adapter only. `src/lib/providers/storage.ts` throws `NotConfiguredError` for all operations. It does not validate real file bytes, upload, scan, authorize users, create buckets, or issue downloads. No frontend API key or token is read.

The public site has no file picker. Private documents must not be routed to ImgBB as a shortcut. No AI, email, payment, or storage endpoint is live.

## Phase 4 trust boundary

Browser → same-origin/reviewed HTTPS backend → Firebase ID-token verification (and App Check where applicable) → project membership/purpose/role check → limits and validation → provider adapter → confirmed metadata → Firestore. A client-provided object path is never an authorization source.

Implement provider-independent methods already described by `StorageService`:

- `uploadPublicImage`: restricted publishing purpose, admin approval and client permission; actual ImgBB POST multipart and verified success response.
- `uploadPrivateAttachment`: authorized project, PRIVATE HF bucket; backend-generated random key, server-only HF credentials.
- `getFileMetadata`: authorize opaque metadata ID before returning safe fields.
- `createAuthorizedDownload`: default to an authenticated, no-store streaming backend proxy. Do not invent a signed URL facility. If a provider's current API supports short-expiry delegation, document/verify it separately before use.
- `deleteFile`: reauthorize, provider-confirm deletion, audit, then reconcile metadata. Preserve a safe cleanup queue for partial failures. Never return a secret delete URL.

Private provider object keys live in a backend-only record. Client metadata contains an opaque reference, safe filename/MIME/size, uploader, timestamps, status and scanning state. Public ImgBB URLs only belong in reviewed public records. Do not publish ImgBB deletion links/tokens.

## Current official API evidence

- [ImgBB](https://api.imgbb.com/): v1 upload, 32MB maximum; prefer POST for local uploads. Plan an initial 8MB image cap with allowlisted JPEG/PNG/WebP (no SVG/HTML at first). API key remains on server. Sanitize returned public HTTPS URLs and avoid recording raw provider responses containing deletion secrets.
- [HF buckets](https://huggingface.co/docs/hub/storage-buckets): non-versioned mutable storage, CLI/Python and S3-compatible methods; private flag is mandatory for attachments.
- [HF S3 gateway](https://huggingface.co/docs/hub/storage-buckets-s3): generated S3 access key and secret derived from a scoped HF token; namespace endpoint, path addressing, documented checksum constraints. Never assume complete AWS feature equivalence. Prefer a pinned official Python Hub SDK behind the authenticated service if simpler.
- [Spaces](https://huggingface.co/docs/hub/spaces-storage): ephemeral disk, attach persistent buckets. Optional processing only; not the sole stored copy. Free runtime sleep, cold starts, access restrictions, quotas, and privacy suitability must be evaluated before any client dependency.

## Required upload controls (not implemented yet)

1. Verify ID token/revocation, project membership, upload purpose and current role for each request; enforce App Check only after supported-flow testing.
2. Per-user/project byte and request quotas, global cap, concurrency bound, authenticated rate limits, backend timeout, configurable size/type caps. Do not allocate unlimited memory for uploads.
3. Inspect magic bytes/MIME; validate content where practical. File extension alone is not sufficient. DOCX/XLSX/PPTX are ZIP containers and require proper format validation with bounded processing. Block executable and active HTML/SVG formats initially. Reject path traversal, malformed archives, polyglots where detectable, huge decompressed content, and unexpected content types.
4. Sanitize display names; generated cryptographically random storage keys. Do not allow the client to pick a bucket/path or fetch arbitrary upload URLs (SSRF).
5. Scanner integration if feasible. Until then label files **unscanned**, never auto-execute/extract/preview archives, and deliver downloads as attachments with `nosniff` and sanitized Content-Disposition.
6. Retry/cancel/progress and explicit `pending → confirmed/failed` state. Never declare success before provider confirmation. Idempotency and partial-write reconciliation.
7. Publication OFF by default; explicit approval + recorded client permission for portfolio use.
8. Deletion/retention/backup lifecycle with restore drills. Buckets are not versioned backups.

## Other future provider adapters

AI: narrowly scoped task/context, disclosure and consent, validated outputs, timeouts, token/budget limits, human approval for external actions. No fake assistant conversation in Phase 1.

Payments: manual instructions only after configuration; proof means pending, not paid. All status changes authorized and audited. Hosted card checkout only after Pakistan/international eligibility and API/terms review. Payoneer is not assumed to be a checkout gateway. No card data enters this app.

Email: trusted service/backend only with verified sender and real delivery outcome. Currently no email is sent. The optional mailto contact link merely opens the user's configured mail client.
