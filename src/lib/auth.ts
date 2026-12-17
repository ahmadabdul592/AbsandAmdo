import crypto from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "amdo_admin";

function secret(): string {
  return (
    process.env.SESSION_SECRET ||
    "amdo-local-session-secret-change-me-in-production"
  );
}

export function adminPassword(): string {
  return process.env.ADMIN_PASSWORD || "amdo-admin";
}

export function createSessionToken(days = 7): string {
  const exp = Date.now() + days * 24 * 60 * 60 * 1000;
  const sig = crypto
    .createHmac("sha256", secret())
    .update(`admin.${exp}`)
    .digest("base64url");
  return `${exp}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const [expRaw, sig] = token.split(".");
  const exp = Number(expRaw);
  if (!exp || !sig || exp < Date.now()) return false;
  const expected = crypto
    .createHmac("sha256", secret())
    .update(`admin.${exp}`)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(ADMIN_COOKIE)?.value);
}

export function checkPassword(input: string): boolean {
  const a = Buffer.from(input || "");
  const b = Buffer.from(adminPassword());
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
