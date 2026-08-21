import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { setStripeCustomer, upsertSubscription, addCredits } from "../../user-store";
import type { Plan } from "../../plans";

export async function POST(request: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) return NextResponse.json({ error: "Webhook no configurado." }, { status: 503 });
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

  const signature = request.headers.get("stripe-signature");
  const rawBody = await request.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature ?? "", process.env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return NextResponse.json({ error: "Firma inválida." }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const customerId = typeof session.customer === "string" ? session.customer : session.customer?.id;

    if (session.metadata?.kind === "subscription") {
      const userId = session.metadata.userId;
      const plan = session.metadata.plan as Plan | undefined;
      const subscriptionId = typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
      if (userId && customerId) await setStripeCustomer(userId, customerId);
      if (userId && plan && subscriptionId) await upsertSubscription({ userId, stripeSubscriptionId: subscriptionId, plan, status: "active" });
    } else if (session.client_reference_id) {
      await addCredits(session.client_reference_id, 1);
      if (customerId) await setStripeCustomer(session.client_reference_id, customerId);
    }
  }

  if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
    const sub = event.data.object as Stripe.Subscription;
    const userId = sub.metadata?.userId;
    const plan = sub.metadata?.plan as Plan | undefined;
    if (userId && plan) {
      const status = event.type === "customer.subscription.deleted" ? "canceled" : (sub.status as "active" | "past_due" | "canceled" | "unpaid");
      await upsertSubscription({ userId, stripeSubscriptionId: sub.id, plan, status });
    }
  }

  return NextResponse.json({ received: true });
}
