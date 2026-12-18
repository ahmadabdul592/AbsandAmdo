import { NextResponse } from "next/server";
import { createCustomerAccount, getCustomerAccountByEmail } from "@/lib/db";
import {
  CUSTOMER_COOKIE,
  customerSessionToken,
  hashPassword,
} from "@/lib/customerAuth";
import { oauthRedirectUri, verifyOAuthState } from "@/lib/oauth";

function errorRedirect(message: string): NextResponse {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
    /\/$/,
    "",
  );
  return NextResponse.redirect(
    `${base}/account?oauth_error=${encodeURIComponent(message)}`,
  );
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code") || "";
  const state = url.searchParams.get("state") || "";
  if (!verifyOAuthState(state, "google")) {
    return errorRedirect("Google sign-in expired. Please try again.");
  }
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return errorRedirect("Google sign-in is not configured.");
  }
  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: oauthRedirectUri("google"),
        grant_type: "authorization_code",
      }),
      cache: "no-store",
    });
    const tokenData = (await tokenRes.json()) as {
      access_token?: string;
      error_description?: string;
    };
    if (!tokenRes.ok || !tokenData.access_token) {
      throw new Error(tokenData.error_description || "Google authorization failed");
    }
    const profileRes = await fetch(
      "https://openidconnect.googleapis.com/v1/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
        cache: "no-store",
      },
    );
    const profile = (await profileRes.json()) as {
      email?: string;
      name?: string;
      email_verified?: boolean;
    };
    if (!profileRes.ok || !profile.email || profile.email_verified !== true) {
      throw new Error("Google did not provide a verified email");
    }
    const email = profile.email.trim().toLowerCase();
    let account = getCustomerAccountByEmail(email);
    if (!account) {
      account = createCustomerAccount(
        profile.name?.trim() || "Google customer",
        email,
        hashPassword(crypto.randomUUID()),
      );
    }
    const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
      /\/$/,
      "",
    );
    const res = NextResponse.redirect(`${base}/account`);
    res.cookies.set(CUSTOMER_COOKIE, customerSessionToken(email), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 30 * 24 * 60 * 60,
    });
    return res;
  } catch (error) {
    return errorRedirect(
      error instanceof Error ? error.message : "Google sign-in failed.",
    );
  }
}
import crypto from "node:crypto";
