import { NextRequest, NextResponse } from "next/server";
import { getUserBySession, isAdminEmail, findUserByEmail, getClientArea, addSessionNote, setGuidelines, registerClient } from "../../../user-store";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function requireAdmin(request: NextRequest) {
  const user = await getUserBySession(request.cookies.get("adapta_session")?.value);
  return user && isAdminEmail(user.email) ? user : null;
}

export async function GET(request: NextRequest) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "No autorizado." }, { status: 403 });

  const email = request.nextUrl.searchParams.get("email") || "";
  const client = await findUserByEmail(email);
  if (!client) return NextResponse.json({ found: false });

  const area = await getClientArea(client.id);
  return NextResponse.json({ found: true, email: client.email, name: client.name || "", ...area });
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "No autorizado." }, { status: 403 });

  const body = (await request.json()) as { email?: string; action?: string; name?: string; date?: string; note?: string; guidelines?: string };

  if (body.action === "register") {
    const email = (body.email || "").trim().toLowerCase();
    if (!EMAIL_RE.test(email)) return NextResponse.json({ error: "Introduce un email válido." }, { status: 400 });
    const name = (body.name || "").trim().slice(0, 200);
    const user = await registerClient(email, name);
    return NextResponse.json({ ok: true, email: user.email, name: user.name || "", sessions: [], guidelines: "" });
  }

  const client = await findUserByEmail(body.email || "");
  if (!client) return NextResponse.json({ error: "Ese email todavía no está dado de alta. Dale de alta primero." }, { status: 404 });

  if (body.action === "add-session") {
    const date = (body.date || "").trim() || new Date().toISOString().slice(0, 10);
    const note = (body.note || "").trim().slice(0, 4000);
    if (!note) return NextResponse.json({ error: "Escribe algo en la nota de sesión." }, { status: 400 });
    await addSessionNote(client.id, date, note);
  } else if (body.action === "set-guidelines") {
    await setGuidelines(client.id, (body.guidelines || "").trim().slice(0, 4000));
  } else {
    return NextResponse.json({ error: "Acción no reconocida." }, { status: 400 });
  }

  const area = await getClientArea(client.id);
  return NextResponse.json({ ok: true, email: client.email, name: client.name || "", ...area });
}
