"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowRightIcon,
  ChatIcon,
  CloseIcon,
  SendIcon,
  SparkleIcon,
} from "./icons";
import Logo from "./Logo";

interface UiMessage {
  id: number;
  sender: "customer" | "bot" | "agent" | "system";
  body: string;
  createdAt: string;
}

interface SessionInfo {
  id: number;
  status: "bot" | "waiting" | "live" | "closed";
  name: string;
  email: string;
}

const CHIPS = [
  "Delivery & returns",
  "Help me choose a perfume",
  "Sizing & fit for jallabiyas",
  "Track my order",
];

const VISITOR_KEY = "amdo_visitor_v1";

export default function SupportWidget() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false);
  const [handoffMode, setHandoffMode] = useState(false);
  const [handoffName, setHandoffName] = useState("");
  const [handoffEmail, setHandoffEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  const visitorIdRef = useRef("");
  const lastIdRef = useRef(0);
  const initStartedRef = useRef(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const storeMessages = useCallback((msgs: UiMessage[]) => {
    setMessages(msgs);
    lastIdRef.current = msgs.reduce((max, m) => Math.max(max, m.id), 0);
  }, []);

  // Let any page open the chat with window.dispatchEvent(new Event("amdo:open-chat")).
  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener("amdo:open-chat", handler);
    return () => window.removeEventListener("amdo:open-chat", handler);
  }, []);

  // Initialise the conversation the first time the widget opens.
  useEffect(() => {
    if (!open || initStartedRef.current) return;
    initStartedRef.current = true;
    let vid = "";
    try {
      vid = localStorage.getItem(VISITOR_KEY) || "";
    } catch {
      vid = "";
    }
    if (!vid) {
      vid =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `visitor-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      try {
        localStorage.setItem(VISITOR_KEY, vid);
      } catch {
        // Storage can be blocked; the session still works for this page view.
      }
    }
    visitorIdRef.current = vid;
    setLoading(true);
    fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "init", visitorId: vid }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not start chat.");
        setSession(data.session);
        storeMessages(data.messages || []);
      })
      .catch(() => {
        initStartedRef.current = false;
        setError("We could not connect to the concierge. Please try again.");
      })
      .finally(() => setLoading(false));
  }, [open, storeMessages]);

  // Poll for replies from a stylist while the chat is open.
  useEffect(() => {
    if (!open) return;
    const timer = window.setInterval(async () => {
      const vid = visitorIdRef.current;
      if (!vid || sending) return;
      try {
        const res = await fetch(
          `/api/chat?visitorId=${encodeURIComponent(vid)}&after=${lastIdRef.current}`,
        );
        if (!res.ok) return;
        const data = (await res.json()) as { session: SessionInfo | null; messages: UiMessage[] };
        if (data.session) setSession(data.session);
        if (data.messages && data.messages.length > 0) {
          const incoming = data.messages;
          const fresh = incoming.filter((m) => m.id > lastIdRef.current);
          if (fresh.length > 0) {
            lastIdRef.current = Math.max(lastIdRef.current, ...fresh.map((m) => m.id));
            setMessages((prev) => {
              const seen = new Set(prev.map((m) => m.id));
              const add = fresh.filter((m) => !seen.has(m.id));
              return add.length === 0 ? prev : [...prev, ...add];
            });
          }
        }
      } catch {
        // A dropped poll is harmless; the next one will retry.
      }
    }, 2500);
    return () => window.clearInterval(timer);
  }, [open, sending]);

  // Always keep the newest message in view.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing, open, handoffMode]);

  const refresh = useCallback(async () => {
    const vid = visitorIdRef.current;
    if (!vid) return;
    try {
      const res = await fetch(`/api/chat?visitorId=${encodeURIComponent(vid)}&after=0`);
      const data = await res.json();
      if (data.session) setSession(data.session);
      if (data.messages) storeMessages(data.messages);
    } catch {
      // Ignore refresh errors.
    }
  }, [storeMessages]);

  const sendMessage = async (raw?: string) => {
    const text = (raw ?? input).trim();
    const vid = visitorIdRef.current;
    if (!text || sending || !vid) return;
    setError(null);
    setInput("");
    setSending(true);
    setHandoffMode(false);
    const tempId = -Date.now();
    setMessages((prev) => [
      ...prev,
      { id: tempId, sender: "customer", body: text, createdAt: new Date().toISOString() },
    ]);
    const willBotReply = !session || session.status === "bot" || session.status === "closed";
    if (willBotReply) setTyping(true);
    try {
      const [res] = await Promise.all([
        fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "message", visitorId: vid, text }),
        }),
        new Promise((resolve) => setTimeout(resolve, willBotReply ? 650 : 180)),
      ]);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Message could not be sent.");
      setSession(data.session);
      storeMessages(data.messages || []);
      setTyping(false);
    } catch (err) {
      setTyping(false);
      setError(err instanceof Error ? err.message : "Message could not be sent.");
      await refresh();
    } finally {
      setSending(false);
    }
  };

  const submitInput = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage();
  };

  const submitHandoff = async (e: FormEvent) => {
    e.preventDefault();
    const vid = visitorIdRef.current;
    if (!vid || sending) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "handoff",
          visitorId: vid,
          name: handoffName.trim(),
          email: handoffEmail.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not connect you.");
      setSession(data.session);
      storeMessages(data.messages || []);
      setHandoffMode(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not connect you.");
    } finally {
      setSending(false);
    }
  };

  const renderBody = (body: string): ReactNode[] => {
    const parts = body.split(/(\/(?:product|shop|track|info|checkout)[^\s]*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("/")) {
        const href = part.replace(/[.,;:!?)]+$/, "");
        return (
          <Link key={i} href={href} className="chat-link" onClick={() => setOpen(false)}>
            {href}
          </Link>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  const status = !session
    ? "bot"
    : session.status === "closed"
      ? "bot"
      : session.status;

  const statusLabel = loading
    ? "Connecting…"
    : status === "live"
      ? "Live with a stylist"
      : status === "waiting"
        ? "Connecting you to a stylist…"
        : "Quick answers · always on";

  return (
    <>
      {!open && (
        <button
          type="button"
          className="chat-launcher"
          onClick={() => setOpen(true)}
          aria-label="Open concierge chat"
        >
          <span className="chat-launcher-icon">
            <ChatIcon size={21} />
          </span>
          <span className="chat-launcher-text">
            <strong>Need help?</strong>
            <small>Ask our concierge</small>
          </span>
          <span className="chat-launcher-dot" />
        </button>
      )}

      {open && (
        <section className="chat-panel" role="dialog" aria-modal="false" aria-label="AMDO concierge chat">
          <header className="chat-head">
            <div className="chat-identity">
              <span className="chat-avatar">
                <Logo showText={false} />
              </span>
              <div>
                <h3>AMDO Concierge</h3>
                <p className={`chat-status chat-status--${status}`}>
                  <span className="chat-status-dot" />
                  {statusLabel}
                </p>
              </div>
            </div>
            <button
              type="button"
              className="icon-btn chat-close"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
            >
              <CloseIcon size={20} />
            </button>
          </header>

          <div className="chat-body" ref={listRef} aria-live="polite">
            <div className="chat-intro">
              <SparkleIcon size={14} />
              <span>Ask about products, sizing, delivery or your order.</span>
            </div>

            {loading ? (
              <div className="chat-loading">
                <span className="spinner" />
              </div>
            ) : (
              messages.map((m) => {
                if (m.sender === "system") {
                  return (
                    <div key={m.id} className="chat-system">
                      {m.body}
                    </div>
                  );
                }
                const mine = m.sender === "customer";
                return (
                  <div
                    key={m.id}
                    className={`chat-msg ${mine ? "chat-msg--customer" : "chat-msg--bot"} ${
                      m.sender === "agent" ? "chat-msg--agent" : ""
                    }`}
                  >
                    {!mine && (
                      <span className="chat-msg-avatar">
                        {m.sender === "agent" ? "S" : "A"}
                      </span>
                    )}
                    <div className="chat-bubble">
                      {m.sender === "agent" && (
                        <span className="chat-bubble-label">Stylist</span>
                      )}
                      <div className="chat-bubble-text">{renderBody(m.body)}</div>
                    </div>
                  </div>
                );
              })
            )}

            {typing && (
              <div className="chat-msg chat-msg--bot">
                <span className="chat-msg-avatar">A</span>
                <div className="chat-bubble chat-typing" aria-label="Concierge is typing">
                  <i />
                  <i />
                  <i />
                </div>
              </div>
            )}

            {error && (
              <div className="chat-error" role="alert">
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    void refresh();
                  }}
                >
                  Retry
                </button>
              </div>
            )}
          </div>

          {status === "bot" && !handoffMode && !loading && (
            <div className="chat-chips" aria-label="Quick questions">
              {CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  disabled={sending}
                  onClick={() => void sendMessage(chip)}
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          {handoffMode ? (
            <form className="chat-handoff" onSubmit={submitHandoff}>
              <div className="chat-handoff-head">
                <strong>Connect with a stylist</strong>
                <p>Share your details so our team can help you personally.</p>
              </div>
              <input
                type="text"
                value={handoffName}
                onChange={(e) => setHandoffName(e.target.value)}
                placeholder="Your name"
                aria-label="Your name"
                maxLength={80}
              />
              <input
                type="email"
                value={handoffEmail}
                onChange={(e) => setHandoffEmail(e.target.value)}
                placeholder="Email address (optional)"
                aria-label="Email address"
                maxLength={140}
              />
              <div className="chat-handoff-actions">
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => setHandoffMode(false)}
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="btn btn--gold btn--sm"
                  disabled={sending}
                >
                  {sending ? "Connecting…" : "Connect me"} <ArrowRightIcon size={15} />
                </button>
              </div>
            </form>
          ) : (
            <div className="chat-foot">
              {status === "bot" && (
                <button
                  type="button"
                  className="chat-human-link"
                  onClick={() => {
                    setHandoffMode(true);
                    setHandoffName(session?.name || "");
                    setHandoffEmail(session?.email || "");
                  }}
                >
                  <span className="chat-human-dot" />
                  Talk to a person
                  <ArrowRightIcon size={13} />
                </button>
              )}
              {status === "waiting" && (
                <div className="chat-queue-note">
                  You are in the queue. A stylist will reply here shortly — feel free to add details below.
                </div>
              )}
              {status === "live" && (
                <div className="chat-live-note">
                  <span className="chat-human-dot chat-human-dot--live" />
                  You are chatting live with our team.
                </div>
              )}
              <form className="chat-input-row" onSubmit={submitInput}>
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    status === "live" || status === "waiting"
                      ? "Write a message to our team…"
                      : "Ask about a product, delivery or sizing…"
                  }
                  aria-label="Message"
                  maxLength={1000}
                  disabled={loading}
                />
                <button
                  type="submit"
                  className="chat-send"
                  disabled={sending || !input.trim() || loading}
                  aria-label="Send message"
                >
                  {sending ? <span className="spinner spinner--sm" /> : <SendIcon size={18} />}
                </button>
              </form>
              <p className="chat-privacy">
                Quick answers by our assistant. A human joins when you ask.
              </p>
            </div>
          )}
        </section>
      )}
    </>
  );
}
