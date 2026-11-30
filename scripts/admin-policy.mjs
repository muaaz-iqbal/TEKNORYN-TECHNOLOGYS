/** Trusted owner tooling only. Never imported by the browser. */
export function validateAdminTarget(user, expectedEmail, revoke = false) {
  if (
    !expectedEmail ||
    typeof expectedEmail !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(expectedEmail)
  )
    throw new Error("A valid expected email is required.");
  if (
    !user.email ||
    user.email.toLowerCase() !== expectedEmail.trim().toLowerCase()
  )
    throw new Error(
      "REFUSED: UID and expected email do not match in Firebase Auth.",
    );
  if (!revoke && (user.disabled || user.emailVerified !== true))
    throw new Error(
      "REFUSED: the target must be enabled with a verified email before granting admin.",
    );
  return true;
}
