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

/**
 * Returns relative `""` when running on the local preview host (where
 * `scripts/preview-server.mjs` mounts `/api/*` directly) and the unified
 * serverless API origin (`https://teknoryn-api.vercel.app`) when served from
 * production `teknoryn.web.app` or `teknoryn.vercel.app` so all traffic and
 * live-viewer presence aggregate into one single store.
 */
export function vercelApiOrigin(): string {
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host.endsWith(".e2b.app")
    ) {
      return "";
    }
    if (host === "teknoryn-api.vercel.app") {
      return "";
    }
  }
  return configuredVercelOrigin();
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
