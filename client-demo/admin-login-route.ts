import { NextRequest, NextResponse } from "next/server";
import { verifyPassword } from "../../../auth";
import { isAdminEmail, getAdminPasswordHash, getOrCreateUserByEmail, createSession } from "../../../user-store";

export async function POST(request: NextRequest) {
  const { email, password } = (await request.json()) as { email?: string; password?: string };
  const trimmed = (email || "").trim().toLowerCase();

  // Same generic failure for "not admin", "no password set" and "wrong password" - never
  // reveal which one it was.
  const fail = () => NextResponse.json({ error: "Email o contraseña incorrectos." }, { status: 401 });

  if (!trimmed || !password || !isAdminEmail(trimmed)) return fail();
  const hash = await getAdminPasswordHash(trimmed);
  if (!hash || !(await verifyPassword(password, hash))) return fail();

  const user = await getOrCreateUserByEmail(trimmed);
  const sessionId = await createSession(user.id);

  const isHttps = request.nextUrl.protocol === "https:" || request.headers.get("x-forwarded-proto") === "https";
  const res = NextResponse.json({ ok: true });
  res.cookies.set("adapta_session", sessionId, { httpOnly: true, sameSite: "lax", secure: isHttps, maxAge: 60 * 60 * 24 * 30, path: "/" });
  return res;
}
