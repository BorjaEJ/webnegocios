import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getUserBySession } from "../../user-store";

export async function POST(request: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY) return NextResponse.json({ error: "El servidor no tiene configurado el pago." }, { status: 503 });

  const user = await getUserBySession(request.cookies.get("adapta_session")?.value);
  if (!user?.stripeCustomerId) return NextResponse.json({ error: "No hay ninguna suscripción asociada a tu cuenta." }, { status: 400 });

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const proto = request.nextUrl.protocol === "https:" || request.headers.get("x-forwarded-proto") === "https" ? "https" : "http";
  const origin = request.headers.get("origin") ?? `${proto}://${request.headers.get("host")}`;
  const portal = await stripe.billingPortal.sessions.create({ customer: user.stripeCustomerId, return_url: `${origin}/adapta-aula.html` });
  return NextResponse.json({ url: portal.url });
}
