import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getCoupons, getDb } from "@/lib/db";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  return NextResponse.json({ coupons: getCoupons() });
}

export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  let body: { code?: string; percent?: number; minSpend?: number; active?: boolean };
  try {
    body = (await req.json()) as { code?: string; percent?: number; minSpend?: number; active?: boolean };
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const code = String(body.code || "").trim().toUpperCase();
  const percent = Math.floor(Number(body.percent));
  const minSpend = Math.max(0, Math.round(Number(body.minSpend) || 0));
  if (!/^[A-Z0-9_-]{3,24}$/.test(code)) {
    return NextResponse.json(
      { error: "Use 3–24 letters or numbers for the code." },
      { status: 400 },
    );
  }
  if (!Number.isFinite(percent) || percent < 1 || percent > 90) {
    return NextResponse.json({ error: "Discount must be between 1% and 90%." }, { status: 400 });
  }
  getDb()
    .prepare(
      `INSERT INTO coupons (code, percent, active, min_spend) VALUES (?, ?, ?, ?)
       ON CONFLICT(code) DO UPDATE SET percent = excluded.percent, active = excluded.active, min_spend = excluded.min_spend`,
    )
    .run(code, percent, body.active === false ? 0 : 1, minSpend);
  return NextResponse.json({ ok: true, coupons: getCoupons() });
}

export async function PATCH(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  let body: { code?: string; active?: boolean };
  try {
    body = (await req.json()) as { code?: string; active?: boolean };
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!body.code || typeof body.active !== "boolean") {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  }
  getDb()
    .prepare("UPDATE coupons SET active = ? WHERE code = ?")
    .run(body.active ? 1 : 0, body.code.toUpperCase());
  return NextResponse.json({ ok: true, coupons: getCoupons() });
}

export async function DELETE(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const code = (searchParams.get("code") || "").toUpperCase();
  if (!code) return NextResponse.json({ error: "Missing code." }, { status: 400 });
  getDb().prepare("DELETE FROM coupons WHERE code = ?").run(code);
  return NextResponse.json({ ok: true, coupons: getCoupons() });
}
