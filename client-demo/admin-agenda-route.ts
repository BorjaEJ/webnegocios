import { NextRequest, NextResponse } from "next/server";
import { getUserBySession, isAdminEmail, listAppointments, addAppointment, deleteAppointment, updateAppointment, updateAppointmentEmail, type Appointment } from "../../../user-store";
import { feedToken, verifyFeedToken } from "../../../auth";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

async function requireAdmin(request: NextRequest) {
  const user = await getUserBySession(request.cookies.get("adapta_session")?.value);
  return user && isAdminEmail(user.email) ? user : null;
}

function formatDateLong(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  if (!m) return iso;
  return `${+m[3]} de ${MESES[+m[2] - 1]} de ${m[1]}`;
}

function escHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
}

function buildConfirmationEmailHtml(appt: Appointment, summary: string): string {
  const greetName = escHtml(appt.name);
  const forChild = appt.childName ? ` para ${escHtml(appt.childName)}` : "";
  return `<div style="background:#f4f2ea;padding:32px 16px;font-family:'DM Sans',Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" style="max-width:560px;margin:0 auto;background:#fbfaf5;border-radius:20px;overflow:hidden;border:1px solid #d6ddd7;">
    <tr><td style="background:#285943;padding:28px 32px;">
      <div style="font-family:Georgia,'Times New Roman',serif;font-size:22px;color:#fbfaf5;">Aula Única</div>
      <div style="font-size:11px;color:#cae0d0;text-transform:uppercase;letter-spacing:.08em;margin-top:4px;">Pedagogía Terapéutica</div>
    </td></tr>
    <tr><td style="padding:32px;">
      <p style="font-size:16px;color:#173027;margin:0 0 18px;">Hola ${greetName},</p>
      <p style="font-size:15px;line-height:1.6;color:#173027;margin:0 0 22px;">Gracias por ponerte en contacto y confiar en Aula Única${forChild}. Aquí tienes un resumen de lo hablado y los detalles de vuestra cita.</p>
      <div style="background:#e2ece3;border-radius:14px;padding:20px 22px;margin-bottom:${summary ? "22" : "26"}px;">
        <div style="font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:#62736b;font-weight:700;margin-bottom:6px;">Fecha acordada</div>
        <div style="font-family:Georgia,'Times New Roman',serif;font-size:19px;color:#173027;">${escHtml(formatDateLong(appt.date))}</div>
      </div>
      ${summary ? `<div style="margin-bottom:26px;">
        <div style="font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:#62736b;font-weight:700;margin-bottom:10px;">Lo que hemos hablado</div>
        <p style="font-size:15px;line-height:1.65;color:#173027;margin:0;white-space:pre-line;">${escHtml(summary)}</p>
      </div>` : ""}
      <p style="font-size:15px;line-height:1.6;color:#173027;margin:0 0 6px;">Nos vemos el día acordado. Si necesitas cambiar algo o tienes cualquier duda antes, puedes escribirme respondiendo a este correo o por WhatsApp al 650 13 76 56.</p>
      <p style="font-size:15px;line-height:1.6;color:#173027;margin:22px 0 0;">Un abrazo,<br><b>Raquel González</b><br><span style="color:#62736b;font-size:13px;">Maestra de Primaria · Pedagogía Terapéutica</span></p>
    </td></tr>
    <tr><td style="background:#e2ece3;padding:16px 32px;text-align:center;">
      <span style="font-size:11px;color:#62736b;">Aula Única · aulaunica.com</span>
    </td></tr>
  </table>
</div>`;
}

