import crypto from "node:crypto";
import { cookies } from "next/headers";

export const CUSTOMER_COOKIE = "amdo_customer";

function secret(): string {
  return process.env.SESSION_SECRET || "amdo-local-session-secret-change-me-in-production";
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}.${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, expectedHex] = stored.split(".");
  if (!salt || !expectedHex) return false;
  const expected = Buffer.from(expectedHex, "hex");
  const actual = crypto.scryptSync(password, salt, 64);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

function createSessionToken(email: string, days = 30): string {
  const exp = Date.now() + days * 24 * 60 * 60 * 1000;
  const encodedEmail = Buffer.from(email.toLowerCase()).toString("base64url");
  const payload = `${encodedEmail}.${exp}`;
  const sig = crypto
    .createHmac("sha256", secret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function customerSessionToken(email: string): string {
  return createSessionToken(email);
}

export async function getCustomerSessionEmail(): Promise<string | null> {
  const store = await cookies();
  const token = store.get(CUSTOMER_COOKIE)?.value;
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [encodedEmail, expRaw, sig] = parts;
  const exp = Number(expRaw);
  if (!encodedEmail || !exp || exp < Date.now()) return null;
  const payload = `${encodedEmail}.${expRaw}`;
  const expected = crypto
    .createHmac("sha256", secret())
    .update(payload)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    return Buffer.from(encodedEmail, "base64url").toString("utf8").toLowerCase();
  } catch {
    return null;
  }
}
