import {
  doc,
  getDocFromServer,
  setDoc,
  deleteDoc,
  serverTimestamp,
  type Firestore,
} from "firebase/firestore";
import { AI_MODEL_FORBIDDEN, AI_MODEL_PATTERNS } from "./policy";

/**
 * Runtime AI settings, managed from the admin panel (no redeploy needed):
 *  - `settings/ai` (settingsAi): activation, provider and model. Readable by
 *    verified users so the public AI Help can honour the owner's switch.
 *    Writable by verified admins only.
 *  - `settings/aiSecret` (settingsAiSecret): an optional direct provider key.
 *    Admin-only read/write. It is NEVER displayed back, only its last four
 *    characters confirm which key is stored. A direct key cannot power public
 *    inference in this static build (the production CSP allows only the
 *    Firebase AI Logic endpoint, and a raw key in every visitor's browser
 *    would be public). Its purpose is administrator-side checks and a future
 *    trusted backend, whose Admin SDK reads bypass client rules.
 */

export const aiProviders = [
  "firebase-ai",
  "gemini-key",
  "anthropic",
  "openai",
] as const;
export type AiProvider = (typeof aiProviders)[number];
export type AiRuntimeSettings = {
  provider: AiProvider;
  enabled: boolean;
  model: string;
  updatedAt?: unknown;
  updatedBy?: string;
};

/**
 * Model catalog offered in the admin panel. Public browser inference only runs
 * through the `firebase-ai` provider (Gemini via Firebase AI Logic with App
 * Check). The other providers are admin-side configuration for a future
 * trusted backend whose server-side reads bypass client rules — a direct key
 * in the browser would be public and cannot power public inference in this
 * static build.
 */
export const aiModelCatalog: Record<
  AiProvider,
  { label: string; models: string[] }
> = {
  "firebase-ai": {
    label: "Firebase AI Logic (public, recommended)",
    models: ["gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.0-flash"],
  },
  "gemini-key": {
    label: "Direct Gemini key (admin-side / future backend)",
    models: ["gemini-2.5-flash", "gemini-2.5-pro"],
  },
  anthropic: {
    label: "Anthropic — Claude (admin-side / future backend)",
    models: ["claude-opus-4", "claude-sonnet-4", "claude-sonnet-4-5"],
  },
  openai: {
    label: "OpenAI (admin-side / future backend)",
    models: ["gpt-5", "gpt-5-mini", "gpt-4.1"],
  },
};

export function providerLabel(provider: AiProvider): string {
  return aiModelCatalog[provider].label;
}

const rulesNotDeployed =
  "The AI settings rules are not deployed yet. Review and deploy the protected Firestore rules (settings/ai and settings/aiSecret) first, then retry. Nothing was changed.";

export function isAiProvider(value: unknown): value is AiProvider {
  return (
    typeof value === "string" &&
    (aiProviders as readonly string[]).includes(value)
  );
}

export function validAiSettings(value: unknown): boolean {
  if (typeof value !== "object" || value === null) return false;
  const data = value as Record<string, unknown>;
  return (
    isAiProvider(data.provider) &&
    typeof data.enabled === "boolean" &&
    typeof data.model === "string" &&
    data.model.length >= 1 &&
    data.model.length <= 120 &&
    AI_MODEL_PATTERNS[data.provider as AiProvider].test(data.model) &&
    !AI_MODEL_FORBIDDEN.test(data.model)
  );
}

export function validApiKeyShape(key: string): boolean {
  return /^AIza[A-Za-z0-9_-]{20,}$/.test(key) && key.length <= 300;
}

export function maskKey(key: string): string {
  const trimmed = key.trim();
  return trimmed.length <= 4 ? "••••" : `••••••••••${trimmed.slice(-4)}`;
}

function permissionMessage(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code: unknown }).code)
      : "";
  if (/permission-denied|unauthenticated/.test(code)) return rulesNotDeployed;
  if (/unavailable|network|offline|failed-precondition/.test(code))
    return "Firestore is unreachable right now. The AI settings could not be loaded; nothing was changed.";
  return `The AI settings could not be loaded (${code || "unknown error"}). Nothing was changed.`;
}

export function settingsError(error: unknown): string {
  return permissionMessage(error);
}

/** Verified users may read the activation doc; missing doc returns null. */
export async function readAiSettings(
  db: Firestore,
): Promise<AiRuntimeSettings | null> {
  const snapshot = await getDocFromServer(doc(db, "settings", "ai"));
  if (!snapshot.exists()) return null;
  const data = snapshot.data();
  if (!validAiSettings(data)) return null;
  return {
    provider: data.provider as AiProvider,
    enabled: data.enabled,
    model: data.model,
    updatedAt: data.updatedAt,
    updatedBy: typeof data.updatedBy === "string" ? data.updatedBy : undefined,
  };
}

/** Admin-only: whether a direct key is stored, plus its masked tail. */
export async function readAiSecretStatus(
  db: Firestore,
): Promise<{ configured: boolean; masked?: string } | null> {
  const snapshot = await getDocFromServer(doc(db, "settings", "aiSecret"));
  if (!snapshot.exists()) return { configured: false };
  const key = snapshot.data().apiKey;
  return typeof key === "string" && key.length > 0
    ? { configured: true, masked: maskKey(key) }
    : { configured: false };
}

export async function saveAiSettings(
  db: Firestore,
  adminUid: string,
  settings: Pick<AiRuntimeSettings, "provider" | "enabled" | "model">,
): Promise<void> {
  if (!validAiSettings(settings))
    throw new Error(
      "Invalid AI settings. Choose a supported provider and a stable Gemini model name.",
    );
  await setDoc(doc(db, "settings", "ai"), {
    ...settings,
    updatedAt: serverTimestamp(),
    updatedBy: adminUid,
  });
}

export async function saveAiSecretKey(
  db: Firestore,
  adminUid: string,
  key: string,
): Promise<void> {
  const trimmed = key.trim();
  if (!validApiKeyShape(trimmed))
    throw new Error(
      "That does not look like a valid provider key. Nothing was stored. Gemini keys start with “AIza”.",
    );
  await setDoc(doc(db, "settings", "aiSecret"), {
    apiKey: trimmed,
    updatedAt: serverTimestamp(),
    updatedBy: adminUid,
  });
}

export async function removeAiSecretKey(db: Firestore): Promise<void> {
  await deleteDoc(doc(db, "settings", "aiSecret"));
}
