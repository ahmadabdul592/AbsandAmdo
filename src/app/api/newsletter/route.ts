import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string };
    const email = (body.email || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }
    const db = getDb();
    db.prepare(
      "INSERT OR IGNORE INTO subscribers (email, created_at) VALUES (?, ?)",
    ).run(email, new Date().toISOString());
    return NextResponse.json({
      ok: true,
      message: "Welcome to the list. Your 10% code is WELCOME10.",
    });
  } catch {
    return NextResponse.json({ error: "Could not subscribe. Try again." }, { status: 500 });
  }
}
