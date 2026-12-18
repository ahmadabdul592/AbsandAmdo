import { NextResponse } from "next/server";
import { getCustomerAccountByEmail } from "@/lib/db";
import {
  CUSTOMER_COOKIE,
  customerSessionToken,
  verifyPassword,
} from "@/lib/customerAuth";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const account = getCustomerAccountByEmail(email);
    if (!account || !verifyPassword(password, account.passwordHash)) {
      return NextResponse.json(
        { error: "Email or password is incorrect." },
        { status: 401 },
      );
    }
    const res = NextResponse.json({
      ok: true,
      account: { name: account.name, email: account.email },
    });
    res.cookies.set(CUSTOMER_COOKIE, customerSessionToken(email), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 30 * 24 * 60 * 60,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Sign in failed." }, { status: 500 });
  }
}
