import { NextResponse } from "next/server";
import { createOAuthState, oauthRedirectUri } from "@/lib/oauth";

export async function GET() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
      /\/$/,
      "",
    );
    return NextResponse.redirect(
      `${base}/account?oauth_error=${encodeURIComponent(
        "Google sign-in is not configured.",
      )}`,
    );
  }
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: oauthRedirectUri("google"),
    response_type: "code",
    scope: "openid email profile",
    access_type: "online",
    prompt: "select_account",
    state: createOAuthState("google"),
  });
  return NextResponse.redirect(
    `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
  );
}
