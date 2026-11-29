"use client";
import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  setPersistence,
  browserSessionPersistence,
  type Auth,
} from "firebase/auth";
import { webConfig } from "./config";
let authPromise: Promise<Auth> | undefined;
/** Called only by account routes in a browser. No Analytics or Storage initialization. */
export function getClientAuth(): Promise<Auth> {
  if (typeof window === "undefined")
    return Promise.reject(new Error("Browser authentication is required."));
  if (!webConfig)
    return Promise.reject(
      new Error("Firebase web configuration is incomplete."),
    );
  if (!authPromise) {
    authPromise = (async () => {
      const app = getApps().length ? getApp() : initializeApp(webConfig);
      const siteKey = process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY;
      if (siteKey) {
        const { initializeAppCheck, ReCaptchaEnterpriseProvider } =
          await import("firebase/app-check");
        initializeAppCheck(app, {
          provider: new ReCaptchaEnterpriseProvider(siteKey),
          isTokenAutoRefreshEnabled: true,
        });
      }
      const auth = getAuth(app);
      // Session-only persistence on this browser; no application token storage.
      await setPersistence(auth, browserSessionPersistence);
      auth.languageCode = "en";
      return auth;
    })().catch((error) => {
      authPromise = undefined;
      throw error;
    });
  }
  return authPromise;
}
