import { test } from "node:test";
import assert from "node:assert/strict";
import {
  emptyBrief,
  parseDraft,
  validateBrief,
  briefExport,
  suggestCurrency,
} from "../src/lib/intake";
const good = {
  ...emptyBrief,
  problem: "We need a clearer way for our team to track delivery.",
  goals: "A shared milestone overview.",
  name: "Example client",
  email: "example@example.com",
};
test("a complete local brief passes validation", () =>
  assert.deepEqual(validateBrief(good), []));
test("empty required fields are rejected", () =>
  assert.equal(validateBrief(emptyBrief).length, 4));
test("invalid email is rejected", () =>
  assert.ok(
    validateBrief({ ...good, email: "bad" }).some((e) => e.includes("email")),
  ));
test("executable URL schemes and credential URLs are rejected", () => {
  for (const url of [
    "javascript:alert(1)",
    "data:text/html,test",
    "https://name:secret@example.com",
  ])
    assert.ok(validateBrief({ ...good, url }).length);
});
test("public HTTPS context URL is allowed", () =>
  assert.deepEqual(
    validateBrief({ ...good, url: "https://example.com/app" }),
    [],
  ));
test("a draft round trips safely", () =>
  assert.deepEqual(parseDraft(JSON.stringify(good)), good));
test("unknown draft keys are not copied", () =>
  assert.ok(
    !("role" in parseDraft(JSON.stringify({ ...good, role: "admin" }))),
  ));
test("malformed and oversized drafts are rejected", () => {
  for (const value of [
    "null",
    "[]",
    "{}",
    "invalid",
    JSON.stringify({ ...good, problem: "x".repeat(6001) }),
    JSON.stringify({ ...good, currency: "EUR" }),
    JSON.stringify({ ...good, nda: "yes" }),
  ])
    assert.throws(() => parseDraft(value));
});
test("download clearly marks the local copy as not a receipt and creates no reference", () => {
  const data = JSON.parse(briefExport(good));
  assert.match(data.documentType, /NOT A SUBMISSION RECEIPT/);
  assert.equal(data.referenceId, undefined);
  assert.equal(data.company, "TEKNORYN TECHNOLOGIES");
});
test("country suggests currency but has no exchange rate", () => {
  assert.equal(suggestCurrency(" Pakistan "), "PKR");
  assert.equal(suggestCurrency("United Kingdom"), "USD");
});
