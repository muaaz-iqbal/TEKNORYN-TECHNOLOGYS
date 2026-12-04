"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
} from "firebase/auth";
import {
  ArrowRight,
  ShieldCheck,
  Mail,
  LockKeyhole,
  LogOut,
  RefreshCw,
  Info,
  UserRound,
  Check,
  Sparkles,
} from "lucide-react";
import { AuthProvider, useAccount } from "./auth-provider";
import { authErrorCode, authErrorMessage } from "@/lib/firebase/auth-policy";
import { ButtonLink } from "@/components/ui";
import { EnquiryWorkspace } from "@/features/enquiries/workspace";
import { AdminToolkit } from "@/features/enquiries/admin-dashboard";
import { PortalGate } from "@/components/portal-gate";
import { ThemeSwitcherBar } from "@/features/experience/theme-provider";

type Mode = "signin" | "signup" | "reset";

export function AccountApp({ admin = false }: { admin?: boolean }) {
  return (
    <AuthProvider>
      <AccountWorkspace admin={admin} />
    </AuthProvider>
  );
}

function AccountWorkspace({ admin }: { admin: boolean }) {
  const account = useAccount();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [emailAfter, setEmailAfter] = useState(0);
  const [clock, setClock] = useState(0);
  const [savingName, setSavingName] = useState("");

  const emailCooling = clock < emailAfter;

  useEffect(() => {
    if (!emailAfter) return;
    const timer = window.setTimeout(
      () => setClock(Date.now()),
      Math.max(1, emailAfter - Date.now()),
    );
    return () => window.clearTimeout(timer);
  }, [emailAfter]);

  async function perform(action: () => Promise<void>) {
    if (pending) return;
    setPending(true);
    setError("");
    setNotice("");
    try {
      await action();
    } catch (e) {
      setError(authErrorMessage(e));
    } finally {
      setPending(false);
      setPassword("");
    }
  }

  function switchMode(next: Mode) {
    setMode(next);
    setError("");
    setNotice("");
    setPassword("");
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    await perform(async () => {
      const auth = account.auth;
      if (!auth) throw new Error("Authentication unavailable.");
      if (mode === "reset") {
        try {
          await sendPasswordResetEmail(auth, email.trim());
        } catch (e) {
          if (authErrorCode(e) !== "auth/user-not-found") throw e;
        }
        setNotice(
          "If an eligible account exists, check its inbox and spam folder for Firebase password-reset instructions. This does not guarantee inbox delivery.",
        );
        return;
      }
      if (mode === "signin") {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        setNotice(
          "Signed in. Your account session is limited to this browser session.",
        );
        return;
      }
      const created = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );
      const warnings: string[] = [];
      try {
        await updateProfile(created.user, { displayName: name.trim() });
      } catch {
        warnings.push(
          "The account exists, but the display name could not be saved.",
        );
      }
      try {
        await sendEmailVerification(created.user);
        setEmailAfter(Date.now() + 60000);
        setClock(Date.now());
      } catch (e) {
        warnings.push(
          `Verification email was not confirmed: ${authErrorMessage(e)}`,
        );
      }
      try {
        await account.refresh();
      } catch {
        warnings.push(
          "Your account exists, but refreshing its latest state failed. Please refresh your account status.",
        );
      }
      setNotice(
        `Welcome to TEKNORYN. Your Firebase account was created. ${
          warnings.length
            ? warnings.join(" ")
            : "Firebase accepted a verification-email request. Check your inbox and spam folder."
        } This is an in-app welcome; no separate welcome email was sent.`,
      );
    });
  }

  async function verifyEmail() {
    await perform(async () => {
      if (!account.user) throw new Error("Sign in first.");
      if (Date.now() < emailAfter) {
        setNotice(
          "Please wait about a minute before requesting another verification email.",
        );
        return;
      }
      await sendEmailVerification(account.user);
      const now = Date.now();
      setEmailAfter(now + 60000);
      setClock(now);
      setNotice(
        "Firebase accepted the verification-email request. Check your inbox and spam folder; delivery is not guaranteed.",
      );
    });
  }

  if (account.status === "unconfigured") return <PortalGate admin={admin} />;

  if (account.status === "loading") {
    return (
      <section className="container page-content">
        <div className="panel account-loading" role="status">
          <Image src="/brand/t-mark.webp" width={54} height={49} alt="" />
          <h1>Checking your account…</h1>
          <p>
            No private records are displayed while authentication is loading.
          </p>
        </div>
      </section>
    );
  }

  if (account.status === "error") {
    return (
      <section className="container page-content">
        <div className="panel gate-panel">
          <h1 style={{ fontSize: 30 }}>Account service unavailable.</h1>
          <p role="alert" style={{ marginTop: 20 }}>
            {account.error}
          </p>
          <button
            type="button"
            className="button"
            onClick={() => window.location.reload()}
          >
            Retry initialization
            <RefreshCw size={15} />
          </button>
        </div>
      </section>
    );
  }

  const feedback = (
    <>
      {error && (
        <div className="notice notice-warning" role="alert">
          <Info size={18} />
          <p>{error}</p>
        </div>
      )}
      {notice && (
        <div className="notice" role="status">
          <Check size={18} />
          <p>{notice}</p>
        </div>
      )}
    </>
  );

  if (!account.user) {
    return (
      <section className="container page-content">
        <div className="auth-shell">
          <aside className="auth-story">
            <div className="eyebrow">
              <span aria-hidden="true" />
              {admin ? "EXECUTIVE ADMIN GATE" : "CLIENT SESSION PORTAL"}
            </div>
            <h1>
              {admin
                ? "A secure space for the people behind the work."
                : "Good work starts with a connection."}
            </h1>
            <p>
              {admin
                ? "Sign in with an owner-verified Firebase account carrying a server-issued boolean admin claim."
                : "One secure session for your project briefs, direct studio replies, and workspace preferences."}
            </p>
            <div className="auth-benefits">
              <span>
                <ShieldCheck size={19} />
                Firebase-secured session authentication
              </span>
              <span>
                <LockKeyhole size={19} />
                Session-only browser sign-in
              </span>
              <span>
                <UserRound size={19} />
                Human-led responses by TEKNORYN
              </span>
            </div>
            <div className="notice">
              <Info size={18} />
              <p>
                Sign in to submit enquiries and follow up in private text
                conversations. Verify your email before sending. File uploads
                and automated notification emails are intentionally omitted for
                privacy.
              </p>
            </div>
          </aside>

          <div className="panel auth-panel">
            <div className="auth-heading-icon">
              <LockKeyhole size={22} />
            </div>
            <h2>
              {mode === "signup"
                ? "Make yourself at home."
                : mode === "reset"
                  ? "Let’s get you back in."
                  : admin
                    ? "Administrator sign-in"
                    : "Welcome back."}
            </h2>
            <p>
              {mode === "signup"
                ? "Create your TEKNORYN session account."
                : "Use your verified account to continue securely."}
            </p>
            {feedback}
            <div className="filter-tabs auth-tabs" aria-label="Account action">
              <button
                type="button"
                aria-pressed={mode === "signin"}
                className={mode === "signin" ? "active" : ""}
                onClick={() => switchMode("signin")}
                disabled={pending}
              >
                Sign in
              </button>
              <button
                type="button"
                aria-pressed={mode === "signup"}
                className={mode === "signup" ? "active" : ""}
                onClick={() => switchMode("signup")}
                disabled={pending}
              >
                Create account
              </button>
              <button
                type="button"
                aria-pressed={mode === "reset"}
                className={mode === "reset" ? "active" : ""}
                onClick={() => switchMode("reset")}
                disabled={pending}
              >
                Reset password
              </button>
            </div>

            <form onSubmit={submit}>
              {mode === "signup" && (
                <div className="field">
                  <label htmlFor="account-name">Your name *</label>
                  <input
                    id="account-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    minLength={2}
                    maxLength={80}
                    autoComplete="name"
                    disabled={pending}
                  />
                </div>
              )}
              <div className="field">
                <label htmlFor="account-email">Email address *</label>
                <input
                  id="account-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  maxLength={254}
                  disabled={pending}
                />
              </div>
              {mode !== "reset" && (
                <div className="field">
                  <label htmlFor="account-password">Password *</label>
                  <input
                    id="account-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={
                      mode === "signup" ? "new-password" : "current-password"
                    }
                    required
                    minLength={mode === "signup" ? 12 : 1}
                    maxLength={128}
                    disabled={pending}
                  />
                  {mode === "signup" && (
                    <small>
                      Use at least 12 characters and a unique password.
                    </small>
                  )}
                </div>
              )}
              {mode === "signup" && (
                <div className="checkbox-field">
                  <input
                    id="account-privacy"
                    type="checkbox"
                    required
                    disabled={pending}
                  />
                  <label htmlFor="account-privacy">
                    I have read the{" "}
                    <Link href="/policies/privacy/" className="text-link">
                      privacy draft
                    </Link>{" "}
                    and understand not to share confidential credentials here.
                  </label>
                </div>
              )}
              <button
                className="button auth-submit"
                type="submit"
                disabled={pending}
              >
                {pending
                  ? "Please wait…"
                  : mode === "signup"
                    ? "Create account"
                    : mode === "reset"
                      ? "Request password reset"
                      : "Sign in"}
                <ArrowRight size={16} />
              </button>
            </form>

            {mode !== "reset" && (
              <>
                <div className="auth-divider">or use your Google account</div>
                <button
                  type="button"
                  className="button button-secondary auth-submit"
                  disabled={pending}
                  onClick={() =>
                    perform(async () => {
                      if (!account.auth) throw new Error("Unavailable");
                      const provider = new GoogleAuthProvider();
                      provider.setCustomParameters({
                        prompt: "select_account",
                      });
                      await signInWithPopup(account.auth, provider);
                      setNotice(
                        "Google sign-in confirmed by Firebase. No separate welcome email was sent.",
                      );
                    })
                  }
                >
                  <UserRound size={16} />
                  Continue with Google
                </button>
              </>
            )}
            <p className="auth-small">
              No passwords are logged or persisted by TEKNORYN code.
              Authentication is handled directly by Firebase.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const user = account.user;

  return (
    <section className="container page-content">
      <div className="account-top">
        <div>
          <div className="eyebrow">
            <span aria-hidden="true" />
            {admin ? "ADMIN ACCESS CHECK" : "ACTIVE SESSION"}
          </div>
          <h1>
            {admin
              ? account.isAdmin
                ? "Administrator identity confirmed."
                : "Administrator permission required."
              : `Welcome${user.displayName ? `, ${user.displayName}` : ""}.`}
          </h1>
          <p>
            {admin
              ? "Privileges come from a trusted Firebase custom claim, never an editable profile."
              : "Manage your project briefs, studio messages, and workspace appearance."}
          </p>
        </div>
        <button
          type="button"
          className="button button-secondary"
          disabled={pending}
          onClick={() =>
            perform(async () => {
              if (!account.auth) return;
              await signOut(account.auth);
              setMode("signin");
              setEmail("");
              setName("");
              setSavingName("");
              setEmailAfter(0);
              setClock(0);
              setNotice("Signed out of this browser session.");
            })
          }
        >
          <LogOut size={15} />
          Sign out
        </button>
      </div>

      {feedback}

      {!account.verified && (
        <div className="verification-panel">
          <Mail size={23} />
          <div>
            <h2>Verify your email to continue.</h2>
            <p>
              Your account is signed in, but your email is not verified.
              Sensitive project features remain unavailable.
            </p>
            <div className="review-actions">
              <button
                type="button"
                className="button button-small"
                disabled={pending || emailCooling}
                onClick={verifyEmail}
              >
                Request verification email
              </button>
              <button
                type="button"
                className="button button-secondary button-small"
                disabled={pending}
                onClick={() =>
                  perform(async () => {
                    await account.refresh();
                    setClock(Date.now());
                    setNotice(
                      "Account verification and claims refreshed from Firebase. Check the current status below.",
                    );
                  })
                }
              >
                I’ve verified — refresh
                <RefreshCw size={13} />
              </button>
            </div>
            <small>
              {emailCooling
                ? "Verification resend is temporarily limited. Refresh your status after verifying."
                : "Firebase delivery quotas apply."}
            </small>
          </div>
        </div>
      )}

      {admin && (
        <div className={`notice ${!account.isAdmin ? "notice-warning" : ""}`}>
          <ShieldCheck size={20} />
          <p>
            {account.isAdmin
              ? "Verified admin claim recognized. The private enquiry inbox below is protected by Firestore rules; project payments, file storage and unrelated administration are not enabled."
              : "Access denied to admin operations. No privileged data has been loaded. An existing project owner must verify your UID out of band and assign a custom claim through the trusted bootstrap process. Being the first signup or using a particular email grants no role."}
          </p>
        </div>
      )}

      <div className="account-layout">
        <aside className="panel">
          <div className="account-avatar" aria-hidden="true">
            {(user.displayName || user.email || "T").slice(0, 1).toUpperCase()}
          </div>
          <h2 style={{ fontSize: 22, marginTop: 16 }}>Your identity</h2>
          <dl className="account-details">
            <div>
              <dt>Email</dt>
              <dd>{user.email || "No email provided"}</dd>
            </div>
            <div>
              <dt>Verification</dt>
              <dd>{account.verified ? "Verified" : "Awaiting verification"}</dd>
            </div>
            <div>
              <dt>Account UID</dt>
              <dd className="uid-value">{user.uid}</dd>
            </div>
            <div>
              <dt>Access</dt>
              <dd>
                {account.isAdmin ? "Verified admin claim" : "Standard account"}
              </dd>
            </div>
          </dl>
          <p className="auth-small">
            Only your own account identity is shown. Never share ID tokens,
            passwords, or service-account keys.
          </p>
          <button
            type="button"
            className="text-button"
            style={{ marginTop: 14, display: "inline-flex", gap: 6 }}
            disabled={pending}
            onClick={() =>
              perform(async () => {
                await account.refresh();
                setClock(Date.now());
                setNotice("Current account status refreshed from Firebase.");
              })
            }
          >
            Refresh account status
            <RefreshCw size={12} />
          </button>
        </aside>

        <div>
          <div className="welcome-card">
            <div>
              <div className="eyebrow">
                <span aria-hidden="true" />A HUMAN WELCOME
              </div>
              <h2>Good to have you here.</h2>
              <p>
                You bring the idea. We bring a thoughtful engineering approach.
                Start by organizing the problem you want to solve.
              </p>
              <ButtonLink href="/start-project/">
                Prepare your project brief
              </ButtonLink>
            </div>
            <Image src="/brand/t-mark.webp" width={88} height={80} alt="" />
          </div>

          {account.verified && (!admin || account.isAdmin) && (
            <>
              {admin && <AdminToolkit />}
              <EnquiryWorkspace key={`${user.uid}:${admin}`} admin={admin} />
            </>
          )}

          <div className="panel account-settings">
            <h2 style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Sparkles size={19} /> Workspace Theme
            </h2>
            <p>
              Choose your preferred color theme across TEKNORYN web and Android
              PWA sessions.
            </p>
            <ThemeSwitcherBar />
          </div>

          <form
            className="panel account-settings"
            onSubmit={(e) => {
              e.preventDefault();
              void perform(async () => {
                await updateProfile(user, { displayName: savingName.trim() });
                await account.refresh();
                setSavingName("");
                setNotice(
                  "Display name updated in Firebase Authentication. This does not change permissions or publish a public profile.",
                );
              });
            }}
          >
            <h2>Make it yours.</h2>
            <p>Update your account display name. Your profile is not public.</p>
            <div className="field">
              <label htmlFor="settings-name">New display name</label>
              <input
                id="settings-name"
                required
                minLength={2}
                maxLength={80}
                value={savingName}
                onChange={(e) => setSavingName(e.target.value)}
                autoComplete="name"
                disabled={pending}
              />
            </div>
            <button
              type="submit"
              className="button button-small"
              disabled={pending}
            >
              Save display name
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
