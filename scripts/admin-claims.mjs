/** Trusted owner tool. Default is offline dry-run. No browser import or signup promotion. */
import { parseArgs } from "node:util";
import { validateAdminTarget } from "./admin-policy.mjs";
const { values } = parseArgs({
  options: {
    uid: { type: "string" },
    project: { type: "string", default: "teknoryn" },
    apply: { type: "boolean", default: false },
    check: { type: "boolean", default: false },
    revoke: { type: "boolean", default: false },
    "confirm-uid": { type: "string" },
    "expected-email": { type: "string" },
  },
});
if (!values.uid || values.uid.length > 128 || values.project !== "teknoryn") {
  console.error(
    "Usage: --project teknoryn --uid REAL_UID [--check --expected-email EMAIL] [--apply --confirm-uid SAME_UID --expected-email EMAIL] [--revoke]",
  );
  process.exit(1);
}
if (!values.apply && !values.check) {
  console.log(
    `DRY RUN ONLY: would ${values.revoke ? "revoke" : "grant"} admin for the selected UID. No credentials loaded, lookup or change performed. --check verifies the UID/email through Firebase without granting.`,
  );
  process.exit(0);
}
if (
  !values["expected-email"] ||
  (values.apply && values["confirm-uid"] !== values.uid)
) {
  console.error(
    "Refused: expected-email is required for live lookup; apply also requires matching confirm-uid.",
  );
  process.exit(1);
}
async function main() {
  const { initializeApp, applicationDefault } =
    await import("firebase-admin/app");
  const { getAuth } = await import("firebase-admin/auth");
  initializeApp({
    credential: applicationDefault(),
    projectId: values.project,
  });
  const auth = getAuth();
  const user = await auth.getUser(values.uid);
  validateAdminTarget(user, values["expected-email"], values.revoke);
  if (!values.apply) {
    console.log(
      `Firebase verified UID/email match and enabled/verified target. Current admin claim: ${user.customClaims?.admin === true ? "true" : "false"}. No role was changed.`,
    );
    return;
  }
  const { getFirestore, FieldValue } = await import("firebase-admin/firestore");
  const audit = getFirestore().collection("auditLogs").doc();
  // Fail before touching Auth if the protected audit destination is unavailable.
  await audit.set({
    action: values.revoke ? "admin_revoke_requested" : "admin_grant_requested",
    targetUid: user.uid,
    actor: process.env.GITHUB_ACTOR || "trusted-local-owner",
    run: process.env.GITHUB_RUN_ID || null,
    source:
      process.env.GITHUB_ACTIONS === "true"
        ? "protected-github-workflow"
        : "local-adc",
    createdAt: FieldValue.serverTimestamp(),
  });
  const claims = { ...user.customClaims };
  if (values.revoke) delete claims.admin;
  else claims.admin = true;
  await auth.setCustomUserClaims(user.uid, claims);
  let partial = false;
  try {
    await auth.revokeRefreshTokens(user.uid);
  } catch {
    partial = true;
    console.error(
      "ROLE CHANGED but refresh-token revocation failed. Review existing sessions immediately.",
    );
  }
  try {
    await audit.update({
      action: values.revoke ? "admin_claim_revoked" : "admin_claim_granted",
      completedAt: FieldValue.serverTimestamp(),
      revocationConfirmed: !partial,
    });
  } catch {
    partial = true;
    console.error(
      "ROLE CHANGED but completion audit failed; reconcile the protected request record.",
    );
  }
  const fresh = await auth.getUser(user.uid);
  if ((fresh.customClaims?.admin === true) !== !values.revoke)
    throw new Error("Role verification mismatch; inspect Auth immediately.");
  console.log(
    "Firebase confirmed the requested custom claim change. The user must sign out and sign in again. This does not create project/payment/CMS permissions.",
  );
  if (partial) process.exitCode = 1;
}
main().catch((error) => {
  console.error(
    error instanceof Error && /^(REFUSED:|A valid expected)/.test(error.message)
      ? error.message
      : "Owner operation failed. No success is assumed; inspect Auth/audit state before retrying. Check key IAM, verified UID/email and existing Firestore audit access. Credential contents are never printed.",
  );
  process.exitCode = 1;
});
