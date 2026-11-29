// Generate Hosting-only config from the same public authDomain used in this build.
// Never reads, writes or embeds service-account credentials.
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { hostingConfigErrors } from "./check-hosting-env.mjs";
export function prepareHostingConfig(base, env) {
  if (hostingConfigErrors(env).length)
    throw new Error(
      "Invalid public Hosting configuration; run check-hosting-env.mjs first",
    );
  if (
    !base.hosting ||
    Array.isArray(base.hosting) ||
    base.hosting.public !== "out"
  )
    throw new Error("Expected one static Hosting site publishing out/");
  const hosting = structuredClone(base.hosting);
  let updated = false;
  for (const rule of hosting.headers || []) {
    for (const header of rule.headers || []) {
      if (header.key.toLowerCase() !== "content-security-policy") continue;
      if (!header.value.includes("https://teknoryn.firebaseapp.com"))
        throw new Error(
          "Auth CSP template changed; review the generator before deployment",
        );
      header.value = header.value.replaceAll(
        "https://teknoryn.firebaseapp.com",
        `https://${env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN}`,
      );
      updated = true;
    }
  }
  if (!updated) throw new Error("Expected reviewed Auth CSP header");
  // Do not copy database/emulator configuration into the deployment file.
  return { hosting };
}
async function main() {
  try {
    const base = JSON.parse(await readFile("firebase.json", "utf8"));
    const config = prepareHostingConfig(base, process.env);
    await writeFile(
      ".firebase-hosting.generated.json",
      JSON.stringify(config, null, 2) + "\n",
    );
    console.log(
      "Generated Hosting-only config with the build's exact Auth hostname; no credentials included.",
    );
  } catch {
    console.error(
      "Could not prepare Hosting config. Check public variables and the reviewed firebase.json CSP template.",
    );
    process.exitCode = 1;
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  void main();
