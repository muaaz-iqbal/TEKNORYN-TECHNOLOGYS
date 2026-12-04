"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { getClientAuth } from "@/lib/firebase/client";
import { vercelApiOrigin } from "@/lib/vercel-api";
import {
  deviceFromUserAgent,
  isPublicTrackablePath,
  newClientToken,
  recordPageView,
} from "@/lib/analytics";

const TOKEN_KEY = "teknoryn_analytics_token";
const LAST_KEY = "teknoryn_analytics_last";

/**
 * Bounded, privacy-first public page-view tracker.
 *
 * Tracks public indexable pages only (never `/portal/`, `/admin/`,
 * `/start-project/`, or `/ai-help/`). Sends a lightweight anonymous GET ping to
 * the hybrid Vercel analytics endpoint and best-effort Firestore write.
 */
export function PageTracker() {
  const pathname = usePathname() || "/";
  const lastTracked = useRef<string>("");

  useEffect(() => {
    if (lastTracked.current === pathname) return;
    lastTracked.current = pathname;

    async function track() {
      if (!isPublicTrackablePath(pathname)) return;
      try {
        if (typeof navigator !== "undefined" && navigator.webdriver) return;
        let token = sessionStorage.getItem(TOKEN_KEY);
        if (!token) {
          token = newClientToken();
          sessionStorage.setItem(TOKEN_KEY, token);
        }
        const now = Date.now();
        const last = Number(sessionStorage.getItem(LAST_KEY) || "0");
        if (now - last < 30_000) return;
        sessionStorage.setItem(LAST_KEY, String(now));

        const device = deviceFromUserAgent(navigator.userAgent);
        const apiOrigin = vercelApiOrigin();
        const endpoint = `${apiOrigin}/api/analytics?track=${encodeURIComponent(pathname)}&device=${encodeURIComponent(device)}&token=${encodeURIComponent(token)}`;
        void fetch(endpoint, { method: "GET", cache: "no-store" }).catch(
          () => undefined,
        );

        const auth = await getClientAuth();
        if (!auth.app) return;
        const { getFirestore } = await import("firebase/firestore");
        const db = getFirestore(auth.app);
        await recordPageView(db, pathname, device, token);
      } catch {
        // Tracking is strictly best-effort; never surface errors.
      }
    }

    void track();
  }, [pathname]);

  return null;
}
