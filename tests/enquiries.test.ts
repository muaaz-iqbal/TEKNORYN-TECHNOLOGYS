import { assertKnownRulesSource } from "../scripts/rules-release-policy.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import {
  submissionBrief,
  enquiryError,
  businessEmail,
} from "../src/lib/enquiries";
import { emptyBrief } from "../src/lib/intake";
import { validateAdminTarget } from "../scripts/admin-policy.mjs";
const good = {
  ...emptyBrief,
  problem: "A useful problem statement for this project.",
  goals: "A better workflow.",
  name: "Client",
  email: "client@example.com",
};
test("submission strips unknown keys and validates bounded fields", () => {
  const result = submissionBrief({
    ...good,
    problem: " " + good.problem + " ",
    role: "admin",
  } as typeof good);
  assert.equal(result.problem, good.problem);
  assert.ok(!("role" in result));
  assert.throws(() => submissionBrief({ ...good, name: "x".repeat(201) }));
  assert.throws(() => submissionBrief(emptyBrief));
});
test("database error messages never claim success or expose raw errors", () => {
  assert.match(
    enquiryError({ code: "permission-denied", message: "secret" }),
    /refused/,
  );
  assert.match(enquiryError({ code: "failed-precondition" }), /index/);
  assert.ok(!enquiryError({ message: "secret" }).includes("secret"));
  assert.equal(businessEmail, "mezanora.market@gmail.com");
});
test("admin grant requires matching verified enabled identity; revoke preserves emergency path", () => {
  const user = {
    email: "owner@example.com",
    emailVerified: true,
    disabled: false,
  };
  assert.equal(validateAdminTarget(user, "OWNER@example.com"), true);
  assert.throws(() => validateAdminTarget(user, "other@example.com"));
  assert.throws(() =>
    validateAdminTarget({ ...user, emailVerified: false }, user.email),
  );
  assert.throws(() =>
    validateAdminTarget({ ...user, disabled: true }, user.email),
  );
  assert.equal(
    validateAdminTarget(
      { ...user, emailVerified: false, disabled: true },
      user.email,
      true,
    ),
    true,
  );
});

test("rules release refuses unknown production rules before any mutation", () => {
  const intended =
    "rules_version = '2'; service cloud.firestore { match /databases/{database}/documents { match /enquiries/{id} { allow read: if false; } } }";
  assert.doesNotThrow(() => assertKnownRulesSource(null, intended));
  assert.doesNotThrow(() =>
    assertKnownRulesSource({ files: [{ content: intended }] }, intended),
  );
  assert.doesNotThrow(() =>
    assertKnownRulesSource(
      {
        files: [
          {
            content:
              "rules_version = '2'; service cloud.firestore {match /databases/{database}/documents { // baseline\n match /{document=**} {allow read, write: if false;} }}",
          },
        ],
      },
      intended,
    ),
  );
  for (const source of [
    { files: [] },
    { files: [{ content: "allow read, write: if true;" }] },
    { files: [{ content: intended }, { content: intended }] },
  ])
    assert.throws(() => assertKnownRulesSource(source, intended));
});
