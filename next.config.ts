import type { NextConfig } from "next";

const isVercelRuntime =
  process.env.VERCEL === "1" || process.env.NEXT_BUILD_TARGET === "vercel";

const nextConfig: NextConfig = {
  // Firebase Hosting (teknoryn.web.app) uses static export into out/;
  // Vercel deployments run full serverless Next.js + /api functions behind teknoryn.web.app.
  ...(isVercelRuntime ? {} : { output: "export" }),
  trailingSlash: true,
  images: { unoptimized: true },
  allowedDevOrigins: ["*.e2b.app", "127.0.0.1", "localhost"],
};

export default nextConfig;
