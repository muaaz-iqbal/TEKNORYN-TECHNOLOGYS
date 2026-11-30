export type Brief = {
  type: string;
  problem: string;
  goals: string;
  users: string;
  features: string;
  platform: string;
  country: string;
  currency: "PKR" | "USD";
  budget: string;
  deadline: string;
  url: string;
  nda: boolean;
  name: string;
  email: string;
  contact: string;
};
export const emptyBrief: Brief = {
  type: "Not sure — help me define it",
  problem: "",
  goals: "",
  users: "",
  features: "",
  platform: "Not sure",
  country: "Pakistan",
  currency: "PKR",
  budget: "Prefer to discuss",
  deadline: "",
  url: "",
  nda: false,
  name: "",
  email: "",
  contact: "Email",
};
export const DRAFT_KEY = "teknoryn:brief:v1";
export function parseDraft(raw: string): Brief {
  const value: unknown = JSON.parse(raw);
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Invalid draft format.");
  const record = value as Record<string, unknown>;
  const result = { ...emptyBrief };
  for (const key of Object.keys(emptyBrief) as (keyof Brief)[]) {
    const field = record[key];
    if (key === "nda") {
      if (typeof field !== "boolean") throw new Error("Invalid draft field.");
      result.nda = field;
    } else if (key === "currency") {
      if (field !== "USD" && field !== "PKR")
        throw new Error("Invalid draft currency.");
      result.currency = field;
    } else {
      if (typeof field !== "string" || field.length > 6000)
        throw new Error("Invalid draft field.");
      result[key] = field;
    }
  }
  return result;
}
export function validateBrief(brief: Brief): string[] {
  const errors: string[] = [];
  if (brief.problem.trim().length < 20)
    errors.push("Describe the problem in at least 20 characters.");
  if (!brief.goals.trim()) errors.push("Add the goal you want to achieve.");
  if (!brief.name.trim()) errors.push("Enter your name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(brief.email))
    errors.push("Enter a valid contact email.");
  if (brief.url) {
    try {
      const url = new URL(brief.url);
      if (
        !["http:", "https:"].includes(url.protocol) ||
        url.username ||
        url.password
      )
        errors.push(
          "Use a public HTTP or HTTPS website URL without credentials.",
        );
    } catch {
      errors.push("Enter a valid website URL.");
    }
  }
  if (!brief.country.trim()) errors.push("Enter a country.");
  return errors;
}
export function briefExport(brief: Brief) {
  return JSON.stringify(
    {
      documentType: "Local project brief copy — NOT A SUBMISSION RECEIPT",
      company: "TEKNORYN TECHNOLOGIES",
      ...brief,
    },
    null,
    2,
  );
}
export function suggestCurrency(country: string): "PKR" | "USD" {
  return country.trim().toLowerCase() === "pakistan" ? "PKR" : "USD";
}
