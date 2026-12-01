import test from "node:test";
import assert from "node:assert/strict";
import {
  ensureEnquiryIndex,
  matchesRequiredIndex,
  requiredIndex,
  indexDiagnostic,
} from "../scripts/ensure-enquiry-index.mjs";
const ready = { ...requiredIndex, state: "READY" };
const building = { ...requiredIndex, state: "CREATING" };
async function run(
  responses: { status?: number; body: unknown }[],
  attempts = 3,
) {
  const calls: { url: string; method: string; body?: string }[] = [];
  let tokens = 0;
  const task = ensureEnquiryIndex({
    getToken: async () => {
      tokens++;
      return "sensitive-token-marker";
    },
    fetchImpl: async (url, options = {}) => {
      calls.push({
        url: String(url),
        method: options.method || "GET",
        body: options.body as string | undefined,
      });
      assert.equal(
        (options.headers as Record<string, string>).Authorization,
        "Bearer sensitive-token-marker",
      );
      const response = responses.shift();
      assert.ok(response, "Unexpected extra API request");
      return new Response(JSON.stringify(response.body), {
        status: response.status || 200,
      });
    },
    wait: async () => {},
    attempts,
    log: () => {},
  });
  return { task, calls, tokens: () => tokens };
}
test("ready exact index is read only; unrelated field order/scope/name direction rejected", async () => {
  assert.ok(matchesRequiredIndex(ready));
  for (const index of [
    null,
    { ...ready, fields: [] },
    { ...ready, queryScope: "COLLECTION_GROUP" },
    { ...ready, fields: [...requiredIndex.fields].reverse() },
    {
      ...ready,
      fields: [
        ...requiredIndex.fields,
        { fieldPath: "__name__", order: "ASCENDING" },
      ],
    },
  ])
    assert.equal(matchesRequiredIndex(index), false);
  const result = await run([{ body: { indexes: [ready] } }]);
  await result.task;
  assert.equal(result.calls.length, 1);
  assert.equal(result.calls[0].method, "GET");
});
test("create only exact index and wait for authoritative READY; no operation-name assumption", async () => {
  const result = await run([
    { body: {} },
    {
      body: {
        name: "projects/123456/databases/canonical-id/operations/opaque",
      },
    },
    { body: { indexes: [building] } },
    { body: { indexes: [ready] } },
  ]);
  await result.task;
  assert.deepEqual(
    result.calls.map((call) => call.method),
    ["GET", "POST", "GET", "GET"],
  );
  assert.deepEqual(JSON.parse(result.calls[1].body!), requiredIndex);
  assert.equal(result.tokens(), 4);
  assert.ok(
    result.calls.every((call) =>
      call.url.startsWith(
        "https://firestore.googleapis.com/v1/projects/teknoryn/databases/(default)/collectionGroups/enquiries/indexes",
      ),
    ),
  );
});
test("existing building index is waited for, never recreated", async () => {
  const result = await run([
    { body: { indexes: [building] } },
    { body: { indexes: [ready] } },
  ]);
  await result.task;
  assert.ok(result.calls.every((call) => call.method === "GET"));
});
test("paginated listing preserves token safely and ignores unrelated indexes", async () => {
  const result = await run([
    {
      body: {
        indexes: [{ ...ready, queryScope: "COLLECTION_GROUP" }],
        nextPageToken: "a&?b",
      },
    },
    { body: { indexes: [ready] } },
  ]);
  await result.task;
  assert.ok(result.calls[1].url.endsWith("?pageToken=a%26%3Fb"));
});
test("HTTP403 IAM error is actionable and exposes no sensitive response content", async () => {
  const result = await run([
    {
      status: 403,
      body: {
        error: {
          status: "PERMISSION_DENIED",
          message:
            "private-key-marker sensitive-token-marker person@example.com",
        },
      },
    },
  ]);
  await assert.rejects(result.task, (error: unknown) => {
    const message = indexDiagnostic(error);
    assert.match(message, /list: HTTP 403 PERMISSION_DENIED/);
    assert.match(message, /roles\/datastore.indexAdmin/);
    for (const value of [
      "private-key-marker",
      "sensitive-token-marker",
      "person@example.com",
    ])
      assert.ok(!message.includes(value));
    return true;
  });
  assert.equal(result.calls.length, 1);
});
test("create permission failure never proceeds or claims success", async () => {
  const result = await run([
    { body: {} },
    { status: 403, body: { error: { status: "PERMISSION_DENIED" } } },
  ]);
  await assert.rejects(result.task, (e: unknown) =>
    /create: HTTP 403/.test(indexDiagnostic(e)),
  );
  assert.equal(result.calls.length, 2);
});
test("409 concurrent create is rechecked rather than treated as success", async () => {
  const result = await run([
    { body: {} },
    { status: 409, body: { error: { status: "ALREADY_EXISTS" } } },
    { body: { indexes: [ready] } },
  ]);
  await result.task;
  assert.equal(result.calls.length, 3);
});
test("API quota failure reported without raw message", async () => {
  const result = await run([
    {
      status: 429,
      body: { error: { status: "RESOURCE_EXHAUSTED", message: "private" } },
    },
  ]);
  await assert.rejects(result.task, (e: unknown) =>
    /HTTP 429 RESOURCE_EXHAUSTED.*quota/.test(indexDiagnostic(e)),
  );
});
test("index repair state and timeout fail closed, never remove/recreate", async () => {
  for (const state of ["NEEDS_REPAIR", "CREATING"]) {
    const result = await run(
      [
        { body: { indexes: [{ ...ready, state }] } },
        { body: { indexes: [building] } },
        { body: { indexes: [building] } },
      ],
      2,
    );
    await assert.rejects(result.task, (e: unknown) =>
      indexDiagnostic(e).includes(
        state === "NEEDS_REPAIR" ? "NEEDS_REPAIR" : "TIMEOUT",
      ),
    );
    assert.ok(result.calls.every((call) => call.method === "GET"));
  }
});
test("malformed pagination and responses fail closed", async () => {
  for (const responses of [
    [{ body: { indexes: "invalid" } }],
    [
      { body: { nextPageToken: "repeat" } },
      { body: { nextPageToken: "repeat" } },
    ],
  ]) {
    const result = await run(responses);
    await assert.rejects(result.task);
  }
  assert.ok(
    !indexDiagnostic(new Error("secret-token-marker")).includes(
      "secret-token-marker",
    ),
  );
});
