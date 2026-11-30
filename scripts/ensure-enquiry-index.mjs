/** Create/wait for ONE specific composite index. Never deletes or replaces indexes. */
import { applicationDefault } from "firebase-admin/app";
async function main() {
  const credential = applicationDefault();
  const { access_token: token } = await credential.getAccessToken();
  const base =
    "https://firestore.googleapis.com/v1/projects/teknoryn/databases/(default)/collectionGroups/enquiries/indexes";
  async function request(url, options = {}) {
    const response = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
    if (!response.ok) throw new Error();
    return response.json();
  }
  let found;
  let pageToken = "";
  do {
    const page = await request(
      base + (pageToken ? "?pageToken=" + encodeURIComponent(pageToken) : ""),
    );
    found = (page.indexes || []).find((index) => {
      const fields = index.fields.filter(
        (field) => field.fieldPath !== "__name__",
      );
      return (
        index.queryScope === "COLLECTION" &&
        fields.length === 2 &&
        fields[0].fieldPath === "ownerId" &&
        fields[0].order === "ASCENDING" &&
        fields[1].fieldPath === "createdAt" &&
        fields[1].order === "DESCENDING"
      );
    });
    pageToken = page.nextPageToken || "";
  } while (!found && pageToken);
  if (found) {
    if (found.state === "READY") {
      console.log(
        "Required enquiry index already ready; existing indexes unchanged.",
      );
      return;
    }
    for (let attempt = 0; attempt < 120; attempt++) {
      await new Promise((resolve) => setTimeout(resolve, 3000));
      const current = await request(
        "https://firestore.googleapis.com/v1/" + found.name,
      );
      if (current.state === "READY") {
        console.log("Enquiry index is ready.");
        return;
      }
      if (current.state === "NEEDS_REPAIR") throw new Error();
    }
    throw new Error();
  }
  const operation = await request(base, {
    method: "POST",
    body: JSON.stringify({
      queryScope: "COLLECTION",
      fields: [
        { fieldPath: "ownerId", order: "ASCENDING" },
        { fieldPath: "createdAt", order: "DESCENDING" },
      ],
    }),
  });
  if (
    !operation.name?.startsWith(
      "projects/teknoryn/databases/(default)/operations/",
    )
  )
    throw new Error();
  for (let attempt = 0; attempt < 120; attempt++) {
    const result = await request(
      "https://firestore.googleapis.com/v1/" + operation.name,
    );
    if (result.error) throw new Error();
    if (result.done) {
      console.log(
        "Required enquiry index created and ready; no existing index deleted.",
      );
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }
  throw new Error();
}
main().catch(() => {
  console.error(
    "Required enquiry index is not confirmed ready. Check the existing native default DB, index IAM and index build status in Firestore Console. No existing indexes were deleted. An in-progress build may finish later.",
  );
  process.exitCode = 1;
});
