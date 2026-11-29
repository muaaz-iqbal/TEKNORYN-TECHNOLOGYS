export type WebConfig = {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
};
export function validateWebConfig(
  input: Record<keyof WebConfig, string | undefined>,
): WebConfig | null {
  const { apiKey, authDomain, projectId, appId } = input;
  if (!apiKey || !authDomain || !projectId || !appId) return null;
  if (!/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(projectId)) return null;
  // An auth domain is a host, never an arbitrary URL/path or script scheme.
  if (
    !/^[a-z0-9]+(?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/i.test(authDomain) ||
    authDomain.includes("..")
  )
    return null;
  return { apiKey, authDomain, projectId, appId };
}
// Explicit env accesses are required for Next.js static replacement.
export const webConfig = validateWebConfig({
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
});
