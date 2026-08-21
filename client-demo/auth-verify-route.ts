import { NextRequest, NextResponse } from "next/server";
import { verifyMagicToken } from "../../../auth";
import { getOrCreateUserByEmail, createSession } from "../../../user-store";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token") || "";
  const isHttps = request.nextUrl.protocol === "https:" || request.headers.get("x-forwarded-proto") === "https";
  const origin = `${isHttps ? "https" : "http"}://${request.headers.get("host")}`;
  const email = verifyMagicToken(token);
  if (!email) return NextResponse.redirect(`${origin}/area-cliente.html?auth=invalid`);

  const user = await getOrCreateUserByEmail(email);
  const sessionId = await createSession(user.id);

  const res = NextResponse.redirect(`${origin}/area-cliente.html?auth=ok`);
  res.cookies.set("adapta_session", sessionId, { httpOnly: true, sameSite: "lax", secure: isHttps, maxAge: 60 * 60 * 24 * 30, path: "/" });
  return res;
}
