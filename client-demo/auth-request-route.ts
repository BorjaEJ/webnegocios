import { NextRequest, NextResponse } from "next/server";
import { createMagicToken } from "../../../auth";
import { findUserByEmail, isAdminEmail } from "../../../user-store";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  if (!process.env.AUTH_TOKEN_SECRET) return NextResponse.json({ error: "El servidor no tiene configurado el login." }, { status: 503 });
  if (!process.env.RESEND_API_KEY) return NextResponse.json({ error: "El servidor no tiene configurado el envío de email." }, { status: 503 });

  const { email } = (await request.json()) as { email?: string };
  const trimmed = (email || "").trim().toLowerCase();
  if (!EMAIL_RE.test(trimmed)) return NextResponse.json({ error: "Introduce un email válido." }, { status: 400 });

  // Sign-up is admin-only (Raquel gives clients access from her panel) - no self-service registration.
  // The response is identical whether or not the account exists: telling a stranger "this email
  // isn't a client" would leak who is (and isn't) receiving therapy for their child - a real
  // privacy leak for this kind of data, not just a generic account-enumeration nicety.
  const allowed = isAdminEmail(trimmed) || Boolean(await findUserByEmail(trimmed));

  if (allowed) {
    const token = createMagicToken(trimmed);
    const proto = request.nextUrl.protocol === "https:" || request.headers.get("x-forwarded-proto") === "https" ? "https" : "http";
    const origin = request.headers.get("origin") ?? `${proto}://${request.headers.get("host")}`;
    const link = `${origin}/api/auth/verify?token=${encodeURIComponent(token)}`;
    const from = process.env.EMAIL_FROM || "Aula Única <onboarding@resend.dev>";

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: trimmed,
        subject: "Tu enlace de acceso a Aula Única",
        html: `<p>Entra en Aula Única con este enlace (caduca en 15 minutos):</p><p><a href="${link}">${link}</a></p><p>Si no lo has pedido tú, ignora este correo.</p>`,
      }),
    });
    if (!res.ok) return NextResponse.json({ error: "No se pudo enviar el email." }, { status: 502 });
  }

  return NextResponse.json({ sent: true, note: "Si el email está dado de alta como cliente, te llegará un enlace en unos segundos." });
}
