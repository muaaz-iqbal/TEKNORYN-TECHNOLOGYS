/** Runs only after protected owner approval/ADC auth. No billing/resource creation. */
import { initializeApp, applicationDefault } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { createHash } from "node:crypto";
async function main() {
  const credential = applicationDefault();
  initializeApp({ projectId: "teknoryn", credential });
  const { access_token: token } = await credential.getAccessToken();
  async function read(url, missing = false) {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (missing && response.status === 404) return null;
    if (!response.ok) throw new Error();
    return response.json();
  }
  const database = await read(
    "https://firestore.googleapis.com/v1/projects/teknoryn/databases/(default)",
  );
  if (database.type !== "FIRESTORE_NATIVE") throw new Error();
  const release = await read(
    "https://firebaserules.googleapis.com/v1/projects/teknoryn/releases/cloud.firestore",
    true,
  );
  const rules = release
    ? await read(
        `https://firebaserules.googleapis.com/v1/${release.rulesetName}`,
      )
    : null;
  // Protected rollback source, not a public artifact/log. Fail if backup cannot be stored.
  await getFirestore()
    .collection("auditLogs")
    .add({
      action: "enquiry_rules_deploy_approved",
      actor: process.env.GITHUB_ACTOR || "trusted-owner",
      run: process.env.GITHUB_RUN_ID || null,
      previousRelease: release,
      previousSource: rules?.source || null,
      previousSourceSha256: createHash("sha256")
        .update(JSON.stringify(rules?.source || null))
        .digest("hex"),
      createdAt: FieldValue.serverTimestamp(),
    });
  console.log(
    "Existing native default database verified; previous rules backed up to protected auditLogs. No database/billing resource created.",
  );
}
main().catch(() => {
  console.error(
    "Enquiry deployment preflight refused. Confirm an EXISTING native (default) Firestore database, rules read/deploy IAM and protected audit write access. Back up/review unrelated collections before approving replacement rules. No success is assumed; no billing upgrade or database creation attempted.",
  );
  process.exitCode = 1;
});
