"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Sparkles,
  ArrowUpRight,
  Send,
  ShieldCheck,
  RotateCcw,
  Square,
  BookOpen,
  UserRound,
  CheckCircle2,
} from "lucide-react";
import { useAccount } from "@/features/account/auth-provider";
import { enquiryDatabase } from "@/features/enquiries/data";
import { aiConfiguration } from "./config";
import {
  aiReadiness,
  aiErrorMessage,
  validateAiPrompt,
  planningGuides,
  aiBudgetError,
  aiLimits,
  type AiMessage,
} from "./policy";
import { readAiSettings } from "./runtime";
import { askFirebaseAi, aiAttemptsUsed, setAiRuntimeSettings } from "./client";
export function AiHelp() {
  const account = useAccount();
  // Changing identity unmounts the transcript and aborts any in-flight request.
  return (
    <AiSession
      key={`${account.user?.uid || "signed-out"}:${account.verified}`}
    />
  );
}
function AiSession() {
  const account = useAccount();
  const [guide, setGuide] = useState(0),
    [prompt, setPrompt] = useState(""),
    [consent, setConsent] = useState(false),
    [messages, setMessages] = useState<AiMessage[]>([]),
    [pending, setPending] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [used, setUsed] = useState(aiAttemptsUsed);
  const controller = useRef<AbortController | null>(null),
    lock = useRef(false),
    revision = useRef(0),
    lastAttempt = useRef(0);
  const unavailable = aiReadiness(aiConfiguration);
  const ready = !unavailable && account.verified && consent;
  useEffect(() => {
    // Load the admin panel's runtime AI switch. Verified users can read
    // settings/ai; if the rules are not deployed yet, the build-time
    // configuration applies and nothing here changes behavior.
    if (!account.verified) {
      setAiRuntimeSettings(undefined);
      return;
    }
    let active = true;
    enquiryDatabase()
      .then((db) => readAiSettings(db))
      .then((settings) => {
        if (active) setAiRuntimeSettings(settings);
      })
      .catch(() => {
        if (active) setAiRuntimeSettings(null);
      });
    return () => {
      active = false;
    };
  }, [account.verified, account.user?.uid]);
  useEffect(
    () => () => {
      revision.current++;
      controller.current?.abort();
    },
    [],
  );
  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (lock.current || !ready) return;
    try {
      validateAiPrompt(prompt);
    } catch (e) {
      setError((e as Error).message);
      return;
    }
    const budget = aiBudgetError(used, lastAttempt.current, Date.now());
    if (budget) {
      setError(budget);
      return;
    }
    if (!navigator.onLine) {
      setError(
        "You are offline. Connect before asking live AI. No request was started.",
      );
      return;
    }
    const current = ++revision.current,
      input = prompt.trim();
    lock.current = true;
    setPending(true);
    setError("");
    setNotice(
      "Waiting for the AI provider. Nothing has been submitted as a project.",
    );
    const abort = new AbortController();
    controller.current = abort;
    // A UI deadline also stops waiting if token/network setup hangs. Cancellation cannot undo provider processing.
    const timeout = setTimeout(() => {
      if (current === revision.current) {
        revision.current++;
        abort.abort();
        lock.current = false;
        setPending(false);
        setNotice(
          "Request timed out. Provider processing may still have occurred; no automatic retry was made.",
        );
      }
    }, aiLimits.timeoutMs);
    try {
      const answer = await askFirebaseAi({
        prompt: input,
        history: messages,
        signal: abort.signal,
        onAttempt: () => {
          if (current === revision.current) {
            lastAttempt.current = Date.now();
            setUsed(aiAttemptsUsed());
          }
        },
      });
      if (current !== revision.current) return;
      setMessages((previous) => [
        ...previous,
        { role: "user", text: input },
        { role: "model", text: answer },
      ]);
      setPrompt("");
      setNotice(
        "AI-generated answer received. Review it with a person before acting.",
      );
    } catch (e) {
      if (current === revision.current) {
        setError(aiErrorMessage(e));
        setNotice("");
      }
    } finally {
      clearTimeout(timeout);
      if (current === revision.current) {
        lock.current = false;
        setPending(false);
        controller.current = null;
      }
    }
  }
  function stop() {
    revision.current++;
    controller.current?.abort();
    controller.current = null;
    lock.current = false;
    setPending(false);
    setNotice(
      "Stopped waiting. The provider may already have processed the request; stopping does not guarantee cancellation or avoid charges.",
    );
  }
  function clear() {
    stop();
    setMessages([]);
    setPrompt("");
    setConsent(false);
    setError("");
    setNotice(
      "Transcript cleared from this page, not from provider systems. The tab request limit was not reset.",
    );
  }
  const selected = planningGuides[guide];
  return (
    <div className="container ai-help-content">
      <section className="ai-planning panel" aria-labelledby="planning-title">
        <div className="ai-section-label">
          <BookOpen size={17} />
          <span>ALWAYS AVAILABLE · NO AI REQUEST</span>
        </div>
        <h2 id="planning-title">A useful place to start.</h2>
        <p>
          These are written planning guides, not generated answers. Use them
          without signing in or sending anything to an AI model.
        </p>
        <div
          className="ai-guide-buttons"
          role="group"
          aria-label="Planning guides"
        >
          {planningGuides.map((item, index) => (
            <button
              key={item.title}
              aria-pressed={guide === index}
              onClick={() => setGuide(index)}
            >
              {item.title}
              <ArrowUpRight size={14} />
            </button>
          ))}
        </div>
        <div className="ai-guide-detail">
          <h3>{selected.title}</h3>
          <ol>
            {selected.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <Link className="text-link" href={selected.href}>
            Explore the next step
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>
      <section className="ai-console" aria-labelledby="ai-chat-title">
        <div className="ai-console-top">
          <div className="ai-console-icon">
            <Sparkles size={23} />
          </div>
          <div>
            <span className="eyebrow">TEKNORYN · AI HELP</span>
            <h2 id="ai-chat-title">Think it through. Together.</h2>
          </div>
          <span className={`ai-availability ${unavailable ? "is-off" : ""}`}>
            {unavailable ? "Live AI off" : "AI configured · not a human"}
          </span>
        </div>
        <div className="ai-console-body">
          <div className="ai-privacy-note">
            <ShieldCheck size={18} />
            <p>
              <b>Only what you choose to type.</b> No automatic access to your
              enquiries, chat, account details or files. Prompts and recent
              turns go to Google/Firebase only when you explicitly ask. Do not
              share personal, confidential or credential data.
            </p>
          </div>
          {unavailable ? (
            <div className="ai-unavailable">
              <span className="ai-outline-orbit" aria-hidden="true">
                <Sparkles size={32} />
              </span>
              <h3>Thoughtful help. Clear boundaries.</h3>
              <p>{unavailable}</p>
              <p>
                The integration is built, but no model response is simulated. A
                provider/model, App Check enforcement, quotas and privacy review
                must be checked by the owner before activation.
              </p>
              <Link className="button button-secondary" href="/contact/">
                Talk to a person
                <ArrowUpRight size={16} />
              </Link>
            </div>
          ) : (
            <>
              <div
                className="ai-transcript"
                role="region"
                aria-label="AI conversation"
                tabIndex={0}
              >
                {messages.length === 0 ? (
                  <div className="ai-welcome">
                    <Sparkles size={26} />
                    <h3>A clearer first question.</h3>
                    <p>
                      Ask about a general project idea or a small first release.
                      AI answers can be wrong; no price, booking or project
                      acceptance is binding.
                    </p>
                    <button
                      className="ai-suggestion"
                      onClick={() => setPrompt(selected.prompt)}
                    >
                      Use the selected guide’s starter question
                      <ArrowUpRight size={14} />
                    </button>
                  </div>
                ) : (
                  messages.map((message, index) => (
                    <article
                      className={`ai-message ai-${message.role}`}
                      key={index}
                    >
                      <div className="ai-message-author">
                        {message.role === "user" ? (
                          <UserRound size={14} />
                        ) : (
                          <Sparkles size={14} />
                        )}
                        <b>
                          {message.role === "user"
                            ? "You"
                            : "AI-generated · review required"}
                        </b>
                      </div>
                      <p dir="auto">{message.text}</p>
                    </article>
                  ))
                )}
              </div>
              {!account.verified && (
                <p className="notice">
                  <Link className="text-link" href="/portal/">
                    Sign in and verify your email
                    <ArrowUpRight size={14} />
                  </Link>{" "}
                  to use live AI. Signing in does not send a prompt.
                </p>
              )}
              <form onSubmit={send} className="ai-composer">
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    disabled={pending}
                  />
                  <span>
                    I agree to send the question and recent AI turns to
                    Google/Firebase for an AI response. I have removed private
                    information and understand the{" "}
                    <Link href="/policies/privacy/">privacy draft</Link>.
                  </span>
                </label>
                <label htmlFor="ai-question">Your planning question</label>
                <textarea
                  id="ai-question"
                  dir="auto"
                  rows={3}
                  maxLength={aiLimits.input}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  disabled={pending}
                  placeholder="For example: what belongs in a small first website?"
                  aria-describedby="ai-question-help"
                />
                <div className="ai-compose-actions">
                  <small id="ai-question-help">
                    {prompt.length} / 1,200 · {used} / 6 attempts this tab
                  </small>
                  {pending ? (
                    <button
                      type="button"
                      className="button button-secondary"
                      onClick={stop}
                    >
                      <Square size={14} />
                      Stop waiting
                    </button>
                  ) : (
                    <button
                      className="button"
                      disabled={
                        !ready || !prompt.trim() || used >= aiLimits.attempts
                      }
                    >
                      Ask AI
                      <Send size={15} />
                    </button>
                  )}
                </div>
              </form>
            </>
          )}
          {error && (
            <p className="notice notice-warning" role="alert">
              {error}
            </p>
          )}
          {notice && (
            <p className="ai-feedback" role="status">
              {notice}
            </p>
          )}
          <div className="ai-console-bottom">
            <span>
              <CheckCircle2 size={14} />
              No tools, file uploads or autonomous actions
            </span>
            {!unavailable && (
              <button className="text-button" type="button" onClick={clear}>
                <RotateCcw size={13} />
                Clear transcript
              </button>
            )}
          </div>
        </div>
      </section>
      <aside className="ai-boundaries">
        <div>
          <h3>Guidance, not a commitment.</h3>
          <p>
            AI cannot accept work, set prices, issue refunds, send messages or
            change account roles. A person approves consequential decisions.
          </p>
        </div>
        <div>
          <h3>A small, bounded conversation.</h3>
          <p>
            1,200-character questions, short responses, limited recent context
            and six attempts per tab. Browser limits are not tamper-proof
            spending caps; provider-side quotas are essential.
          </p>
        </div>
        <div>
          <h3>You stay in control.</h3>
          <p>
            No transcript is saved to this app’s database or localStorage.
            Google’s applicable processing/retention terms still apply. Clearing
            this page does not erase provider records.
          </p>
        </div>
      </aside>
    </div>
  );
}
