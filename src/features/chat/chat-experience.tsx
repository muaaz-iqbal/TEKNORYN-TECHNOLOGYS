"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Send,
  Sparkles,
  RotateCcw,
  ShieldCheck,
  Copy,
  Check,
  Download,
  ArrowUpRight,
  Cpu,
  Tag,
  Code2,
  MessagesSquare,
} from "lucide-react";
import { vercelApiOrigin } from "@/lib/vercel-api";
import {
  generateStudioReply,
  type StudioChatMode,
  type StudioChatReply,
} from "./engine";

type ChatEntry =
  | { id: string; role: "user"; text: string; time: string }
  | {
      id: string;
      role: "assistant";
      reply: StudioChatReply;
      engine: "Vercel Cloud API" | "Instant Local";
      latencyMs: number;
      time: string;
    };

const MODES: {
  id: StudioChatMode;
  label: string;
  icon: typeof MessagesSquare;
}[] = [
  { id: "general", label: "All Topics", icon: MessagesSquare },
  { id: "pricing", label: "Lowest Pricing", icon: Tag },
  { id: "architecture", label: "Code & Stack", icon: Code2 },
  { id: "aurion", label: "AURION 3.1 & Mizanora", icon: Cpu },
];

const QUICK_PROMPTS: Record<StudioChatMode, string[]> = {
  general: [
    "Website aur Android app kitne mein banegi?",
    "Tell me about Founder Muaaz Iqbal & Mizanora",
    "What is AURION 3.1 on Hugging Face?",
    "How do we start a custom software or store build?",
  ],
  pricing: [
    "Show me your lowest PKR & USD starting prices",
    "How much does an e-commerce store cost?",
    "Android PWA vs Kotlin app cost?",
    "Price for a quick bug-fix or GSC SEO sprint?",
  ],
  architecture: [
    "How does your Firebase + Vercel hybrid stack work?",
    "How do you fix Google Search Console sitemap fetch errors?",
    "Native Kotlin vs Next.js PWA for budget Android phones?",
    "What security headers & CSP protections do you ship?",
  ],
  aurion: [
    "What models & GGUF sizes are inside AURION 3.1?",
    "How do I run AURION 3.1 offline with Ollama?",
    "How are TEKNORYN TECHNOLOGIES and Mizanora connected?",
    "Can we deploy private local AI for our company?",
  ],
};

let entrySeq = 1;
function nextEntryId(prefix: string): string {
  entrySeq += 1;
  return `${prefix}-${entrySeq}`;
}

function clockMs(): number {
  return typeof performance !== "undefined" ? performance.now() : 0;
}

function nowLabel(): string {
  try {
    return new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "now";
  }
}

function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={idx}>{part.slice(1, -1)}</code>;
    }
    return <span key={idx}>{part}</span>;
  });
}

const INITIAL_ENTRY: ChatEntry = {
  id: "welcome-0",
  role: "assistant",
  engine: "Instant Local",
  latencyMs: 2,
  time: "Ready",
  reply: {
    title: "Assalam-o-Alaikum! Welcome to TEKNORYN Studio Chat v4",
    body: "Ask about **lowest PKR/USD pricing**, **Next.js / Android / Python architecture**, **Founder Muaaz Iqbal & Mizanora**, or **AURION 3.1** on Hugging Face — in **English, Urdu, or Roman Urdu**.",
    bullets: [
      "Starter websites from **PKR 13,500 ($135 USD)** · E-commerce from **PKR 49,500 ($495 USD)**",
      "Powered by our stateless **Vercel Cloud API** with zero-latency local fallback & zero data tracking",
    ],
    actions: [
      { label: "See 35+ Country Pricing", href: "/pricing/" },
      { label: "Start a Project Brief", href: "/start-project/" },
    ],
    modeUsed: "general",
  },
};

