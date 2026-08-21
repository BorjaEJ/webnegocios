import { NextRequest, NextResponse } from "next/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RAQUEL_EMAIL = process.env.CONTACT_TO_EMAIL || "duranraquel05@gmail.com";

export async function POST(request: NextRequest) {
  if (!process.env.RESEND_API_KEY) return NextResponse.json({ error: "El servidor no tiene configurado el envío de email." }, { status: 503 });

  const { name, contact, message } = (await request.json()) as { name?: string; contact?: string; message?: string };
  const trimmedName = (name || "").trim().slice(0, 200);
  const trimmedContact = (contact || "").trim().slice(0, 200);
  const trimmedMessage = (message || "").trim().slice(0, 4000);
  if (!trimmedName || !trimmedContact || !trimmedMessage) return NextResponse.json({ error: "Rellena tu nombre, un contacto y el mensaje." }, { status: 400 });

  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
  const from = process.env.EMAIL_FROM || "Aula Única <onboarding@resend.dev>";

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: RAQUEL_EMAIL,
      reply_to: EMAIL_RE.test(trimmedContact) ? trimmedContact : undefined,
      subject: `Nueva consulta desde Aula Única — ${trimmedName}`,
      html: `<p><b>Nombre:</b> ${esc(trimmedName)}</p><p><b>Contacto:</b> ${esc(trimmedContact)}</p><p><b>Mensaje:</b></p><p>${esc(trimmedMessage).replace(/\n/g, "<br>")}</p>`,
    }),
  });
  if (!res.ok) return NextResponse.json({ error: "No se pudo enviar el mensaje." }, { status: 502 });

  return NextResponse.json({ sent: true });
}
