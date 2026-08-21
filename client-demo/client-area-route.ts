import { NextRequest, NextResponse } from "next/server";
import { getUserBySession, getClientArea, isAdminEmail } from "../../user-store";

export async function GET(request: NextRequest) {
  const user = await getUserBySession(request.cookies.get("adapta_session")?.value);
  if (!user) return NextResponse.json({ error: "Inicia sesión para ver tu área." }, { status: 401 });
  if (isAdminEmail(user.email)) return NextResponse.json({ admin: true, email: user.email, sessions: [], guidelines: "" });

  const area = await getClientArea(user.id);
  return NextResponse.json({ admin: false, email: user.email, ...area });
}
