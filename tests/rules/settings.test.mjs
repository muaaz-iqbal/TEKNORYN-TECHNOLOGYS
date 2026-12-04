// REAL Firestore rules emulator tests for the admin-managed AI settings.
// Runs on the GitHub-hosted runner (Java 21 + pinned CLI); refuses to run in
// production fallback locally. Uses its own isolated demo project so two
// concurrent node --test processes never clear each other's Firestore data
// (the shared emulator hosts arbitrary project namespaces).
import { before, after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} from "@firebase/rules-unit-testing";
import {
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";

const projectId = "demo-teknoryn-settings";
let env;
const db = (uid = "owner", claims = {}) =>
  env
    .authenticatedContext(uid, {
      email: `${uid}@example.com`,
      email_verified: true,
      ...claims,
    })
    .firestore();
const adminDb = () => db("owner", { admin: true });
const configDoc = () => ({
  provider: "firebase-ai",
  enabled: false,
  model: "gemini-2.5-flash",
  updatedAt: serverTimestamp(),
  updatedBy: "owner",
});
const secretDoc = () => ({
  apiKey: "AIzaSyA0000000000000000000000000000000000",
  updatedAt: serverTimestamp(),
  updatedBy: "owner",
});

before(async () => {
  if (!process.env.FIRESTORE_EMULATOR_HOST)
    throw new Error(
      "Rules tests require the Firestore emulator; refusing production fallback.",
    );
  env = await initializeTestEnvironment({
    projectId,
    firestore: { rules: readFileSync("firebase/firestore.rules", "utf8") },
  });
});
beforeEach(async () => env.clearFirestore());
after(async () => env?.cleanup());

test("verified users read the AI switch but cannot write it", async () => {
  await assertSucceeds(setDoc(doc(adminDb(), "settings", "ai"), configDoc()));
  await assertSucceeds(getDoc(doc(db("alice"), "settings", "ai")));
  await assertFails(setDoc(doc(db("alice"), "settings", "ai"), configDoc()));
  await assertFails(
    getDoc(doc(env.unauthenticatedContext().firestore(), "settings", "ai")),
  );
});

test("admins may create and update the configuration with exact fields", async () => {
  await assertSucceeds(setDoc(doc(adminDb(), "settings", "ai"), configDoc()));
  await assertSucceeds(
    setDoc(doc(adminDb(), "settings", "ai"), {
      ...configDoc(),
      provider: "gemini-key",
      enabled: true,
    }),
  );
});

test("forged or malformed configuration writes are denied", async () => {
  for (const broken of [
    { ...configDoc(), provider: "openai" },
    { ...configDoc(), enabled: "yes" },
    { ...configDoc(), model: "" },
    { ...configDoc(), updatedAt: Timestamp.fromMillis(0) },
    { ...configDoc(), updatedBy: "someone-else" },
    { ...configDoc(), extra: "field" },
    { provider: "firebase-ai", enabled: false, model: "gemini-2.5-flash" },
  ]) {
    await assertFails(setDoc(doc(adminDb(), "settings", "ai"), broken));
  }
  await assertFails(deleteDoc(doc(adminDb(), "settings", "ai")));
});

test("the direct key document is admin-only and shape-checked", async () => {
  await assertFails(getDoc(doc(db("alice"), "settings", "aiSecret")));
  await assertFails(
    setDoc(doc(db("alice"), "settings", "aiSecret"), secretDoc()),
  );
  await assertSucceeds(
    setDoc(doc(adminDb(), "settings", "aiSecret"), secretDoc()),
  );
  const stored = await getDoc(doc(adminDb(), "settings", "aiSecret"));
  assert.equal(stored.data().updatedBy, "owner");
  for (const broken of [
    { ...secretDoc(), apiKey: "sk-short" },
    { ...secretDoc(), apiKey: "not-a-key-at-all" },
    { ...secretDoc(), updatedBy: "someone-else" },
    { ...secretDoc(), extra: 1 },
  ]) {
    await assertFails(setDoc(doc(adminDb(), "settings", "aiSecret"), broken));
  }
  await assertSucceeds(deleteDoc(doc(adminDb(), "settings", "aiSecret")));
});

test("unrelated settings documents and collections stay denied", async () => {
  await assertFails(getDoc(doc(adminDb(), "settings", "anything-else")));
  await assertFails(getDoc(doc(adminDb(), "settings", "other")));
  await assertFails(
    setDoc(doc(adminDb(), "unrelated", "doc"), { value: "no" }),
  );
});

test("pageViews accepts bounded anonymous route views and restricts reads to admins", async () => {
  const publicDb = env.unauthenticatedContext().firestore();
  const validView = {
    path: "/founder/",
    device: "mobile",
    token: "anon_token_12345",
    createdAt: serverTimestamp(),
  };
  await assertSucceeds(setDoc(doc(publicDb, "pageViews", "view1"), validView));
  await assertFails(getDoc(doc(publicDb, "pageViews", "view1")));
  await assertFails(getDoc(doc(db("alice"), "pageViews", "view1")));
  await assertSucceeds(getDoc(doc(adminDb(), "pageViews", "view1")));
  await assertFails(
    setDoc(doc(publicDb, "pageViews", "bad1"), {
      ...validView,
      ip: "1.2.3.4",
    }),
  );
});
