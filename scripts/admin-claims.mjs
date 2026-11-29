/** Trusted local owner tool. Not imported by the browser or executed automatically. */
import { parseArgs } from "node:util";
const { values } = parseArgs({
  options: {
    uid: { type: "string" },
    project: { type: "string", default: "teknoryn" },
    apply: { type: "boolean", default: false },
    revoke: { type: "boolean", default: false },
    "confirm-uid": { type: "string" },
  },
});
if (!values.uid || values.uid.length > 128 || values.project !== "teknoryn") {
  console.error(
    "Usage: node scripts/admin-claims.mjs --project teknoryn --uid REAL_VERIFIED_UID [--apply --confirm-uid SAME_UID] [--revoke]",
  );
  process.exit(1);
}
if (!values.apply) {
  console.log(
    `DRY RUN ONLY: would ${values.revoke ? "revoke" : "grant"} admin for UID ${values.uid} in ${values.project}. No credentials loaded and no network operation performed. Verify UID ownership out of band first.`,
  );
  process.exit(0);
}
if (values["confirm-uid"] !== values.uid) {
  console.error(
    "Refused: --confirm-uid must exactly match --uid for an explicit write.",
  );
  process.exit(1);
}
const { initializeApp, applicationDefault } =
  await import("firebase-admin/app");
const { getAuth } = await import("firebase-admin/auth");
const { getFirestore, FieldValue } = await import("firebase-admin/firestore");
initializeApp({ credential: applicationDefault(), projectId: values.project });
const auth = getAuth();
const user = await auth.getUser(values.uid);
if (!values.revoke && (user.disabled || !user.emailVerified)) {
  throw new Error(
    "Refused: target must be enabled with a verified email before admin grant.",
  );
}
const claims = { ...user.customClaims };
if (values.revoke) delete claims.admin;
else claims.admin = true;
await auth.setCustomUserClaims(user.uid, claims);
// Always revoke existing refresh tokens after a role change. Privileged backends must check revocation.
try {
  await auth.revokeRefreshTokens(user.uid);
} catch {
  console.error(
    "Role changed, but token revocation FAILED. Review account immediately; do not assume old sessions are invalid.",
  );
  process.exitCode = 1;
}
try {
  await getFirestore()
    .collection("auditLogs")
    .add({
      action: values.revoke ? "admin_claim_revoked" : "admin_claim_granted",
      targetUid: user.uid,
      actor: "trusted-owner-bootstrap",
      source: "local-adc",
      createdAt: FieldValue.serverTimestamp(),
    });
} catch {
  console.error(
    "Role changed, but audit write FAILED. Record the approved change in your protected operational audit log before proceeding.",
  );
  process.exitCode = 1;
}
console.log(
  `Firebase confirmed admin claim ${values.revoke ? "revocation" : "grant"} for UID ${user.uid}. The user must sign in again. No credential values were printed.`,
);
