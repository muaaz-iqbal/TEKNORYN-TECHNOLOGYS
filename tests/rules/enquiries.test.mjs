// REAL Firestore rules emulator tests, demo project only. Never production credentials.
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
  setDoc,
  getDoc,
  writeBatch,
  serverTimestamp,
  Timestamp,
  collection,
  getDocs,
  query,
  where,
  limit,
  orderBy,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
const projectId = "demo-teknoryn";
let env;
const brief = {
  type: "Website",
  problem: "We need a clear website for our team.",
  goals: "Useful enquiry page",
  users: "Customers",
  features: "",
  platform: "Web",
  country: "Pakistan",
  currency: "PKR",
  budget: "Discuss",
  deadline: "",
  url: "",
  nda: false,
  name: "Client",
  email: "client@example.com",
  contact: "Email",
};
const db = (uid = "alice", claims = {}) =>
  env
    .authenticatedContext(uid, {
      email: `${uid}@example.com`,
      email_verified: true,
      ...claims,
    })
    .firestore();
const payload = (uid = "alice", extra = {}) => ({
  ownerId: uid,
  ownerEmail: `${uid}@example.com`,
  brief,
  status: "new",
  createdAt: serverTimestamp(),
  ...extra,
});
async function create(database, id = "enquiry-one", uid = "alice", extra = {}) {
  const batch = writeBatch(database);
  batch.set(doc(database, "enquiries", id), payload(uid, extra));
  batch.set(doc(database, "enquiryLimits", uid), {
    enquiryId: id,
    createdAt: serverTimestamp(),
  });
  return batch.commit();
}
async function seed() {
  await env.withSecurityRulesDisabled(async (context) => {
    const database = context.firestore();
    await setDoc(doc(database, "enquiries", "existing"), {
      ...payload(),
      createdAt: Timestamp.fromMillis(Date.now() - 600000),
    });
  });
}
async function message(
  database,
  uid = "alice",
  id = "message-one",
  role = "client",
  body = "A useful question",
  enquiryId = "existing",
) {
  const batch = writeBatch(database);
  batch.set(doc(database, "enquiries", enquiryId, "messages", id), {
    senderId: uid,
    senderRole: role,
    body,
    createdAt: serverTimestamp(),
  });
  batch.set(doc(database, "messageLimits", uid), {
    enquiryId,
    messageId: id,
    createdAt: serverTimestamp(),
  });
  return batch.commit();
}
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
test("verified owner creates an atomic enquiry + rate record", async () => {
  await assertSucceeds(create(db()));
  const saved = await getDoc(doc(db(), "enquiries", "enquiry-one"));
  assert.equal(saved.data().status, "new");
  assert.equal(saved.data().brief.currency, "PKR");
});
test("anonymous and unverified accounts cannot read or create", async () => {
  await seed();
  for (const database of [
    env.unauthenticatedContext().firestore(),
    db("alice", { email_verified: false }),
  ]) {
    await assertFails(create(database));
    await assertFails(getDoc(doc(database, "enquiries", "existing")));
  }
});
test("ownership, extra fields, invalid schema and forged timestamps are denied", async () => {
  for (const extra of [
    { ownerId: "bob" },
    { ownerEmail: "bob@example.com" },
    { admin: true },
    { status: "closed" },
    { createdAt: Timestamp.fromMillis(0) },
    { brief: { ...brief, currency: "EUR" } },
    { brief: { ...brief, problem: "short" } },
    { brief: { ...brief, features: "x".repeat(6001) } },
    { brief: { ...brief, role: "admin" } },
  ])
    await assertFails(create(db(), "bad", "alice", extra));
});
test("no standalone enquiry, fake rate record, rate deletion or fast second enquiry", async () => {
  await assertFails(setDoc(doc(db(), "enquiries", "missing-limit"), payload()));
  await assertFails(
    setDoc(doc(db(), "enquiryLimits", "alice"), {
      enquiryId: "missing",
      createdAt: serverTimestamp(),
    }),
  );
  await assertSucceeds(create(db()));
  await assertFails(create(db(), "too-fast"));
  await assertFails(deleteDoc(doc(db(), "enquiryLimits", "alice")));
});
test("enquiry cooldown expires using trusted server timestamps", async () => {
  await env.withSecurityRulesDisabled((context) =>
    setDoc(doc(context.firestore(), "enquiryLimits", "alice"), {
      enquiryId: "old",
      createdAt: Timestamp.fromMillis(Date.now() - 301000),
    }),
  );
  await assertSucceeds(create(db()));
});
test("owner isolation: direct read, broad list and cross-user child read denied", async () => {
  await seed();
  await assertSucceeds(getDoc(doc(db(), "enquiries", "existing")));
  await assertFails(getDoc(doc(db("bob"), "enquiries", "existing")));
  await assertFails(getDocs(query(collection(db(), "enquiries"), limit(25))));
  await assertSucceeds(
    getDocs(
      query(
        collection(db(), "enquiries"),
        where("ownerId", "==", "alice"),
        orderBy("createdAt", "desc"),
        limit(25),
      ),
    ),
  );
  await assertFails(
    getDocs(
      query(
        collection(db("bob"), "enquiries", "existing", "messages"),
        limit(50),
      ),
    ),
  );
});
test("list limits are mandatory and bounded; verified true admin can list", async () => {
  await seed();
  await assertFails(
    getDocs(
      query(
        collection(db(), "enquiries"),
        where("ownerId", "==", "alice"),
        limit(26),
      ),
    ),
  );
  await assertFails(
    getDocs(
      query(collection(db("staff", { admin: "true" }), "enquiries"), limit(25)),
    ),
  );
  await assertFails(
    getDocs(
      query(
        collection(
          db("staff", { admin: true, email_verified: false }),
          "enquiries",
        ),
        limit(25),
      ),
    ),
  );
  await assertSucceeds(
    getDocs(
      query(
        collection(db("staff", { admin: true }), "enquiries"),
        orderBy("createdAt", "desc"),
        limit(25),
      ),
    ),
  );
});
test("only verified boolean admin changes status; immutable brief/owner cannot change", async () => {
  await seed();
  const staff = db("staff", { admin: true });
  await assertFails(
    updateDoc(doc(db(), "enquiries", "existing"), { status: "in_review" }),
  );
  await assertFails(
    updateDoc(doc(db("staff", { admin: "true" }), "enquiries", "existing"), {
      status: "closed",
    }),
  );
  await assertSucceeds(
    updateDoc(doc(staff, "enquiries", "existing"), { status: "in_review" }),
  );
  await assertFails(
    updateDoc(doc(staff, "enquiries", "existing"), { ownerId: "staff" }),
  );
  await assertFails(
    updateDoc(doc(staff, "enquiries", "existing"), { status: "paid" }),
  );
  await assertFails(deleteDoc(doc(staff, "enquiries", "existing")));
});
test("owner and verified admin create private messages with server acknowledgement", async () => {
  await seed();
  await assertSucceeds(message(db()));
  await assertSucceeds(
    message(db("staff", { admin: true }), "staff", "staff-reply", "admin"),
  );
  await assertSucceeds(
    getDocs(
      query(
        collection(db(), "enquiries", "existing", "messages"),
        orderBy("createdAt", "desc"),
        limit(50),
      ),
    ),
  );
});
test("cross-owner, forged sender/admin role, oversized and missing rate messages denied", async () => {
  await seed();
  await assertFails(message(db("bob"), "bob"));
  await assertFails(message(db(), "bob"));
  await assertFails(message(db(), "alice", "forged", "admin"));
  await assertFails(message(db(), "alice", "huge", "client", "x".repeat(2001)));
  await assertFails(
    setDoc(doc(db(), "enquiries", "existing", "messages", "no-rate"), {
      senderId: "alice",
      senderRole: "client",
      body: "test",
      createdAt: serverTimestamp(),
    }),
  );
});
test("message cooldown, append-only, closed thread and message query bounds enforced", async () => {
  await seed();
  await assertSucceeds(message(db()));
  await assertFails(message(db(), "alice", "too-fast"));
  await assertFails(
    updateDoc(doc(db(), "enquiries", "existing", "messages", "message-one"), {
      body: "edited",
    }),
  );
  await assertFails(
    deleteDoc(doc(db(), "enquiries", "existing", "messages", "message-one")),
  );
  await assertFails(
    getDocs(
      query(collection(db(), "enquiries", "existing", "messages"), limit(51)),
    ),
  );
  const staff = db("staff", { admin: true });
  await assertSucceeds(
    updateDoc(doc(staff, "enquiries", "existing"), { status: "closed" }),
  );
  await assertFails(message(staff, "staff", "closed", "admin"));
});
test("unknown collections, role docs, audit logs and mail queues remain closed", async () => {
  for (const path of [
    "users/alice",
    "roles/alice",
    "auditLogs/test",
    "mail/test",
    "projects/test",
  ]) {
    await assertFails(getDoc(doc(db("staff", { admin: true }), path)));
    await assertFails(
      setDoc(doc(db("staff", { admin: true }), path), { admin: true }),
    );
  }
});
