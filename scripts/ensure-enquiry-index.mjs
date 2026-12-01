/** Add/wait for ONE specific index. No DELETE/PATCH or IAM/resource provisioning. */
import { applicationDefault } from "firebase-admin/app";
import { pathToFileURL } from "node:url";
export const indexCollection =
  "projects/teknoryn/databases/(default)/collectionGroups/enquiries/indexes";
const endpoint = `https://firestore.googleapis.com/v1/${indexCollection}`;
export const requiredIndex = {
  queryScope: "COLLECTION",
  fields: [
    { fieldPath: "ownerId", order: "ASCENDING" },
    { fieldPath: "createdAt", order: "DESCENDING" },
  ],
};
const statuses = new Set([
  "PERMISSION_DENIED",
  "UNAUTHENTICATED",
  "INVALID_ARGUMENT",
  "FAILED_PRECONDITION",
  "NOT_FOUND",
  "ALREADY_EXISTS",
  "RESOURCE_EXHAUSTED",
  "UNAVAILABLE",
  "INTERNAL",
  "DEADLINE_EXCEEDED",
]);
class IndexFailure extends Error {
  constructor(stage, code = "UNCONFIRMED", http = 0) {
    super("Index readiness not confirmed");
    this.stage = stage;
    this.code = code;
    this.http = http;
  }
}
export function indexDiagnostic(error) {
  // Only bounded stages/statuses under our control; never echo API messages,
  // URLs, tokens, credential JSON, IAM principal names or response bodies.
  const known = error instanceof IndexFailure;
  const stage = known ? error.stage : "credentials-or-transport";
  const code = known ? error.code : "UNCONFIRMED";
  const http = known && error.http ? ` HTTP ${error.http}` : "";
  const hint =
    code === "PERMISSION_DENIED"
      ? "Ask the project owner to review existing index list/create permissions (roles/datastore.indexAdmin is the purpose-specific predefined role). No IAM change was attempted."
      : code === "RESOURCE_EXHAUSTED"
        ? "Review index quota in Firestore Console; no billing upgrade was attempted."
        : code === "TIMEOUT"
          ? "An index may still be building. Inspect its state in Firestore Console before retrying."
          : code === "INVALID_ARGUMENT" || code === "FAILED_PRECONDITION"
            ? "Review the native default database edition and requested index schema in Firestore Console."
            : "Inspect the existing native default database and index state in Firestore Console. No success is assumed.";
  return `Enquiry index failed at ${stage}:${http} ${code}. ${hint} No existing index was deleted; rules/Hosting have not been published by this step.`;
}
export function matchesRequiredIndex(index) {
  if (
    !index ||
    index.queryScope !== "COLLECTION" ||
    !Array.isArray(index.fields)
  )
    return false;
  const fields = index.fields.filter((field) => field.fieldPath !== "__name__");
  const nameField = index.fields.find(
    (field) => field.fieldPath === "__name__",
  );
  return (
    fields.length === 2 &&
    fields.every(
      (field, i) =>
        field.fieldPath === requiredIndex.fields[i].fieldPath &&
        field.order === requiredIndex.fields[i].order &&
        !field.arrayConfig,
    ) &&
    (!nameField || nameField.order === "DESCENDING") &&
    (!index.apiScope || index.apiScope === "ANY_API")
  );
}
/** Injectable transport/timer for actual request-contract tests without cloud credentials. */
export async function ensureEnquiryIndex({
  getToken,
  fetchImpl = fetch,
  wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  attempts = 120,
  log = console.log,
}) {
  async function request(url, stage, options = {}) {
    let response;
    try {
      const token = await getToken();
      response = await fetchImpl(url, {
        ...options,
        signal: AbortSignal.timeout(20000),
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
    } catch {
      throw new IndexFailure(stage, "UNCONFIRMED");
    }
    let body;
    try {
      body = await response.json();
    } catch {
      throw new IndexFailure(stage, "INVALID_RESPONSE", response.status);
    }
    if (!response.ok)
      throw new IndexFailure(
        stage,
        statuses.has(body?.error?.status) ? body.error.status : "API_ERROR",
        response.status,
      );
    return body;
  }
  async function findIndex() {
    let pageToken = "";
    const seen = new Set();
    do {
      if (seen.has(pageToken) || seen.size >= 100)
        throw new IndexFailure("list", "INVALID_PAGINATION");
      seen.add(pageToken);
      const page = await request(
        endpoint +
          (pageToken ? `?pageToken=${encodeURIComponent(pageToken)}` : ""),
        "list",
      );
      if (!page || (page.indexes !== undefined && !Array.isArray(page.indexes)))
        throw new IndexFailure("list", "INVALID_RESPONSE");
      const found = (page.indexes || []).find(matchesRequiredIndex);
      if (found) return found;
      pageToken = page.nextPageToken || "";
      if (typeof pageToken !== "string")
        throw new IndexFailure("list", "INVALID_RESPONSE");
    } while (pageToken);
    return null;
  }
  function ready(index) {
    if (index?.state === "NEEDS_REPAIR")
      throw new IndexFailure("readiness", "NEEDS_REPAIR");
    return index?.state === "READY";
  }
  const existing = await findIndex();
  if (ready(existing)) {
    log("Required enquiry index is READY; existing indexes unchanged.");
    return;
  }
  if (!existing) {
    try {
      await request(endpoint, "create", {
        method: "POST",
        body: JSON.stringify(requiredIndex),
      });
      log(
        "Required enquiry index creation accepted; waiting for READY, not assuming success.",
      );
    } catch (error) {
      // Another approved operator/build may have created it between list and POST.
      // A conflict alone is not success: list/recheck the exact index below.
      if (!(
        error instanceof IndexFailure &&
        error.http === 409 &&
        error.code === "ALREADY_EXISTS"
      ))
        throw error;
      log(
        "Index already exists after concurrent creation; checking exact schema/readiness.",
      );
    }
  } else
    log(
      "Required enquiry index is building; waiting without creating a duplicate.",
    );
  // Poll authoritative index state instead of trusting/constructing an operation
  // resource name (API may return canonical IDs). Never fetch a response-provided URL.
  for (let i = 0; i < attempts; i++) {
    if (ready(await findIndex())) {
      log(
        "Required enquiry index is confirmed READY. No existing index deleted.",
      );
      return;
    }
    await wait(3000);
  }
  throw new IndexFailure("readiness", "TIMEOUT");
}
async function main() {
  const credential = applicationDefault();
  await ensureEnquiryIndex({
    getToken: async () => (await credential.getAccessToken()).access_token,
  });
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main().catch((error) => {
    const message = indexDiagnostic(error);
    console.error(message);
    if (process.env.GITHUB_ACTIONS === "true")
      console.error(`::error title=Enquiry index readiness::${message}`);
    process.exitCode = 1;
  });
}
