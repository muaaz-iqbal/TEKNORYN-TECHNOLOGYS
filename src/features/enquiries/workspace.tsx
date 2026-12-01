"use client";
import { useEffect, useRef, useState } from "react";
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  startAfter,
  type QueryDocumentSnapshot,
  type DocumentData,
} from "firebase/firestore";
import {
  Inbox,
  MessageSquare,
  Send,
  ArrowUpRight,
  RefreshCw,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useAccount } from "@/features/account/auth-provider";
import {
  enquiryError,
  enquiryStatuses,
  type EnquiryStatus,
} from "@/lib/enquiries";
import {
  enquiryDatabase,
  changeStatus,
  displayDate,
  newReference,
  sendMessage,
} from "./data";
type Entry = { id: string; data: DocumentData };
export function EnquiryWorkspace({ admin = false }: { admin?: boolean }) {
  const account = useAccount();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [selected, setSelected] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  const [cursors, setCursors] = useState<QueryDocumentSnapshot<DocumentData>[]>(
    [],
  );
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [lastDocument, setLastDocument] =
    useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const cursor = cursors.at(-1);
  const uid = account.user?.uid;
  useEffect(() => {
    if (!uid || !account.verified || (admin && !account.isAdmin)) return;
    let active = true;
    let stop: (() => void) | undefined;
    enquiryDatabase()
      .then((db) => {
        if (!active) return;
        const base = collection(db, "enquiries");
        const bounds = [
          orderBy("createdAt", "desc"),
          limit(25),
          ...(cursor ? [startAfter(cursor)] : []),
        ];
        const q = admin
          ? query(base, ...bounds)
          : query(base, where("ownerId", "==", uid), ...bounds);
        stop = onSnapshot(
          q,
          { includeMetadataChanges: true },
          (snapshot) => {
            if (!active || snapshot.metadata.fromCache) return;
            setEntries(
              snapshot.docs
                .filter((d) => !d.metadata.hasPendingWrites)
                .map((d) => ({ id: d.id, data: d.data() })),
            );
            setLastDocument(snapshot.docs.at(-1) || null);
            setLoading(false);
            setError("");
          },
          (e) => {
            if (active) {
              setError(enquiryError(e));
              setLoading(false);
            }
          },
        );
      })
      .catch((e) => {
        if (active) {
          setError(enquiryError(e));
          setLoading(false);
        }
      });
    return () => {
      active = false;
      stop?.();
    };
  }, [uid, account.verified, account.isAdmin, admin, reload, cursor]);
  const current = entries.find((e) => e.id === selected);
  const visible =
    admin && (statusFilter !== "all" || search.trim())
      ? entries.filter((entry) => {
          if (
            statusFilter !== "all" &&
            String(entry.data.status) !== statusFilter
          )
            return false;
          if (!search.trim()) return true;
          const haystack = [
            String(entry.data.brief?.name || ""),
            String(entry.data.brief?.type || ""),
            String(entry.data.brief?.problem || ""),
            String(entry.data.ownerEmail || ""),
            entry.id,
          ]
            .join(" ")
            .toLowerCase();
          return search
            .trim()
            .toLowerCase()
            .split(/\s+/)
            .every((term) => haystack.includes(term));
        })
      : entries;
  if (!uid || !account.verified || (admin && !account.isAdmin)) return null;
  return (
    <section className="enquiry-workspace" aria-labelledby="enquiries-title">
      <div className="enquiry-toolbar">
        <div>
          <div className="eyebrow">
            <Inbox size={14} />
            {admin ? "ADMIN INBOX" : "YOUR CONVERSATIONS"}
          </div>
          <h2 id="enquiries-title">
            {admin
              ? "Good work starts here."
              : "From an idea to a conversation."}
          </h2>
          <p>
            25 enquiries per page · private text conversations · no automatic
            email notifications
          </p>
        </div>
        <Link className="button button-small" href="/start-project/">
          New enquiry
          <ArrowUpRight size={14} />
        </Link>
      </div>
      {error && (
        <div className="notice notice-warning" role="alert">
          <p>{error}</p>
          <button
            className="text-button"
            onClick={() => {
              setError("");
              setLoading(true);
              setReload((n) => n + 1);
            }}
          >
            <RefreshCw size={14} />
            Retry connection
          </button>
        </div>
      )}
      {loading && <p role="status">Connecting to your private inbox…</p>}
      {!loading && !error && entries.length === 0 && (
        <div className="enquiry-empty">
          <MessageSquare size={30} />
          <h3>
            {cursors.length
              ? "No older enquiries on this page."
              : "No enquiries yet."}
          </h3>
          <p>
            Once an enquiry is confirmed by Firebase, it appears here. No sample
            records are shown.
          </p>
        </div>
      )}
      <nav className="enquiry-pagination" aria-label="Enquiry pages">
        <button
          type="button"
          className="button button-secondary button-small"
          disabled={loading || cursors.length === 0}
          onClick={() => {
            setCursors((previous) => previous.slice(0, -1));
            setEntries([]);
            setSelected("");
            setLoading(true);
          }}
        >
          Newer enquiries
        </button>
        <span>Page {cursors.length + 1}</span>
        <button
          type="button"
          className="button button-secondary button-small"
          disabled={loading || entries.length < 25 || !lastDocument}
          onClick={() => {
            if (!lastDocument) return;
            setCursors((previous) => [...previous, lastDocument]);
            setEntries([]);
            setSelected("");
            setLoading(true);
          }}
        >
          Older enquiries
        </button>
      </nav>
      {admin && entries.length > 0 && (
        <div className="admin-inbox-filters">
          <div className="currency-toggle" aria-label="Filter by status">
            {["all", ...enquiryStatuses].map((status) => (
              <button
                key={status}
                className={statusFilter === status ? "active" : ""}
                aria-pressed={statusFilter === status}
                onClick={() => setStatusFilter(status)}
              >
                {status === "all" ? "All" : status.replace("_", " ")}
              </button>
            ))}
          </div>
          <label className="admin-search">
            <Search size={15} aria-hidden="true" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search enquiries on this page"
              placeholder="Search name, type, email or reference"
              maxLength={80}
            />
          </label>
          <span className="auth-small">
            Showing {visible.length} of {entries.length} on this page
          </span>
        </div>
      )}
      {admin && entries.length > 0 && visible.length === 0 && (
        <div className="enquiry-empty">
          <Search size={26} />
          <p>No enquiries on this page match the current filter or search.</p>
        </div>
      )}
      <div className="enquiry-columns">
        <div className="enquiry-list" role="group" aria-label="Enquiries">
          {visible.map((entry) => (
            <button
              type="button"
              className="enquiry-card"
              key={entry.id}
              aria-pressed={selected === entry.id}
              onClick={() => setSelected(entry.id)}
            >
              <span
                className={`enquiry-status status-${String(entry.data.status)}`}
              >
                {String(entry.data.status).replace("_", " ")}
              </span>
              <strong>
                {String(entry.data.brief?.type || "Project enquiry")}
              </strong>
              <span>
                {String(entry.data.brief?.problem || "").slice(0, 125)}
              </span>
              <small>{displayDate(entry.data.createdAt)}</small>
              <code>{entry.id}</code>
            </button>
          ))}
        </div>
        {current ? (
          <EnquiryThread
            key={`${uid}:${current.id}`}
            entry={current}
            admin={admin}
          />
        ) : entries.length > 0 ? (
          <div className="enquiry-empty">
            <MessageSquare size={27} />
            <p>Select an enquiry to see its brief and conversation.</p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
function EnquiryThread({ entry, admin }: { entry: Entry; admin: boolean }) {
  const account = useAccount();
  const [messages, setMessages] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [body, setBody] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [attempt, setAttempt] = useState<{ id: string; body: string } | null>(
    null,
  );
  const locked = useRef(false);
  useEffect(() => {
    let active = true;
    let stop: (() => void) | undefined;
    enquiryDatabase()
      .then((db) => {
        if (!active) return;
        stop = onSnapshot(
          query(
            collection(db, "enquiries", entry.id, "messages"),
            orderBy("createdAt", "desc"),
            limit(50),
          ),
          { includeMetadataChanges: true },
          (snap) => {
            if (!active || snap.metadata.fromCache) return;
            setMessages(
              snap.docs
                .filter((d) => !d.metadata.hasPendingWrites)
                .map((d) => ({ id: d.id, data: d.data() }))
                .reverse(),
            );
            setLoading(false);
          },
          (e) => {
            if (active) {
              setError(enquiryError(e));
              setLoading(false);
            }
          },
        );
      })
      .catch((e) => {
        if (active) {
          setError(enquiryError(e));
          setLoading(false);
        }
      });
    return () => {
      active = false;
      stop?.();
    };
  }, [entry.id]);
  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (locked.current || !body.trim()) return;
    if (!navigator.onLine) {
      setError("You are offline. Connect before sending.");
      return;
    }
    locked.current = true;
    setPending(true);
    setError("");
    setNotice("Waiting for Firebase confirmation. Do not resend.");
    const current = attempt || { id: newReference(), body: body.trim() };
    setAttempt(current);
    const timer = setTimeout(
      () =>
        setNotice(
          "Delivery is still unconfirmed. It may complete after reconnecting; check this conversation before retrying.",
        ),
      20000,
    );
    try {
      await sendMessage(entry.id, current.id, current.body, !!account.isAdmin);
      setBody("");
      setAttempt(null);
      setNotice("Firebase confirmed your message.");
    } catch (e) {
      setError(enquiryError(e));
      setNotice(
        "Retry uses the same original message, not an edited duplicate.",
      );
    } finally {
      clearTimeout(timer);
      setPending(false);
      locked.current = false;
    }
  }
  return (
    <article className="enquiry-thread">
      <div className="enquiry-thread-heading">
        <div>
          <span className="eyebrow">PRIVATE ENQUIRY</span>
          <h3>
            {String(entry.data.brief?.name || "Client")} ·{" "}
            {String(entry.data.brief?.type || "Project")}
          </h3>
          <code>{entry.id}</code>
        </div>
        <span className={`enquiry-status status-${String(entry.data.status)}`}>
          {String(entry.data.status).replace("_", " ")}
        </span>
      </div>
      <details className="enquiry-brief">
        <summary>View submitted brief</summary>
        <dl>
          {Object.entries(entry.data.brief || {}).map(([key, value]) => (
            <div className="review-row" key={key}>
              <dt>{key}</dt>
              <dd>{String(value || "Not specified")}</dd>
            </div>
          ))}
        </dl>
        <p>Signed-in owner: {String(entry.data.ownerEmail || "")}</p>
      </details>
      {admin && (
        <div className="enquiry-status-actions">
          <span>Set status:</span>
          {enquiryStatuses.map((status) => (
            <button
              type="button"
              key={status}
              className="button button-secondary button-small"
              disabled={pending || status === entry.data.status}
              onClick={async () => {
                if (locked.current) return;
                if (!navigator.onLine) {
                  setError("You are offline. Connect before changing status.");
                  return;
                }
                locked.current = true;
                setPending(true);
                setError("");
                setNotice("Waiting for Firebase to confirm the status change.");
                try {
                  await changeStatus(entry.id, status as EnquiryStatus);
                  setNotice("Firebase confirmed the status change.");
                } catch (e) {
                  setError(enquiryError(e));
                } finally {
                  setPending(false);
                  locked.current = false;
                }
              }}
            >
              {status.replace("_", " ")}
            </button>
          ))}
        </div>
      )}
      <h4>Conversation</h4>
      <p className="auth-small">
        Latest 50 messages. Only enquiry owner and verified administrators can
        access this thread. One message every 10 seconds; no files, typing
        indicators or read receipts.
      </p>
      {loading && <p role="status">Connecting to messages…</p>}
      <ol className="enquiry-messages" aria-label="Conversation messages">
        {messages.map((message) => (
          <li
            key={message.id}
            className={
              message.data.senderId === account.user?.uid ? "message-own" : ""
            }
          >
            <div>
              <strong>
                {message.data.senderRole === "admin"
                  ? "TEKNORYN"
                  : message.data.senderId === account.user?.uid
                    ? "You"
                    : "Client"}
              </strong>
              <small>{displayDate(message.data.createdAt)}</small>
            </div>
            <p>{String(message.data.body || "")}</p>
          </li>
        ))}
      </ol>
      {!loading && messages.length === 0 && !error && (
        <p>No confirmed messages in this conversation yet.</p>
      )}
      {entry.data.status === "closed" ? (
        <p className="notice">
          This enquiry is closed. An administrator must reopen it before either
          side can add messages.
        </p>
      ) : (
        <form onSubmit={send} className="message-composer">
          <label htmlFor={`message-${entry.id}`}>Your message</label>
          <textarea
            id={`message-${entry.id}`}
            required
            minLength={1}
            maxLength={2000}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            disabled={pending || attempt !== null}
            placeholder="A useful question, update or next step. No passwords or confidential documents."
          />
          <button
            type="submit"
            className="button button-small"
            disabled={pending || !body.trim()}
          >
            <Send size={14} />
            {pending
              ? "Working…"
              : attempt
                ? "Retry original message"
                : "Send message"}
          </button>
        </form>
      )}
      {notice && <p role="status">{notice}</p>}
      {error && (
        <p role="alert" className="field-error">
          {error}
        </p>
      )}
    </article>
  );
}
