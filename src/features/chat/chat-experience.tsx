"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Send, Sparkles, RotateCcw, ShieldCheck } from "lucide-react";
import { aiConfiguration } from "@/features/ai/config";

type Msg = { role: "user" | "assistant"; text: string };

/**
 * Public showcase of the Studio Chat project — a fast, animated conversational
 * surface. This is a local demo: replies are canned showcase responses and
 * nothing leaves the browser. When live AI is owner-enabled, the page points
 * to /ai-help/ for the real, consented assistant.
 */
const demoReplies: { match: RegExp; text: string }[] = [
  {
    match: /(hi|hello|hey|salam|namaste)/i,
    text: "Salam! I'm the Studio Chat showcase. Ask me about websites, apps, or AI-assisted projects and I'll point you in the right direction.",
  },
  {
    match: /(website|web)/i,
    text: "For websites we start with the problem your visitors face, then build a responsive, accessible site with a clear path to conversion. Describe it on the Start Project page.",
  },
  {
    match: /(app|android|mobile)/i,
    text: "For apps we first decide whether a responsive web app or a native Android app fits best — device features, offline behavior, and store readiness are agreed during discovery.",
  },
  {
    match: /(ai|assistant|chatbot)/i,
    text: "AI work stays bounded and human-reviewed. The live assistant lives at /ai-help/ with explicit consent; this showcase runs entirely in your browser.",
  },
  {
    match: /(price|cost|rate|quote)/i,
    text: "Pricing is scope-dependent and agreed in a written PKR or USD proposal. Regional starting prices are on the pricing page, with a 10% first-project discount for new clients.",
  },
  {
    match: /(contact|start|project|begin)/i,
    text: "Great — head to /start-project/ and describe your idea in a few lines. A rough idea is a perfectly good place to start.",
  },
];

function pickReply(prompt: string): string {
  const hit = demoReplies.find((r) => r.match.test(prompt));
  return (
    hit?.text ??
    "That's a good question for a real conversation. This is a local showcase demo — head to /start-project/ or /ai-help/ for the live, human-led path."
  );
}

export function ChatExperience() {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      text: "Salam! This is the Studio Chat showcase — a fast, animated conversational experience. Try a question below.",
    },
  ]);
  const [prompt, setPrompt] = useState("");
  const [pending, setPending] = useState(false);
  const threadRef = useRef<HTMLDivElement | null>(null);
  const live =
    aiConfiguration.enabled && aiConfiguration.webConfigured;
  useEffect(() => {
    threadRef.current?.scrollTo({ top: 1e9, behavior: "smooth" });
  }, [messages, pending]);
  function send(e?: FormEvent) {
    e?.preventDefault();
    const text = prompt.trim();
    if (!text || pending) return;
    setMessages((prev) => [...prev, { role: "user", text }]);
    setPrompt("");
    setPending(true);
    window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: pickReply(text) },
      ]);
      setPending(false);
    }, 650);
  }
  return (
    <div className="app-shell chat-surface">
      <div className="app-shell-bar">
        <span className="live-dot" />
        <span className="app-shell-title">Studio Chat · showcase</span>
        <span style={{ marginLeft: "auto", fontSize: 12, opacity: 0.65 }}>
          {live ? "Live AI ready" : "Local demo"}
        </span>
      </div>
      <div className="chat-thread glass-strong" ref={threadRef}>
        {messages.map((msg, i) => (
          <div key={i} className={`chat-msg ${msg.role}`}>
            {msg.text}
          </div>
        ))}
        {pending && (
          <div className="chat-msg assistant pending" aria-label="Thinking">
            <i />
            <i />
            <i />
          </div>
        )}
      </div>
      <form className="chat-composer" onSubmit={send}>
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ask about a website, app, or AI project…"
          aria-label="Chat message"
          maxLength={400}
        />
        <button
          className="button-pro"
          type="submit"
          disabled={pending || !prompt.trim()}
          aria-label="Send message"
        >
          <Send size={16} />
          Send
        </button>
      </form>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "10px 16px",
          borderTop: "1px solid var(--glass-border)",
          fontSize: 12.5,
          color: "var(--muted)",
          background: "rgba(8,16,32,0.4)",
        }}
      >
        <ShieldCheck size={14} />
        <span>Runs entirely in your browser — nothing is sent or stored.</span>
        <button
          type="button"
          className="text-link"
          style={{ marginLeft: "auto", fontSize: 12.5 }}
          onClick={() =>
            setMessages([
              {
                role: "assistant",
                text: "Conversation cleared. Ask away again.",
              },
            ])
          }
        >
          <RotateCcw size={13} />
          Clear
        </button>
      </div>
      {live && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "8px 16px",
            borderTop: "1px solid var(--glass-border)",
            fontSize: 12.5,
          }}
        >
          <Sparkles size={13} />
          <Link href="/ai-help/" style={{ color: "#9cc2ff" }}>
            Live AI assistant →
          </Link>
        </div>
      )}
    </div>
  );
}
