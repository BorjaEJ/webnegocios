import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getUserBySession } from "../../user-store";
import { PLANS, type Plan } from "../../plans";

export async function POST(request: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY) return NextResponse.json({ error: "El servidor no tiene configurado el pago." }, { status: 503 });

  const user = await getUserBySession(request.cookies.get("adapta_session")?.value);
  if (!user) return NextResponse.json({ error: "Inicia sesión antes de suscribirte." }, { status: 401 });

  const { plan } = (await request.json()) as { plan?: Plan };
  if (!plan || !PLANS[plan]) return NextResponse.json({ error: "Plan no válido." }, { status: 400 });

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const proto = request.nextUrl.protocol === "https:" || request.headers.get("x-forwarded-proto") === "https" ? "https" : "http";
  const origin = request.headers.get("origin") ?? `${proto}://${request.headers.get("host")}`;
  const planInfo = PLANS[plan];

  const params: Stripe.Checkout.SessionCreateParams = {
    mode: "subscription",
    client_reference_id: user.id,
    metadata: { kind: "subscription", plan, userId: user.id },
    subscription_data: { metadata: { plan, userId: user.id } },
    line_items: [{ quantity: 1, price_data: { currency: "eur", recurring: { interval: "month" }, unit_amount: planInfo.priceCents, product_data: { name: `Aula Única — Plan ${planInfo.name} (${planInfo.limit} documentos/mes)` } } }],
    success_url: `${origin}/adapta-aula.html?sub=1`,
    cancel_url: `${origin}/adapta-aula.html?sub=0`,
  };
  if (user.stripeCustomerId) params.customer = user.stripeCustomerId;
  else params.customer_email = user.email;

  const session = await stripe.checkout.sessions.create(params);
  return NextResponse.json({ url: session.url });
}
