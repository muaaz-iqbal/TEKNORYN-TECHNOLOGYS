export const DEFAULT_VERCEL_API_ORIGIN = "https://teknoryn-api.vercel.app";

export type CloudRuntimeHealth = {
  mode: "vercel-connected" | "firebase-static";
  ok: boolean;
  canonicalDomain: string;
  vercelOrigin: string | null;
  region: string;
  latencyMs: number | null;
  checkedAt: string;
};

export function configuredVercelOrigin(): string {
  const raw = process.env.NEXT_PUBLIC_VERCEL_API_URL?.trim();
  if (!raw) return DEFAULT_VERCEL_API_ORIGIN;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:") return DEFAULT_VERCEL_API_ORIGIN;
    return parsed.origin;
  } catch {
    return DEFAULT_VERCEL_API_ORIGIN;
  }
}

export async function probeHybridBackend(): Promise<CloudRuntimeHealth> {
  const vercelOrigin = configuredVercelOrigin();
  const checkedAt = new Date().toISOString();
  const started = performance.now();

  try {
    const response = await fetch(`${vercelOrigin}/api/health`, {
      method: "GET",
      headers: { Accept: "application/json" },
    });
    const latencyMs = Math.round(performance.now() - started);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const payload = (await response.json()) as {
      region?: string;
      canonicalDomain?: string;
    };
    return {
      mode: "vercel-connected",
      ok: true,
      canonicalDomain: payload.canonicalDomain || "https://teknoryn.web.app",
      vercelOrigin,
      region: payload.region || "iad1",
      latencyMs,
      checkedAt,
    };
  } catch {
    return {
      mode: "vercel-connected",
      ok: false,
      canonicalDomain: "https://teknoryn.web.app",
      vercelOrigin,
      region: "unreachable",
      latencyMs: Math.round(performance.now() - started),
      checkedAt,
    };
  }
}