export function ChatExperience() {
  const [mode, setMode] = useState<StudioChatMode>("general");
  const [entries, setEntries] = useState<ChatEntry[]>([INITIAL_ENTRY]);
  const [prompt, setPrompt] = useState("");
  const [pending, setPending] = useState(false);
  const [copiedId, setCopiedId] = useState<string>("");
  const threadRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    threadRef.current?.scrollTo({
      top: threadRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [entries, pending]);

  async function askQuestion(rawText: string) {
    const text = rawText.trim();
    if (!text || pending) return;

    const userMsg: ChatEntry = {
      id: nextEntryId("u"),
      role: "user",
      text,
      time: nowLabel(),
    };
    setEntries((prev) => [...prev, userMsg]);
    setPrompt("");
    setPending(true);

    const started = clockMs();
    let reply: StudioChatReply | null = null;
    let engine: "Vercel Cloud API" | "Instant Local" = "Instant Local";

    try {
      if (typeof navigator === "undefined" || navigator.onLine !== false) {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 3200);
        const res = await fetch(`${vercelApiOrigin()}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: text, mode }),
          signal: controller.signal,
        });
        window.clearTimeout(timer);
        if (res.ok) {
          const data = (await res.json()) as {
            ok?: boolean;
            reply?: StudioChatReply;
          };
          if (data.ok && data.reply) {
            reply = data.reply;
            engine = "Vercel Cloud API";
          }
        }
      }
    } catch {
      // Seamless fallback to deterministic local studio engine — zero errors.
    }

    if (!reply) {
      reply = generateStudioReply(text, mode);
      engine = "Instant Local";
    }

    const latencyMs = Math.max(2, Math.round(clockMs() - started));
    setEntries((prev) => [
      ...prev,
      {
        id: nextEntryId("a"),
        role: "assistant",
        reply,
        engine,
        latencyMs,
        time: nowLabel(),
      },
    ]);
    setPending(false);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void askQuestion(prompt);
  }

  async function copyReply(id: string, reply: StudioChatReply) {
    const plain = [
      reply.title,
      reply.body.replace(/\*\*/g, ""),
      ...(reply.bullets || []).map((b) => `- ${b.replace(/\*\*/g, "")}`),
      reply.code ? `\n${reply.code}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    try {
      await navigator.clipboard.writeText(plain);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(""), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  function exportTranscript() {
    const lines = [
      "# TEKNORYN TECHNOLOGIES — Studio Chat Transcript",
      `Exported: ${new Date().toISOString()}`,
      "",
      ...entries.map((entry) =>
        entry.role === "user"
          ? `## You (${entry.time})\n${entry.text}\n`
          : `## TEKNORYN Studio Assistant (${entry.engine} · ${entry.latencyMs}ms)\n### ${entry.reply.title}\n${entry.reply.body}\n${(
              entry.reply.bullets || []
            )
              .map((b) => `- ${b}`)
              .join("\n")}\n`,
      ),
    ];
    const blob = new Blob([lines.join("\n")], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "teknoryn-studio-chat.md";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="app-shell chat-surface chat-studio-v4">
      {/* Top Status & Mode Bar */}
      <div className="app-shell-bar" style={{ flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span className="live-dot" />
          <span className="app-shell-title">
            TEKNORYN Studio Chat · AI &amp; Quote Concierge
          </span>
        </div>
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          <span className="deal-badge" style={{ fontSize: 11 }}>
            <Sparkles size={11} /> Hybrid Vercel + Local
          </span>
          <button
            type="button"
            className="text-button"
            onClick={exportTranscript}
            title="Download chat as Markdown"
          >
            <Download size={13} /> Export .md
          </button>
          <button
            type="button"
            className="text-button"
            onClick={() => setEntries([INITIAL_ENTRY])}
          >
            <RotateCcw size={13} /> Reset
          </button>
        </div>
      </div>

      {/* Specialist Mode Tabs */}
      <div
        className="chat-mode-strip"
        role="group"
        aria-label="Assistant specialist mode"
      >
        {MODES.map((m) => {
          const Icon = m.icon;
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              className={`chat-mode-pill ${active ? "is-active" : ""}`}
              aria-pressed={active}
              onClick={() => setMode(m.id)}
            >
              <Icon size={13} />
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>

      {/* Conversation Thread */}
      <div className="chat-thread glass-strong" ref={threadRef}>
        {entries.map((entry) =>
          entry.role === "user" ? (
            <div key={entry.id} className="chat-msg user">
              <div>{entry.text}</div>
              <small className="chat-msg-meta">You · {entry.time}</small>
            </div>
          ) : (
            <div key={entry.id} className="chat-msg assistant chat-msg-rich">
              <div className="chat-reply-header">
                <strong>{entry.reply.title}</strong>
                <button
                  type="button"
                  className="chat-copy-btn"
                  onClick={() => void copyReply(entry.id, entry.reply)}
                  aria-label="Copy assistant response"
                >
                  {copiedId === entry.id ? (
                    <>
                      <Check size={12} /> Copied
                    </>
                  ) : (
                    <>
                      <Copy size={12} /> Copy
                    </>
                  )}
                </button>
              </div>
              <p className="chat-reply-body">
                {renderFormattedText(entry.reply.body)}
              </p>
              {entry.reply.bullets && entry.reply.bullets.length > 0 && (
                <ul className="chat-reply-bullets">
                  {entry.reply.bullets.map((b) => (
                    <li key={b}>{renderFormattedText(b)}</li>
                  ))}
                </ul>
              )}
              {entry.reply.code && (
                <pre className="chat-reply-code">
                  <code>{entry.reply.code}</code>
                </pre>
              )}
              {entry.reply.actions && entry.reply.actions.length > 0 && (
                <div className="chat-reply-actions">
                  {entry.reply.actions.map((act) =>
                    act.external ? (
                      <a
                        key={act.label}
                        href={act.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="chat-action-chip"
                      >
                        {act.label} <ArrowUpRight size={12} />
                      </a>
                    ) : (
                      <Link
                        key={act.label}
                        href={act.href}
                        className="chat-action-chip"
                      >
                        {act.label} <ArrowUpRight size={12} />
                      </Link>
                    ),
                  )}
                </div>
              )}
              <small className="chat-msg-meta">
                {entry.engine} · {entry.latencyMs} ms · {entry.time}
              </small>
            </div>
          ),
        )}

        {pending && (
          <div className="chat-msg assistant pending" aria-label="Thinking">
            <i />
            <i />
            <i />
          </div>
        )}
      </div>

      {/* Quick Starter Prompts */}
      <div className="chat-quick-bar" aria-label="Suggested questions">
        {QUICK_PROMPTS[mode].map((q) => (
          <button
            key={q}
            type="button"
            className="chat-quick-chip"
            disabled={pending}
            onClick={() => void askQuestion(q)}
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input Composer */}
      <form className="chat-composer" onSubmit={handleSubmit}>
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ask in English or Roman Urdu — pricing, Android/Next.js stack, AURION 3.1, SEO…"
          aria-label="Chat message"
          maxLength={600}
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

      {/* Privacy & Handover Footer */}
      <div className="chat-footer-bar">
        <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
          <ShieldCheck size={14} />
          Zero cookies, zero account tracking, and credentials auto-blocked.
        </span>
        <Link href="/start-project/" className="text-link">
          Ready? Submit a formal brief <ArrowUpRight size={13} />
        </Link>
      </div>
    </div>
  );
}
