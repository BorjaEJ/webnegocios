import { NextRequest, NextResponse } from "next/server";
import { hashPassword } from "../../../auth";
import { getUserBySession, isAdminEmail, setAdminPasswordHash } from "../../../user-store";

export async function POST(request: NextRequest) {
  const user = await getUserBySession(request.cookies.get("adapta_session")?.value);
  if (!user || !isAdminEmail(user.email)) return NextResponse.json({ error: "No autorizado." }, { status: 403 });

  const { password } = (await request.json()) as { password?: string };
  if (!password || password.length < 8) return NextResponse.json({ error: "La contraseña debe tener al menos 8 caracteres." }, { status: 400 });

  await setAdminPasswordHash(user.email, await hashPassword(password));
  return NextResponse.json({ ok: true });
}
