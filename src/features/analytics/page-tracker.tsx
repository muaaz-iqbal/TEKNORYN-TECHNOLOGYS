"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { getClientAuth } from "@/lib/firebase/client";
import {
  deviceFromUserAgent,
  newClientToken,
  recordPageView,
  validAnalyticsPath,
} from "@/lib/analytics";

const TOKEN_KEY = "teknoryn_analytics_token";
const LAST_KEY = "teknoryn_analytics_last";

/**
 * Bounded, privacy-first public page-view tracker.
 *
 * Records only the page path, a coarse device class, and a random client
 * token used for a basic rate limit. No IP, no location, no personal data.
 * Fails silently and never blocks the page — tracking is best-effort.
 */
export function PageTracker() {
  const pathname = usePathname();
  const lastTracked = useRef<string>("");
  useEffect(() => {
    if (lastTracked.current === pathname) return;
    lastTracked.current = pathname;
    async function track() {
      if (!validAnalyticsPath(pathname)) return;
      try {
        const auth = await getClientAuth();
        if (!auth.app) return;
        const { getFirestore } = await import("firebase/firestore");
        const db = getFirestore(auth.app);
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
        await recordPageView(db, pathname, device, token);
      } catch {
        // Tracking is best-effort; never surface errors to the user.
      }
    }
    void track();
  }, [pathname]);
  return null;
}
