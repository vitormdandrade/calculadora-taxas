import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";

/**
 * Stateless Pro access: a checkout session id doubles as the access token.
 * We re-verify it against Stripe on every request — no database needed.
 *
 * Subscription purchases are re-checked against the SUBSCRIPTION status, so
 * access ends when the subscription is canceled or goes past_due instead of
 * lasting forever from a single payment.
 */
const ACTIVE_SUBSCRIPTION_STATUSES: Stripe.Subscription.Status[] = [
  "active",
  "trialing",
];

export async function isSessionPaid(
  sessionId: string | undefined
): Promise<boolean> {
  if (!sessionId || !process.env.STRIPE_SECRET_KEY) return false;
  try {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["subscription"],
    });

    if (session.mode === "subscription") {
      const expanded = session.subscription;
      if (!expanded) return false;
      const subscription =
        typeof expanded === "string"
          ? await stripe.subscriptions.retrieve(expanded)
          : expanded;
      if ("deleted" in subscription && subscription.deleted) return false;
      return ACTIVE_SUBSCRIPTION_STATUSES.includes(subscription.status);
    }

    return session.payment_status === "paid";
  } catch {
    return false;
  }
}
