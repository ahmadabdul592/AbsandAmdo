import { NextResponse } from "next/server";
import { generateBotReply, WELCOME_MESSAGE } from "@/lib/chatbot";
import {
  getChatMessages,
  getChatSession,
  getChatSessionByVisitor,
  getDb,
} from "@/lib/db";
import type { ChatSession } from "@/lib/types";

interface ChatBody {
  action?: "init" | "message" | "handoff";
  visitorId?: string;
  text?: string;
  name?: string;
  email?: string;
  after?: number;
}

function now(): string {
  return new Date().toISOString();
}

function ensureSession(visitorId: string): ChatSession {
  const existing = getChatSessionByVisitor(visitorId);
  if (existing) return existing;
  const db = getDb();
  const ts = now();
  const info = db
    .prepare(
      `INSERT INTO chat_sessions (visitor_id, name, email, status, created_at, updated_at)
       VALUES (?, '', '', 'bot', ?, ?)`,
    )
    .run(visitorId, ts, ts);
  const sessionId = Number(info.lastInsertRowid);
  db.prepare(
    "INSERT INTO chat_messages (session_id, sender, body, created_at) VALUES (?, 'bot', ?, ?)",
  ).run(sessionId, WELCOME_MESSAGE, ts);
  return getChatSession(sessionId)!;
}

function touch(sessionId: number): void {
  getDb()
    .prepare("UPDATE chat_sessions SET updated_at = ? WHERE id = ?")
    .run(now(), sessionId);
}

function addMessage(sessionId: number, sender: string, body: string): void {
  getDb()
    .prepare(
      "INSERT INTO chat_messages (session_id, sender, body, created_at) VALUES (?, ?, ?, ?)",
    )
    .run(sessionId, sender, body, now());
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const visitorId = (searchParams.get("visitorId") || "").trim();
  const after = Number(searchParams.get("after") || 0);
  if (!visitorId) return NextResponse.json({ session: null, messages: [] });
  const session = getChatSessionByVisitor(visitorId);
  if (!session) return NextResponse.json({ session: null, messages: [] });
  return NextResponse.json({
    session,
    messages: getChatMessages(session.id, Number.isFinite(after) ? after : 0),
  });
}

export async function POST(req: Request) {
  let body: ChatBody;
  try {
    body = (await req.json()) as ChatBody;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const visitorId = String(body.visitorId || "").trim().slice(0, 80);
  if (!visitorId) {
    return NextResponse.json({ error: "Missing visitor id." }, { status: 400 });
  }
  const db = getDb();

  if (body.action === "init") {
    const session = ensureSession(visitorId);
    return NextResponse.json({ session, messages: getChatMessages(session.id) });
  }

  if (body.action === "message") {
    const text = String(body.text || "").trim().slice(0, 1000);
    if (!text) return NextResponse.json({ error: "Write a message first." }, { status: 400 });
    let session = ensureSession(visitorId);
    if (session.status === "closed") {
      db.prepare("UPDATE chat_sessions SET status = 'bot' WHERE id = ?").run(session.id);
      session = getChatSession(session.id)!;
    }
    addMessage(session.id, "customer", text);
    if (session.status === "bot") {
      const result = generateBotReply(text);
      addMessage(session.id, "bot", result.reply);
      touch(session.id);
      return NextResponse.json({
        session: getChatSession(session.id),
        messages: getChatMessages(session.id),
        suggestHandoff: result.suggestHandoff,
      });
    }
    touch(session.id);
    return NextResponse.json({
      session: getChatSession(session.id),
      messages: getChatMessages(session.id),
      suggestHandoff: false,
    });
  }

  if (body.action === "handoff") {
    const session = ensureSession(visitorId);
    const name = String(body.name || "").trim().slice(0, 80);
    const email = String(body.email || "").trim().slice(0, 140);
    const nextStatus = session.status === "live" ? "live" : "waiting";
    db.prepare(
      "UPDATE chat_sessions SET name = ?, email = ?, status = ?, updated_at = ? WHERE id = ?",
    ).run(name || session.name, email || session.email, nextStatus, now(), session.id);
    if (session.status !== "waiting" && session.status !== "live") {
      addMessage(
        session.id,
        "system",
        `${name || "A customer"} asked to speak with a stylist. A team member will join shortly.`,
      );
      addMessage(
        session.id,
        "bot",
        `Thank you${name ? `, ${name.split(" ")[0]}` : ""}. I have passed your conversation to our concierge team. A stylist will join this chat shortly — please stay on this page. Our team is online Monday to Saturday, 9:00–18:00 GMT.`,
      );
    }
    touch(session.id);
    return NextResponse.json({
      session: getChatSession(session.id),
      messages: getChatMessages(session.id),
    });
  }

  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