function icsEscape(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}
function isoCompact(iso: string): string {
  return iso.replace(/-/g, "");
}
function isoPlusOneDay(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + 1));
  return `${dt.getUTCFullYear()}${String(dt.getUTCMonth() + 1).padStart(2, "0")}${String(dt.getUTCDate()).padStart(2, "0")}`;
}
function foldLine(line: string): string {
  if (line.length <= 74) return line;
  let out = line.slice(0, 74);
  let rest = line.slice(74);
  while (rest.length) {
    out += "\r\n " + rest.slice(0, 73);
    rest = rest.slice(73);
  }
  return out;
}
function veventLines(appt: Appointment): string[] {
  const summary = `Cita — ${appt.name}${appt.childName ? ` (${appt.childName})` : ""}`;
  const descriptionParts: string[] = [];
  if (appt.phone) descriptionParts.push(`Teléfono: ${appt.phone}`);
  if (appt.notes) descriptionParts.push(appt.notes);
  const stamp = new Date(appt.createdAt).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const lines = [
    "BEGIN:VEVENT",
    `UID:${appt.id}@aulaunica.com`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${isoCompact(appt.date)}`,
    `DTEND;VALUE=DATE:${isoPlusOneDay(appt.date)}`,
    `SUMMARY:${icsEscape(summary)}`,
  ];
  if (descriptionParts.length) lines.push(`DESCRIPTION:${icsEscape(descriptionParts.join("\n"))}`);
  lines.push("END:VEVENT");
  return lines;
}

function buildIcs(appt: Appointment): string {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Aula Única//Agenda//ES", "CALSCALE:GREGORIAN", ...veventLines(appt), "END:VCALENDAR"];
  return lines.map(foldLine).join("\r\n") + "\r\n";
}

function buildIcsFeed(appts: Appointment[]): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Aula Única//Agenda//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Aula Única — Agenda",
    "REFRESH-INTERVAL;VALUE=DURATION:PT4H",
    "X-PUBLISHED-TTL:PT4H",
  ];
  for (const appt of appts) lines.push(...veventLines(appt));
  lines.push("END:VCALENDAR");
  return lines.map(foldLine).join("\r\n") + "\r\n";
}

export async function GET(request: NextRequest) {
  // Calendar apps refetch this URL directly, with no session cookie — a per-admin token
  // in the URL itself is the only gate, so it must be validated before requireAdmin().
  const feedTok = request.nextUrl.searchParams.get("feed");
  const feedEmail = request.nextUrl.searchParams.get("email");
  if (feedTok && feedEmail) {
    const email = feedEmail.trim().toLowerCase();
    if (!isAdminEmail(email) || !verifyFeedToken(email, feedTok)) {
      return new NextResponse("No autorizado.", { status: 403 });
    }
    return new NextResponse(buildIcsFeed(await listAppointments()), {
      headers: { "Content-Type": "text/calendar; charset=utf-8" },
    });
  }

  const admin = await requireAdmin(request);
  if (!admin) return NextResponse.json({ error: "No autorizado." }, { status: 403 });

  const icsId = request.nextUrl.searchParams.get("ics");
  if (icsId) {
    const appt = (await listAppointments()).find((a) => a.id === icsId);
    if (!appt) return NextResponse.json({ error: "No encontrada." }, { status: 404 });
    return new NextResponse(buildIcs(appt), {
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": `attachment; filename="cita-${appt.date}.ics"`,
      },
    });
  }

  if (request.nextUrl.searchParams.get("feedUrl") !== null) {
    const host = request.headers.get("host");
    const token = feedToken(admin.email);
    const query = `feed=${token}&email=${encodeURIComponent(admin.email)}`;
    return NextResponse.json({
      url: `https://${host}/api/admin/agenda?${query}`,
      webcal: `webcal://${host}/api/admin/agenda?${query}`,
    });
  }

  return NextResponse.json({ appointments: await listAppointments() });
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "No autorizado." }, { status: 403 });

  const body = (await request.json()) as {
    action?: string; id?: string; email?: string; summary?: string;
    name?: string; childName?: string; phone?: string; date?: string; notes?: string;
  };

  if (body.action === "update") {
    const id = (body.id || "").trim();
    const name = (body.name || "").trim().slice(0, 200);
    const childName = (body.childName || "").trim().slice(0, 200);
    const phone = (body.phone || "").trim().slice(0, 60);
    const email = (body.email || "").trim().slice(0, 200);
    const date = (body.date || "").trim();
    const notes = (body.notes || "").trim().slice(0, 2000);
    if (!id || !name || !date) return NextResponse.json({ error: "Necesito al menos el nombre y la fecha." }, { status: 400 });

    const updated = await updateAppointment(id, { name, childName, phone, email, date, notes });
    if (!updated) return NextResponse.json({ error: "No encontrada." }, { status: 404 });
    return NextResponse.json({ ok: true, appointments: await listAppointments() });
  }

  if (body.action === "email") {
    if (!process.env.RESEND_API_KEY) return NextResponse.json({ error: "El servidor no tiene configurado el envío de email." }, { status: 503 });

    const id = (body.id || "").trim();
    const email = (body.email || "").trim().toLowerCase();
    const summary = (body.summary || "").trim().slice(0, 4000);
    if (!EMAIL_RE.test(email)) return NextResponse.json({ error: "Introduce un email válido." }, { status: 400 });

    const appt = (await listAppointments()).find((a) => a.id === id);
    if (!appt) return NextResponse.json({ error: "No encontrada." }, { status: 404 });
    if (appt.email !== email) await updateAppointmentEmail(id, email);

    const from = process.env.EMAIL_FROM || "Aula Única <onboarding@resend.dev>";
    const replyTo = process.env.CONTACT_TO_EMAIL || "duranraquel05@gmail.com";
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: email,
        reply_to: replyTo,
        subject: `Tu cita con Aula Única — ${formatDateLong(appt.date)}`,
        html: buildConfirmationEmailHtml(appt, summary),
      }),
    });
    if (!res.ok) return NextResponse.json({ error: "No se pudo enviar el email." }, { status: 502 });
    return NextResponse.json({ ok: true });
  }

  const name = (body.name || "").trim().slice(0, 200);
  const childName = (body.childName || "").trim().slice(0, 200);
  const phone = (body.phone || "").trim().slice(0, 60);
  const email = (body.email || "").trim().slice(0, 200);
  const date = (body.date || "").trim();
  const notes = (body.notes || "").trim().slice(0, 2000);
  if (!name || !date) return NextResponse.json({ error: "Necesito al menos el nombre y la fecha." }, { status: 400 });

  const appt = await addAppointment(name, childName, phone, email, date, notes);
  return NextResponse.json({ ok: true, appointments: await listAppointments(), created: appt });
}

export async function DELETE(request: NextRequest) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "No autorizado." }, { status: 403 });

  const id = request.nextUrl.searchParams.get("id") || "";
  if (!id) return NextResponse.json({ error: "Falta el id." }, { status: 400 });
  await deleteAppointment(id);
  return NextResponse.json({ ok: true, appointments: await listAppointments() });
}
