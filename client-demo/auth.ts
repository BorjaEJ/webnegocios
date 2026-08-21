import { createHmac, timingSafeEqual, randomBytes, scrypt as scryptCallback } from "crypto";
import { promisify } from "util";

const scrypt = promisify(scryptCallback);

const TOKEN_TTL_MS = 1000 * 60 * 15; // 15 minutes

function sign(payload: string): string {
  const secret = process.env.AUTH_TOKEN_SECRET;
  if (!secret) throw new Error("missing_secret");
  return createHmac("sha256", secret).update(payload).digest("hex");
}

export function createMagicToken(email: string): string {
  const payload = JSON.stringify({ email, exp: Date.now() + TOKEN_TTL_MS });
  const encoded = Buffer.from(payload, "utf8").toString("base64url");
  return `${encoded}.${sign(encoded)}`;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  // timingSafeEqual requires equal-length buffers — a length mismatch is not itself secret,
  // but comparing against a fixed-length buffer keeps the failure path constant-time too.
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

export function verifyMagicToken(token: string): string | null {
  try {
    const [encoded, signature] = token.split(".");
    if (!encoded || !signature || !safeEqual(sign(encoded), signature)) return null;
    const { email, exp } = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as { email: string; exp: number };
    if (!email || Date.now() > exp) return null;
    return email;
  } catch {
    return null;
  }
}

export function feedToken(email: string): string {
  return sign(`feed:${email.toLowerCase()}`).slice(0, 32);
}

export function verifyFeedToken(email: string, token: string): boolean {
  return safeEqual(feedToken(email), token);
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derived = (await scrypt(password, salt, 64)) as Buffer;
  return `${salt}:${derived.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, hashHex] = stored.split(":");
  if (!salt || !hashHex) return false;
  const derived = (await scrypt(password, salt, 64)) as Buffer;
  const storedBuf = Buffer.from(hashHex, "hex");
  return storedBuf.length === derived.length && timingSafeEqual(derived, storedBuf);
}
