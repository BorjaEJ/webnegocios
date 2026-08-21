import { NextRequest, NextResponse } from "next/server";
import { deleteSession } from "../../../user-store";

export async function POST(request: NextRequest) {
  const sessionId = request.cookies.get("adapta_session")?.value;
  if (sessionId) await deleteSession(sessionId);
  const res = NextResponse.json({ ok: true });
  res.cookies.delete("adapta_session");
  return res;
}
