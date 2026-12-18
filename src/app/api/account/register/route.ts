import { NextResponse } from "next/server";
import { createCustomerAccount, getCustomerAccountByEmail } from "@/lib/db";
import {
  CUSTOMER_COOKIE,
  customerSessionToken,
  hashPassword,
} from "@/lib/customerAuth";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
      confirmPassword?: string;
    };
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const confirmPassword = String(body.confirmPassword || "");
    if (name.length < 2) {
      return NextResponse.json({ error: "Enter your full name." }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: "Use a password with at least 8 characters." },
        { status: 400 },
      );
    }
    if (password !== confirmPassword) {
      return NextResponse.json({ error: "Passwords do not match." }, { status: 400 });
    }
    if (getCustomerAccountByEmail(email)) {
      return NextResponse.json(
        { error: "An account with this email already exists. Sign in instead." },
        { status: 409 },
      );
    }
    const account = createCustomerAccount(name, email, hashPassword(password));
    const res = NextResponse.json({ ok: true, account: { name: account.name, email } });
    res.cookies.set(CUSTOMER_COOKIE, customerSessionToken(email), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 30 * 24 * 60 * 60,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Account could not be created." }, { status: 500 });
  }
}
