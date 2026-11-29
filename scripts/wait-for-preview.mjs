// Shared CI readiness check. Exit nonzero rather than testing an unavailable/stale server.
const url = process.env.TEST_BASE_URL || "http://127.0.0.1:3100";
let ready = false;
for (let attempt = 0; attempt < 30; attempt++) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(2000) });
    if (response.ok) {
      ready = true;
      break;
    }
  } catch {
    // The just-started local static server may not have bound its port yet.
  }
  await new Promise((resolve) => setTimeout(resolve, 500));
}
if (!ready) {
  console.error("Production export preview did not become ready.");
  process.exitCode = 1;
}
