"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { ArrowLeftIcon, InboxIcon, SendIcon } from "@/components/icons";
import type {
  ChatMessage,
  ChatSession,
  ChatSessionSummary,
  ChatStatus,
} from "@/lib/types";
import { formatDateTime, timeAgo } from "@/lib/utils";

function statusLabel(status: ChatStatus): string {
  if (status === "waiting") return "Waiting";
  if (status === "live") return "Live";
  if (status === "closed") return "Closed";
  return "Bot";
}

interface ChatsResponse {
  sessions: ChatSessionSummary[];
  selected: ChatSession | null;
  messages: ChatMessage[];
}

export default function AdminChatInbox({
  initialSessions,
}: {
  initialSessions: ChatSessionSummary[];
}) {
  const [sessions, setSessions] = useState<ChatSessionSummary[]>(initialSessions);
  const [selectedId, setSelectedId] = useState<number | null>(initialSessions[0]?.id ?? null);
  const [selected, setSelected] = useState<ChatSession | null>(initialSessions[0] ?? null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [loading, setLoading] = useState(Boolean(initialSessions[0]));
  const [error, setError] = useState("");
  const [showThread, setShowThread] = useState(false);

  const selectedIdRef = useRef<number | null>(selectedId);
  const bodyRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(false);

  const load = useCallback(async (id: number | null, silent = false) => {
    try {
      const res = await fetch(`/api/admin/chats${id ? `?sessionId=${id}` : ""}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Could not load chats");
      const data = (await res.json()) as ChatsResponse;
      setSessions(data.sessions);
      if (data.selected) {
        setSelected(data.selected);
        if (id === null) {
          selectedIdRef.current = data.selected.id;
          setSelectedId(data.selected.id);
        }
        setMessages((prev) => {
          if (
            prev.length === data.messages.length &&
            prev.every((m, i) => m.id === data.messages[i]?.id)
          ) {
            return prev;
          }
          return data.messages;
        });
      } else {
        setSelected(null);
        setMessages([]);
      }
      if (!silent) setError("");
    } catch {
      if (!silent) setError("Could not load conversations. Please refresh the page.");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  // First load (including when there are no conversations yet).
  useEffect(() => {
    if (mountedRef.current) return;
    mountedRef.current = true;
    void load(initialSessions.length > 0 ? initialSessions[0].id : null, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Poll the selected conversation every 3 seconds for new customer messages.
  useEffect(() => {
    selectedIdRef.current = selectedId;
    if (selectedId === null) return;
    void load(selectedId, true);
    const timer = window.setInterval(() => {
      void load(selectedIdRef.current, true);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [selectedId, load]);

  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, selectedId, loading]);

  const selectSession = (id: number) => {
    setSelectedId(id);
    selectedIdRef.current = id;
    setShowThread(true);
    setMessages([]);
    setReply("");
    setError("");
    setLoading(true);
    const summary = sessions.find((s) => s.id === id) || null;
    if (summary) setSelected(summary);
    void load(id, false);
  };

  const sendReply = async (e: FormEvent) => {
    e.preventDefault();
    const text = reply.trim();
    if (!text || !selectedId || sending) return;
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/admin/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: selectedId, body: text }),
      });
      const data = (await res.json()) as Partial<ChatsResponse> & { error?: string };
      if (!res.ok) throw new Error(data.error || "Could not send the reply.");
      if (data.sessions) setSessions(data.sessions);
      if (data.selected) setSelected(data.selected);
      if (data.messages) setMessages(data.messages);
      setReply("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the reply.");
    } finally {
      setSending(false);
    }
  };

  const changeStatus = async (next: ChatStatus) => {
    if (!selectedId || actionBusy) return;
    setActionBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/chats", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: selectedId, status: next }),
      });
      const data = (await res.json()) as Partial<ChatsResponse> & { error?: string };
      if (!res.ok) throw new Error(data.error || "Could not update the chat.");
      if (data.sessions) setSessions(data.sessions);
      if (data.selected) setSelected(data.selected);
      if (data.messages) setMessages(data.messages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the chat.");
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <>
      {error && (
        <div className="notice notice--error admin-notice" role="alert">
          {error}
        </div>
      )}
      <div className={`admin-chat-layout ${showThread ? "show-thread" : ""}`}>
        <aside className="chat-inbox">
          <div className="chat-inbox-head">
            <h3>Conversations</h3>
            <span>{sessions.length}</span>
          </div>
          {sessions.length === 0 ? (
            <div className="admin-empty">
              <InboxIcon size={26} />
              <p>No conversations yet. They will appear here when a customer opens the store chat.</p>
            </div>
          ) : (
            <div className="inbox-list">
              {sessions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`inbox-item ${s.id === selectedId ? "is-active" : ""}`}
                  onClick={() => selectSession(s.id)}
                >
                  <span className="inbox-avatar">{(s.name || "G").charAt(0).toUpperCase()}</span>
                  <span className="inbox-main">
                    <span className="inbox-top">
                      <strong>{s.name || "Guest visitor"}</strong>
                      <time suppressHydrationWarning>{timeAgo(s.updatedAt)}</time>
                    </span>
                    <span className="inbox-preview">
                      {s.lastSender === "agent" ? "You: " : ""}
                      {s.lastMessage || "No messages yet"}
                    </span>
                    <span className={`inbox-status inbox-status--${s.status}`}>
                      {statusLabel(s.status)}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </aside>

        <section className="chat-thread">
          {!selected ? (
            <div className="admin-empty chat-thread-empty">
              <InboxIcon size={30} />
              <p>Select a conversation to read and reply.</p>
            </div>
          ) : (
            <>
              <header className="thread-head">
                <button
                  type="button"
                  className="thread-back"
                  onClick={() => setShowThread(false)}
                  aria-label="Back to conversations"
                >
                  <ArrowLeftIcon size={18} />
                </button>
                <span className="inbox-avatar">{(selected.name || "G").charAt(0).toUpperCase()}</span>
                <div className="thread-who">
                  <strong>{selected.name || "Guest visitor"}</strong>
                  <span>
                    {selected.email || "No email shared"} · Started{" "}
                    {formatDateTime(selected.createdAt)}
                  </span>
                </div>
                <div className="thread-actions">
                  <span className={`status-pill status-pill--chat-${selected.status}`}>
                    {statusLabel(selected.status)}
                  </span>
                  <button
                    type="button"
                    className="btn-admin btn-admin--light btn-admin--sm"
                    onClick={() => changeStatus(selected.status === "closed" ? "bot" : "closed")}
                    disabled={actionBusy}
                  >
                    {selected.status === "closed" ? "Reopen chat" : "Close chat"}
                  </button>
                </div>
              </header>

              <div className="thread-body" ref={bodyRef}>
                {loading && messages.length === 0 ? (
                  <div className="center-loader">
                    <span className="spinner" />
                  </div>
                ) : (
                  messages.map((m) => {
                    if (m.sender === "system") {
                      return (
                        <div key={m.id} className="thread-system">
                          <span>{m.body}</span>
                          <time>{formatDateTime(m.createdAt)}</time>
                        </div>
                      );
                    }
                    const who =
                      m.sender === "customer"
                        ? selected.name || "Customer"
                        : m.sender === "agent"
                          ? "You (stylist)"
                          : "Concierge bot";
                    return (
                      <div key={m.id} className={`thread-msg thread-msg--${m.sender}`}>
                        <div className="thread-msg-meta">
                          <strong>{who}</strong>
                          <time>{formatDateTime(m.createdAt)}</time>
                        </div>
                        <div className="thread-bubble">{m.body}</div>
                      </div>
                    );
                  })
                )}
              </div>

              <form className="thread-reply" onSubmit={sendReply}>
                <textarea
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  rows={2}
                  placeholder={
                    selected.status === "closed"
                      ? "This chat is closed. Send a reply to reopen it and answer the customer…"
                      : "Write a reply to the customer…"
                  }
                  aria-label="Reply to customer"
                />
                <button
                  type="submit"
                  className="btn-admin btn-admin--gold"
                  disabled={sending || !reply.trim()}
                >
                  <SendIcon size={16} /> {sending ? "Sending…" : "Send reply"}
                </button>
                <p>
                  Replying switches this chat to Live. The customer sees your
                  message in the store chat within a couple of seconds.
                </p>
              </form>
            </>
          )}
        </section>
      </div>
    </>
  );
}
