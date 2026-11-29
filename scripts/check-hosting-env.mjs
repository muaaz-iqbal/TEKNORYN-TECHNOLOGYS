// Production must fail closed; the ordinary local build still supports blank public config.
// Print variable NAMES only, never configuration/credential contents.
import { pathToFileURL } from "node:url";
export function hostingConfigErrors(env) {
  const errors = [];
  for (const key of [
    "NEXT_PUBLIC_SITE_URL",
    "NEXT_PUBLIC_FIREBASE_API_KEY",
    "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
    "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
    "NEXT_PUBLIC_FIREBASE_APP_ID",
    "WIF_PROVIDER",
    "DEPLOY_SERVICE_ACCOUNT",
  ]) {
    if (!env[key]?.trim()) errors.push(`Missing ${key}`);
    else if (env[key] !== env[key].trim()) errors.push(`Whitespace in ${key}`);
  }
  try {
    const url = new URL(env.NEXT_PUBLIC_SITE_URL);
    if (
      url.protocol !== "https:" ||
      url.origin !== env.NEXT_PUBLIC_SITE_URL ||
      !url.hostname.includes(".") ||
      /(^|\.)(localhost|e2b\.app|example\.(com|org|net))$/.test(url.hostname) ||
      /^\d+(\.\d+){3}$/.test(url.hostname) ||
      url.port
    ) {
      errors.push(
        "NEXT_PUBLIC_SITE_URL must be an approved HTTPS production origin, without trailing slash/path",
      );
    }
  } catch {
    errors.push("Invalid NEXT_PUBLIC_SITE_URL");
  }
  if (env.NEXT_PUBLIC_FIREBASE_PROJECT_ID !== "teknoryn")
    errors.push("Unexpected Firebase project (expected teknoryn)");
  if (env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN !== "teknoryn.firebaseapp.com")
    errors.push(
      "Unexpected auth domain; update reviewed CSP and validation together before changing it",
    );
  if (
    !/^projects\/\d+\/locations\/global\/workloadIdentityPools\/[a-z0-9-]+\/providers\/[a-z0-9-]+$/.test(
      env.WIF_PROVIDER || "",
    )
  )
    errors.push("Invalid WIF_PROVIDER resource name");
  if (
    !/^[a-z][a-z0-9-]{4,28}[a-z0-9]@teknoryn\.iam\.gserviceaccount\.com$/.test(
      env.DEPLOY_SERVICE_ACCOUNT || "",
    )
  )
    errors.push(
      "DEPLOY_SERVICE_ACCOUNT must be a dedicated teknoryn service account",
    );
  if (
    env.NEXT_PUBLIC_BUSINESS_EMAIL &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(env.NEXT_PUBLIC_BUSINESS_EMAIL)
  )
    errors.push("Invalid NEXT_PUBLIC_BUSINESS_EMAIL");
  if (env.GITHUB_ACTIONS === "true" && env.GITHUB_REF !== "refs/heads/main")
    errors.push("Only main may deploy production");
  return errors;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const errors = hostingConfigErrors(process.env);
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exitCode = 1;
  } else
    console.log(
      "Hosting configuration checks passed; no deployment performed.",
    );
}
