import { webConfig } from "@/lib/firebase/config";
import type { AiConfiguration } from "./policy";
export const aiConfiguration: AiConfiguration = {
  enabled: process.env.NEXT_PUBLIC_FIREBASE_AI_ENABLED === "true",
  model: process.env.NEXT_PUBLIC_FIREBASE_AI_MODEL || "",
  appCheckSiteKey: process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY || "",
  webConfigured: !!webConfig,
};
