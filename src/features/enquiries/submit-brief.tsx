"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { Send, CheckCircle2, ShieldCheck } from "lucide-react";
import { useAccount } from "@/features/account/auth-provider";
import { enquiryError } from "@/lib/enquiries";
import type { Brief } from "@/lib/intake";
import { newReference, submitEnquiry } from "./data";
export function SubmitBrief({
  brief,
  valid,
}: {
  brief: Brief;
  valid: boolean;
}) {
  const account = useAccount();
  const [accepted, setAccepted] = useState(false);
  const [state, setState] = useState<
    "idle" | "sending" | "uncertain" | "confirmed" | "error"
  >("idle");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState<{
    id: string;
    brief: Brief;
    uid: string;
  } | null>(null);
  const lock = useRef(false);
  async function submit() {
    if (lock.current || !valid || !accepted || !account.user?.emailVerified)
      return;
    if (!navigator.onLine) {
      setError(
        "You are offline. Connect before submitting. Nothing has been confirmed.",
      );
      return;
    }
    lock.current = true;
    setState("sending");
    setError("");
    const current = attempt || {
      id: newReference(),
      brief: structuredClone(brief),
      uid: account.user.uid,
    };
    setAttempt(current);
    if (current.uid !== account.user.uid) {
      setError(
        "Account changed. Reload and review the brief before submitting.",
      );
      setState("error");
      lock.current = false;
      return;
    }
    const timer = setTimeout(() => setState("uncertain"), 20000);
    try {
      await submitEnquiry(current.brief, current.id);
      setState("confirmed");
    } catch (e) {
      setState("error");
      setError(enquiryError(e));
    } finally {
      clearTimeout(timer);
      lock.current = false;
    }
  }
  if (attempt && account.user?.uid !== attempt.uid)
    return (
      <section className="submission-panel">
        <p>
          The signed-in account changed. Submission details are hidden. Sign in
          with the original account and check{" "}
          <Link className="text-link" href="/portal/">
            your portal
          </Link>{" "}
          before sending again.
        </p>
      </section>
    );
  return (
    <section className="submission-panel" aria-labelledby="submission-title">
      <div className="eyebrow">
        <ShieldCheck size={14} />
        SECURE ENQUIRY
      </div>
      <h3 id="submission-title">Ready to start the conversation?</h3>
      {state === "confirmed" ? (
        <div role="status" className="submission-success">
          <CheckCircle2 size={26} />
          <div>
            <strong>Enquiry saved in Firebase.</strong>
            <p>
              Reference: <code>{attempt?.id}</code>
            </p>
            <p>
              This confirms storage, not project acceptance, a quote, payment,
              or email delivery.
            </p>
            <Link className="text-link" href="/portal/">
              Open your enquiry & private conversation →
            </Link>
          </div>
        </div>
      ) : (
        <>
          <p>
            Your reviewed brief will be stored in TEKNORYN’s private enquiry
            inbox. Only your verified account and authorized administrators can
            access it. No attachment is uploaded and no automated email is
            promised.
          </p>
          {account.status === "loading" ? (
            <p role="status">Checking your signed-in account…</p>
          ) : !account.user ? (
            <p>
              <Link className="text-link" href="/portal/">
                Sign in before submitting →
              </Link>
              <br />
              Save your local draft before leaving this page, then load it when
              you return.
            </p>
          ) : !account.verified ? (
            <p>
              Verify your email in{" "}
              <Link className="text-link" href="/portal/">
                your account
              </Link>{" "}
              before submitting.
            </p>
          ) : (
            <>
              <p className="auth-small">
                Submitting as {account.user.email}. One new enquiry per account
                every five minutes.
              </p>
              <label className="checkbox-field">
                <input
                  type="checkbox"
                  checked={accepted}
                  disabled={
                    state === "sending" ||
                    state === "uncertain" ||
                    attempt !== null
                  }
                  onChange={(e) => setAccepted(e.target.checked)}
                />
                <span>
                  I agree to send this reviewed brief and contact details to
                  TEKNORYN. I have removed secrets and confidential attachments.
                </span>
              </label>
              <button
                className="button"
                type="button"
                disabled={
                  !valid ||
                  !accepted ||
                  state === "sending" ||
                  state === "uncertain"
                }
                onClick={() => void submit()}
              >
                <Send size={15} />
                {state === "sending"
                  ? "Saving securely…"
                  : state === "uncertain"
                    ? "Waiting for Firebase…"
                    : attempt
                      ? "Retry/check original submission"
                      : "Submit enquiry securely"}
              </button>
            </>
          )}
          {(state === "sending" || state === "uncertain") && (
            <p role="status">
              {state === "uncertain"
                ? "Firebase has not confirmed the result yet. It may still complete. Do not send another enquiry; check your portal."
                : "Waiting for Firebase acknowledgement. Do not close or submit again."}
            </p>
          )}
          {attempt && state === "error" && (
            <p className="auth-small">
              Retry checks the same original brief/reference; edits on this page
              will not change that pending attempt. Check your portal before
              starting a different enquiry.
            </p>
          )}
          {error && (
            <p role="alert" className="field-error">
              {error}
            </p>
          )}
        </>
      )}
    </section>
  );
}
