// Production must fail closed; local public builds still support blank config.
// Print variable NAMES / fixed diagnostics only, never credential contents.
import { pathToFileURL } from "node:url";
import { createPrivateKey } from "node:crypto";

export const publicConfigKeys = [
  "NEXT_PUBLIC_SITE_URL",
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
  "NEXT_PUBLIC_BUSINESS_EMAIL",
  "NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY",
  "NEXT_PUBLIC_FIREBASE_AI_ENABLED",
  "NEXT_PUBLIC_FIREBASE_AI_MODEL",
];
export function publicConfigPresence(env) {
  return publicConfigKeys
    .map((key) => `${key}: ${env[key]?.trim() ? "set" : "not set"}`)
    .join("\n");
}
export function validAuthDomain(domain) {
  if (typeof domain !== "string" || domain.length > 253) return false;
  if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain))
    return false;
  if (/(^|\.)(localhost|e2b\.app|example\.(com|org|net))$/.test(domain))
    return false;
  // Firebase-managed hosts must belong to the fixed deployment project.
  if (/(^|\.)(firebaseapp\.com|web\.app)$/.test(domain))
    return ["teknoryn.firebaseapp.com", "teknoryn.web.app"].includes(domain);
  // Custom hostname ownership / Firebase OAuth helper setup is an owner console task.
  return true;
}
export function hostingConfigErrors(env) {
  const errors = [];
  for (const key of [
    "NEXT_PUBLIC_SITE_URL",
    "NEXT_PUBLIC_FIREBASE_API_KEY",
    "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
    "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
    "NEXT_PUBLIC_FIREBASE_APP_ID",
  ]) {
    if (!env[key]?.trim()) errors.push(`Missing ${key}`);
    else if (env[key] !== env[key].trim()) errors.push(`Whitespace in ${key}`);
  }
  // Prevent a service-account JSON/key accidentally being bundled as a public value.
  for (const key of publicConfigKeys) {
    const value = env[key] || "";
    if (
      /private[_-]?key|-----BEGIN|["']type["']\s*:\s*["']service_account/i.test(
        value,
      )
    ) {
      errors.push(
        `Refused credential material in ${key}; private credentials belong only in FIREBASE_SERVICE_ACCOUNT_JSON`,
      );
    }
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
    )
      errors.push(
        "NEXT_PUBLIC_SITE_URL must be an approved HTTPS production origin, without trailing slash/path",
      );
  } catch {
    errors.push("Invalid NEXT_PUBLIC_SITE_URL");
  }
  if (env.NEXT_PUBLIC_FIREBASE_PROJECT_ID !== "teknoryn")
    errors.push("Unexpected Firebase project (expected teknoryn)");
  if (!validAuthDomain(env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN))
    errors.push(
      "Invalid NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: use the exact lowercase Firebase Auth hostname, without https://, slash or port; Firebase-managed hosts must belong to teknoryn",
    );
  if (
    env.NEXT_PUBLIC_BUSINESS_EMAIL &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(env.NEXT_PUBLIC_BUSINESS_EMAIL)
  )
    errors.push("Invalid NEXT_PUBLIC_BUSINESS_EMAIL");
  if (
    env.NEXT_PUBLIC_FIREBASE_AI_ENABLED &&
    !["false", "true"].includes(env.NEXT_PUBLIC_FIREBASE_AI_ENABLED)
  )
    errors.push("NEXT_PUBLIC_FIREBASE_AI_ENABLED must be true or false");
  if (
    env.NEXT_PUBLIC_FIREBASE_AI_ENABLED === "true" &&
    (!env.NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY ||
      !/^gemini-[a-z0-9][a-z0-9.-]{2,70}$/.test(
        env.NEXT_PUBLIC_FIREBASE_AI_MODEL || "",
      ) ||
      /live|image|audio|tts|vision|preview|experimental|latest/.test(
        env.NEXT_PUBLIC_FIREBASE_AI_MODEL || "",
      ))
  )
    errors.push(
      "Enabled AI requires App Check and an explicit supported stable text model; review provider, quotas and privacy before launch",
    );
  if (env.GITHUB_ACTIONS === "true" && env.GITHUB_REF !== "refs/heads/main")
    errors.push("Only main may deploy production");
  return errors;
}

export function serviceAccountErrors(raw) {
  // Parse errors may include source snippets: never print the caught exception.
  if (typeof raw !== "string" || !raw.trim())
    return ["Missing FIREBASE_SERVICE_ACCOUNT_JSON Actions secret"];
  let credentials;
  try {
    credentials = JSON.parse(raw);
  } catch {
    return [
      "FIREBASE_SERVICE_ACCOUNT_JSON must contain the entire JSON object, not a filename, base64 value or quoted JSON string",
    ];
  }
  if (
    !credentials ||
    typeof credentials !== "object" ||
    Array.isArray(credentials)
  )
    return [
      "FIREBASE_SERVICE_ACCOUNT_JSON must be a service-account JSON object",
    ];
  const errors = [];
  if (credentials.type !== "service_account")
    errors.push(
      "Secret must be a service_account key, not browser Firebase configuration or user credentials",
    );
  if (credentials.project_id !== "teknoryn")
    errors.push("Service-account key must belong to project teknoryn");
  if (
    typeof credentials.client_email !== "string" ||
    !/^[a-z][a-z0-9-]{4,28}[a-z0-9]@teknoryn\.iam\.gserviceaccount\.com$/.test(
      credentials.client_email,
    )
  )
    errors.push("Service-account client_email must belong to teknoryn");
  if (
    credentials.universe_domain !== undefined &&
    credentials.universe_domain !== "googleapis.com"
  )
    errors.push(
      "Unexpected service-account universe_domain (expected googleapis.com)",
    );
  if (credentials.token_uri !== "https://oauth2.googleapis.com/token")
    errors.push(
      "Unexpected service-account token_uri (must be Google's OAuth endpoint)",
    );
  if (
    typeof credentials.private_key_id !== "string" ||
    !credentials.private_key_id.trim()
  )
    errors.push("Service-account private_key_id is missing");
  try {
    if (typeof credentials.private_key !== "string") throw new Error();
    const key = createPrivateKey(credentials.private_key);
    if (
      key.asymmetricKeyType !== "rsa" ||
      (key.asymmetricKeyDetails?.modulusLength || 0) < 2048
    )
      throw new Error();
  } catch {
    errors.push(
      "Service-account private_key is missing, malformed or not a supported RSA key; paste the unchanged complete JSON into the Actions secret",
    );
  }
  return errors;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const credentialsMode = process.argv.includes("--credentials");
  if (!credentialsMode) {
    console.log(
      "Public configuration presence (values are never printed):\n" +
        publicConfigPresence(process.env),
    );
    console.log(
      "Public config accepts exact-name Variables, or Secrets as fallback. A nonempty Variable takes precedence. Business email / App Check are optional.",
    );
  }
  const errors = credentialsMode
    ? serviceAccountErrors(process.env.FIREBASE_SERVICE_ACCOUNT_JSON)
    : hostingConfigErrors(process.env);
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exitCode = 1;
  } else
    console.log(
      credentialsMode
        ? "Service-account secret structure checked locally; IAM/key validity not verified."
        : "Hosting configuration checks passed; no deployment performed.",
    );
}
