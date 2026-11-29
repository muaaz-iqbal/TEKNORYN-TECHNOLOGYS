export function hasAdminAccess(
  verified: boolean,
  claims: Record<string, unknown>,
): boolean {
  return verified && claims.admin === true;
}
export function authErrorCode(error: unknown): string {
  return error &&
    typeof error === "object" &&
    "code" in error &&
    typeof error.code === "string"
    ? error.code
    : "unknown";
}
export function authErrorMessage(error: unknown): string {
  switch (authErrorCode(error)) {
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-login-credentials":
    case "auth/email-already-in-use":
      return "Unable to use these account details. Check your email and password, try sign-in, or request a password reset.";
    case "auth/weak-password":
    case "auth/password-does-not-meet-requirements":
      return "Your password does not meet the project password policy. Use at least 12 characters and follow any configured requirements.";
    case "auth/invalid-email":
      return "Enter a valid email address.";
    case "auth/operation-not-allowed":
    case "auth/configuration-not-found":
      return "This sign-in method is not enabled in Firebase yet. The project owner must enable it in Authentication settings.";
    case "auth/unauthorized-domain":
      return "This website domain is not authorized for Firebase sign-in. Ask the owner to add this exact hostname to Authentication → Settings → Authorized domains.";
    case "auth/invalid-api-key":
    case "auth/app-not-authorized":
      return "Firebase rejected this app configuration. The owner needs to check the web app identifiers and API restrictions.";
    case "auth/too-many-requests":
    case "auth/quota-exceeded":
      return "Firebase has temporarily limited requests. Please wait before trying again. No paid upgrade has been requested.";
    case "auth/network-request-failed":
      return "Unable to reach Firebase. Check your connection and try again; no success is being assumed.";
    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in window. Allow popups for this site and retry.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Google sign-in was cancelled. No sign-in was confirmed.";
    case "auth/account-exists-with-different-credential":
      return "Use your existing sign-in method first. Accounts are not automatically linked here.";
    case "auth/user-disabled":
      return "This account cannot sign in. Contact the project owner through an approved channel.";
    case "auth/requires-recent-login":
      return "For your security, sign out and sign in again before retrying.";
    case "auth/web-storage-unsupported":
      return "Browser session storage is unavailable. Enable site storage or use a supported browser.";
    default:
      return "The account operation could not be completed. Please retry. If it continues, ask the project owner to check the Firebase setup.";
  }
}
