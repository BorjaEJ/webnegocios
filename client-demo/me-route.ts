import { NextRequest, NextResponse } from "next/server";
import { getUserBySession, getSubscription, getUsage, getCredits, isAdminEmail } from "../../user-store";
import { PLANS } from "../../plans";

export async function GET(request: NextRequest) {
  const user = await getUserBySession(request.cookies.get("adapta_session")?.value);
  if (!user) return NextResponse.json({ loggedIn: false });

  const admin = isAdminEmail(user.email);
  const subscription = await getSubscription(user.id);
  const usage = await getUsage(user.id);
  const credits = await getCredits(user.id);
  const activePlan = subscription && subscription.status === "active" ? PLANS[subscription.plan] : null;

  return NextResponse.json({
    loggedIn: true,
    email: user.email,
    admin,
    plan: activePlan ? subscription!.plan : null,
    planName: admin ? "Administrador · ilimitado" : activePlan?.name ?? null,
    limit: activePlan?.limit ?? null,
    used: usage,
    remaining: activePlan ? Math.max(0, activePlan.limit - usage) : null,
    credits,
    hasStripeCustomer: Boolean(user.stripeCustomerId),
  });
}
