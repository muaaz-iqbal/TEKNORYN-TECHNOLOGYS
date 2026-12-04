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
  validAnalyticsPath,
  validAnalyticsToken,
} from "@/lib/analytics";

const VID_KEY = "teknoryn_vid_v1";
const TOKEN_KEY = "teknoryn_analytics_token";
const FIRESTORE_LAST_KEY = "teknoryn_firestore_pv_last";
const HEARTBEAT_MS = 25_000;

function getVisitorIdentity(): {
  vid: string;
  token: string;
  isNew: boolean;
} {
  let vid = "";
  let isNew = false;
  try {
    const existing = localStorage.getItem(VID_KEY);
    if (existing && validAnalyticsToken(existing)) {
      vid = existing;
    } else {
      vid = newClientToken().slice(0, 28);
      localStorage.setItem(VID_KEY, vid);
      isNew = true;
    }
  } catch {
    vid = newClientToken().slice(0, 28);
  }

  let token = vid;
  try {
    const sess = sessionStorage.getItem(TOKEN_KEY);
    if (sess && validAnalyticsToken(sess)) {
      token = sess;
    } else {
      token = newClientToken().slice(0, 28);
      sessionStorage.setItem(TOKEN_KEY, token);
    }
  } catch {
    // ignore storage restrictions
  }

  return { vid, token, isNew };
}

/**
 * First-party route & live-presence tracker.
 *
 * - Sends an immediate server-enriched POST beacon on EVERY route navigation
 *   (no dropped multi-page clicks) so views, unique visitors, geo, browser, OS,
 *   device, and referrers are counted accurately.
 * - Maintains a 25-second live-viewer heartbeat while the tab is visible so
 *   Admin sees real-time active viewers on the site right now.
 * - Also performs best-effort Firestore `pageViews` writes for public routes.
 */
export function PageTracker() {
  const pathname = usePathname() || "/";
  const currentPathRef = useRef<string>(pathname);
  const lastRouteSentRef = useRef<{ path: string; ts: number }>({
    path: "",
    ts: 0,
  });

  useEffect(() => {
    currentPathRef.current = pathname;
    if (!validAnalyticsPath(pathname)) return;
    if (typeof navigator !== "undefined" && navigator.webdriver) return;

    const now = Date.now();
    if (
      lastRouteSentRef.current.path === pathname &&
      now - lastRouteSentRef.current.ts < 3_500
    ) {
      return;
    }
    lastRouteSentRef.current = { path: pathname, ts: now };

    async function sendRouteHit() {
      try {
        const { vid, token, isNew } = getVisitorIdentity();
        const device = deviceFromUserAgent(navigator.userAgent);
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
        const screen =
          typeof window !== "undefined"
            ? `${window.innerWidth}x${window.innerHeight}`
            : "";
        const payload = {
          type: isPublicTrackablePath(pathname) ? "page" : "heartbeat",
          path: pathname,
          vid,
          token,
          device,
          referrer: typeof document !== "undefined" ? document.referrer : "",
          language: navigator.language || "",
          screen,
          tz,
          isNew,
        };

        const endpoint = `${vercelApiOrigin()}/api/analytics`;
        void fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          keepalive: true,
          cache: "no-store",
        }).catch(() => undefined);

        // Best-effort Firestore write on public routes (respecting 30s rule limit)
        if (!isPublicTrackablePath(pathname)) return;
        const lastFs = Number(
          sessionStorage.getItem(FIRESTORE_LAST_KEY) || "0",
        );
        if (now - lastFs < 31_000) return;
        sessionStorage.setItem(FIRESTORE_LAST_KEY, String(now));

        const auth = await getClientAuth();
        if (!auth.app) return;
        const { getFirestore } = await import("firebase/firestore");
        const db = getFirestore(auth.app);
        await recordPageView(db, pathname, device, token);
      } catch {
        // Tracking is strictly non-blocking; never surface errors to visitors.
      }
    }

    void sendRouteHit();
  }, [pathname]);

  // 25-second live-viewer presence heartbeat while tab is visible
  useEffect(() => {
    if (typeof navigator !== "undefined" && navigator.webdriver) return;

    function pingHeartbeat() {
      if (
        typeof document !== "undefined" &&
        document.visibilityState === "hidden"
      ) {
        return;
      }
      const path = currentPathRef.current || "/";
      if (!validAnalyticsPath(path)) return;
      try {
        const { vid, token } = getVisitorIdentity();
        const device = deviceFromUserAgent(navigator.userAgent);
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
        void fetch(`${vercelApiOrigin()}/api/analytics`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "heartbeat",
            path,
            vid,
            token,
            device,
            tz,
          }),
          keepalive: true,
          cache: "no-store",
        }).catch(() => undefined);
      } catch {
        // ignore
      }
    }

    const timer = window.setInterval(pingHeartbeat, HEARTBEAT_MS);
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        pingHeartbeat();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return null;
}
