import { NextRequest, NextResponse } from "next/server";
import { getUserBySession, isAdminEmail, listUsers } from "../../../user-store";

export async function GET(request: NextRequest) {
  const user = await getUserBySession(request.cookies.get("adapta_session")?.value);
  if (!user || !isAdminEmail(user.email)) return NextResponse.json({ error: "No autorizado." }, { status: 403 });

  const users = await listUsers();
  return NextResponse.json({ clients: users.map((u) => ({ email: u.email, createdAt: u.createdAt })) });
}
