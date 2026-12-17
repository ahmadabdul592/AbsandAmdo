import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import {
  getChatMessages,
  getChatSession,
  getChatSessions,
  getDb,
} from "@/lib/db";
import type { ChatStatus } from "@/lib/types";

const STATUSES: ChatStatus[] = ["bot", "waiting", "live", "closed"];

export async function GET(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const sessionIdRaw = searchParams.get("sessionId");
  const sessionId = sessionIdRaw ? Number(sessionIdRaw) : null;
  const sessions = getChatSessions();
  let messages: ReturnType<typeof getChatMessages> = [];
  let selected = null;
  if (sessionId) {
    const session = getChatSession(sessionId);
    if (session) {
      selected = session;
      messages = getChatMessages(sessionId);
    }
  } else if (sessions.length > 0) {
    selected = sessions[0];
    messages = getChatMessages(sessions[0].id);
  }
  return NextResponse.json({ sessions, selected, messages });
}

export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  let body: { sessionId?: number; body?: string };
  try {
    body = (await req.json()) as { sessionId?: number; body?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const session = body.sessionId ? getChatSession(Number(body.sessionId)) : null;
  const text = String(body.body || "").trim().slice(0, 2000);
  if (!session) return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
  if (!text) return NextResponse.json({ error: "Write a reply first." }, { status: 400 });
  const db = getDb();
  const ts = new Date().toISOString();
  db.prepare(
    "INSERT INTO chat_messages (session_id, sender, body, created_at) VALUES (?, 'agent', ?, ?)",
  ).run(session.id, text, ts);
  db.prepare("UPDATE chat_sessions SET status = 'live', updated_at = ? WHERE id = ?").run(
    ts,
    session.id,
  );
  return NextResponse.json({
    ok: true,
    selected: getChatSession(session.id),
    messages: getChatMessages(session.id),
    sessions: getChatSessions(),
  });
}

export async function PATCH(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  let body: { sessionId?: number; status?: string };
  try {
    body = (await req.json()) as { sessionId?: number; status?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const session = body.sessionId ? getChatSession(Number(body.sessionId)) : null;
  if (!session) return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
  if (!body.status || !STATUSES.includes(body.status as ChatStatus)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }
  const db = getDb();
  const ts = new Date().toISOString();
  db.prepare("UPDATE chat_sessions SET status = ?, updated_at = ? WHERE id = ?").run(
    body.status,
    ts,
    session.id,
  );
  if (body.status === "closed") {
    db.prepare(
      "INSERT INTO chat_messages (session_id, sender, body, created_at) VALUES (?, 'system', ?, ?)",
    ).run(session.id, "This conversation was closed by our team. Send a new message any time to restart the assistant.", ts);
  }
  return NextResponse.json({
    ok: true,
    selected: getChatSession(session.id),
    messages: getChatMessages(session.id),
    sessions: getChatSessions(),
  });
}
