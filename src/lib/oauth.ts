import crypto from "node:crypto";

function secret(): string {
  return process.env.SESSION_SECRET || "amdo-local-session-secret-change-me-in-production";
}

export function createOAuthState(provider: "google"): string {
  const nonce = crypto.randomBytes(24).toString("base64url");
  const exp = Date.now() + 10 * 60 * 1000;
  const payload = `${provider}.${nonce}.${exp}`;
  const sig = crypto
    .createHmac("sha256", secret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyOAuthState(
  state: string,
  provider: "google",
): boolean {
  const parts = state.split(".");
  if (parts.length !== 4) return false;
  const [stateProvider, nonce, expRaw, sig] = parts;
  const exp = Number(expRaw);
  if (
    stateProvider !== provider ||
    !nonce ||
    !exp ||
    exp < Date.now()
  ) {
    return false;
  }
  const payload = `${stateProvider}.${nonce}.${expRaw}`;
  const expected = crypto
    .createHmac("sha256", secret())
    .update(payload)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function oauthRedirectUri(provider: "google"): string {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
    /\/$/,
    "",
  );
  return `${base}/api/account/oauth/${provider}/callback`;
}

