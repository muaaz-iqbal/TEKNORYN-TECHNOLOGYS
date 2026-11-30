"use client";
import { getClientAuth } from "@/lib/firebase/client";
import {
  getFirestore,
  doc,
  serverTimestamp,
  Timestamp,
  writeBatch,
  getDocFromServer,
  updateDoc,
  type Firestore,
} from "firebase/firestore";
import { submissionBrief, type EnquiryStatus } from "@/lib/enquiries";
import type { Brief } from "@/lib/intake";
export async function enquiryDatabase(): Promise<Firestore> {
  const auth = await getClientAuth();
  return getFirestore(auth.app);
}
export async function submitEnquiry(brief: Brief, id: string): Promise<void> {
  const auth = await getClientAuth();
  const user = auth.currentUser;
  if (!user?.emailVerified || !user.email)
    throw new Error("Verified account required");
  const db = await enquiryDatabase();
  const target = doc(db, "enquiries", id);
  const existing = await getDocFromServer(target);
  if (existing.exists()) {
    if (
      existing.data().ownerId === user.uid &&
      Object.entries(submissionBrief(brief)).every(
        ([key, value]) => existing.data().brief?.[key] === value,
      )
    )
      return;
    throw new Error("Reference already exists; inspect your portal");
  }
  const batch = writeBatch(db);
  batch.set(target, {
    ownerId: user.uid,
    ownerEmail: user.email,
    brief: submissionBrief(brief),
    status: "new",
    createdAt: serverTimestamp(),
  });
  // Timestamp must use the SAME server request time; rules enforce the five-minute interval
  // using the last accepted createdAt, not a client-selected future/past value.
  batch.set(doc(db, "enquiryLimits", user.uid), {
    enquiryId: id,
    createdAt: serverTimestamp(),
  });
  await batch.commit();
}
export async function sendMessage(
  enquiryId: string,
  id: string,
  body: string,
  isAdmin: boolean,
): Promise<void> {
  const auth = await getClientAuth();
  const user = auth.currentUser;
  if (!user?.emailVerified || !body.trim() || body.trim().length > 2000)
    throw new Error("Invalid message");
  const db = await enquiryDatabase();
  const ref = doc(db, "enquiries", enquiryId, "messages", id);
  const existing = await getDocFromServer(ref);
  if (existing.exists()) {
    if (
      existing.data().senderId === user.uid &&
      existing.data().body === body.trim()
    )
      return;
    throw new Error("Message reference collision");
  }
  const batch = writeBatch(db);
  batch.set(ref, {
    senderId: user.uid,
    senderRole: isAdmin ? "admin" : "client",
    body: body.trim(),
    createdAt: serverTimestamp(),
  });
  batch.set(doc(db, "messageLimits", user.uid), {
    enquiryId,
    messageId: id,
    createdAt: serverTimestamp(),
  });
  await batch.commit();
}
export async function changeStatus(id: string, status: EnquiryStatus) {
  const db = await enquiryDatabase();
  await updateDoc(doc(db, "enquiries", id), { status });
}
export function displayDate(value: unknown): string {
  return value instanceof Timestamp
    ? value.toDate().toLocaleString()
    : "Awaiting server timestamp";
}
export function newReference(): string {
  return crypto.randomUUID();
}
