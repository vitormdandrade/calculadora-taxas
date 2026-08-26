import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

/**
 * Verifica o status real de um PaymentIntent no Stripe.
 * Usado após redirect de 3DS: a página só mostra o estado de sucesso
 * se o pagamento estiver de fato `succeeded` (nunca confiar no param da URL).
 */
export async function GET(request: NextRequest) {
  const paymentIntentId = request.nextUrl.searchParams.get("payment_intent");
  if (!paymentIntentId) {
    return NextResponse.json(
      { error: "payment_intent não informado." },
      { status: 400 }
    );
  }

  try {
    const stripe = getStripe();
    const pi = await stripe.paymentIntents.retrieve(paymentIntentId);
    return NextResponse.json({ status: pi.status, amount: pi.amount });
  } catch {
    return NextResponse.json(
      { error: "Pagamento não encontrado." },
      { status: 404 }
    );
  }
}
