import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getUserBySession } from "../../user-store";

const PRICE_EUR_CENTS = Number(process.env.ADAPTA_EXTRA_PRICE_CENTS ?? 199);

export async function POST(request: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY) return NextResponse.json({ error: "El servidor no tiene configurado el pago." }, { status: 503 });

  const user = await getUserBySession(request.cookies.get("adapta_session")?.value);
  if (!user) return NextResponse.json({ error: "Inicia sesión antes de comprar." }, { status: 401 });

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const proto = request.nextUrl.protocol === "https:" || request.headers.get("x-forwarded-proto") === "https" ? "https" : "http";
  const origin = request.headers.get("origin") ?? `${proto}://${request.headers.get("host")}`;

  const params: Stripe.Checkout.SessionCreateParams = {
    mode: "payment",
    client_reference_id: user.id,
    metadata: { kind: "topup" },
    line_items: [{ quantity: 1, price_data: { currency: "eur", unit_amount: PRICE_EUR_CENTS, product_data: { name: "Ficha adaptada extra — Aula Única" } } }],
    success_url: `${origin}/adapta-aula.html?paid=1`,
    cancel_url: `${origin}/adapta-aula.html?paid=0`,
  };
  if (user.stripeCustomerId) params.customer = user.stripeCustomerId;
  else params.customer_email = user.email;

  const session = await stripe.checkout.sessions.create(params);
  return NextResponse.json({ url: session.url });
}
