import { parseDraft, validateBrief, type Brief } from "./intake";
export const enquiryStatuses = ["new", "in_review", "closed"] as const;
export type EnquiryStatus = (typeof enquiryStatuses)[number];
export function submissionBrief(brief: Brief): Brief {
  const clean = parseDraft(JSON.stringify(brief));
  for (const key of Object.keys(clean) as (keyof Brief)[]) {
    const value = clean[key];
    if (typeof value === "string")
      (clean as unknown as Record<string, unknown>)[key] = value.trim();
  }
  const issues = validateBrief(clean);
  for (const [key, value] of Object.entries(clean)) {
    if (
      typeof value === "string" &&
      value.length >
        (["problem", "goals", "features"].includes(key)
          ? 6000
          : key === "url"
            ? 2000
            : 200)
    )
      issues.push("A field exceeds the supported length.");
  }
  if (issues.length) throw new Error(issues[0]);
  return clean;
}
export function enquiryError(error: unknown): string {
  const code =
    error && typeof error === "object" && "code" in error
      ? String(error.code)
      : "";
  if (code.includes("permission-denied"))
    return "Firebase refused this operation. Verify your email, check access, or wait for the cooldown (5 minutes between enquiries; 10 seconds between messages). The owner must deploy the tested enquiry rules. No success is assumed.";
  if (code.includes("failed-precondition"))
    return "The database or required index is not ready. The owner must finish the secure enquiry deployment; nothing is confirmed.";
  if (code.includes("unavailable") || code.includes("deadline-exceeded"))
    return "Firebase is unreachable. Check your connection and your portal before retrying; delivery is not confirmed.";
  if (code.includes("resource-exhausted"))
    return "Firebase quota has temporarily limited this operation. Try later; no billing upgrade was requested.";
  return "This operation could not be confirmed. Check your portal before retrying. Contact the confirmed business email if it continues.";
}
export const businessEmail =
  process.env.NEXT_PUBLIC_BUSINESS_EMAIL || "mezanora.market@gmail.com";
