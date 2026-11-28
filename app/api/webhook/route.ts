import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { getServiceClient } from "@/lib/supabase";
import { sendDeliverableEmail } from "@/lib/brevo";

/** PT-BR email body with the deliverable link + forever-valid note. */
function deliverableHtmlContent(productName: string, link: string): string {
  return `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#0f172a;">
    <h2 style="margin:0 0 16px;">Seu documento está pronto! ✅</h2>
    <p>Olá! O seu <strong>${productName}</strong> foi gerado com sucesso após a confirmação do pagamento.</p>
    <p style="margin:24px 0;">
      <a href="${link}" style="background:#0f172a;color:#ffffff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block;">Acessar meu documento</a>
    </p>
    <p style="font-size:14px;color:#64748b;">
      Este link permanece válido para sempre — você pode acessar o documento a qualquer momento,
      mesmo depois de fechar o navegador.
    </p>
    <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0;" />
    <p style="font-size:12px;color:#94a3b8;">ResolveKit — Gerado automaticamente. Não responda a este e-mail.</p>
  </div>
  `;
}

/** PT-BR email body for ResolveKit Pro: the access link + how it stays valid. */
function proHtmlContent(link: string, plan: string | null | undefined): string {
  const planLabel =
    plan === "yearly" ? "Plano anual (R$149,90/ano)" : "Plano mensal (R$19,90/mês)";
  return `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#0f172a;">
    <h2 style="margin:0 0 16px;">Seu ResolveKit Pro está liberado ✅</h2>
    <p>Olá! Confirmamos o seu pagamento — ${planLabel} — e o acesso às ferramentas Pro já está ativo.</p>
    <p style="margin:24px 0;">
      <a href="${link}" style="background:#0f172a;color:#ffffff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block;">Abrir o ResolveKit Pro</a>
    </p>
    <p style="font-size:14px;color:#64748b;">
      Guarde este e-mail: o link é o seu acesso e continua valendo enquanto a assinatura estiver ativa.
      Se a assinatura for cancelada ou o pagamento atrasar, o acesso é suspenso até a regularização.
      Você também pode abrir o link em Minhas compras (https://resolvekit.com.br/conta).
    </p>
    <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0;" />
    <p style="font-size:12px;color:#94a3b8;">ResolveKit — Gerado automaticamente. Não responda a este e-mail.</p>
  </div>
  `;
}

export async function POST(req: Request) {
  const signature = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !secret) {
    return NextResponse.json(
      { error: "Missing webhook signature or secret" },
      { status: 400 }
    );
  }

  const payload = await req.text();

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(payload, signature, secret);
  } catch (err) {
    console.error("[webhook] signature verification failed", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    // ── One-time purchases (Modo Pro R$39,90) ──
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const mode = session.mode;

      if (mode === "subscription") {
        // ResolveKit Pro: persist the purchase for /conta and email the access
        // link, exactly like the document products. The link is the Checkout
        // Session id, which lib/pro re-validates against the subscription
        // status on every request. Never throws — the webhook must return 200.
        try {
          const email =
            session.metadata?.email ?? session.customer_details?.email ?? null;
          const plan = session.metadata?.plan ?? null;

          if (!email) {
            console.log(
              `[webhook] subscription completed: no email — skipping persistence+delivery (session=${session.id})`
            );
            break;
          }

          try {
            await getServiceClient()
              .from("purchases")
              .upsert(
                {
                  payment_intent_id: session.id,
                  email,
                  product: session.metadata?.product ?? "resolvekit-pro",
                  amount_cents: session.amount_total ?? null,
                },
                { onConflict: "payment_intent_id", ignoreDuplicates: true }
              );
          } catch (err) {
            console.error(
              `[webhook] Purchase upsert failed (non-fatal): session=${session.id}`,
              err
            );
          }

          const origin =
            process.env.NEXT_PUBLIC_SITE_URL ?? "https://resolvekit.com.br";
          const link = `${origin}/pro?session_id=${session.id}`;

          const sent = await sendDeliverableEmail({
            to: email,
            productName: "ResolveKit Pro — Calculadora de Taxas",
            link,
            subject: "Seu acesso ao ResolveKit Pro — ResolveKit",
            htmlContent: proHtmlContent(link, plan),
          });

          if (sent) {
            console.log(
              `[webhook] Pro access email sent: session=${session.id} plan=${plan} to=${email}`
            );
          } else {
            console.error(
              `[webhook] Pro access email FAILED: session=${session.id} plan=${plan} to=${email}`
            );
          }
        } catch (err) {
          console.error(
            "[webhook] subscription completion handling error",
            err
          );
        }
      } else if (mode === "payment") {
        // Redirect-mode purchases (Modo Pro via CheckoutButton, legacy flows):
        // persist the purchase in Supabase (/conta) and email the deliverable
        // link. Mirrors the payment_intent.succeeded handler below so redirect
        // and embedded checkouts get identical entitlement behavior. Never
        // throws — the webhook must return 200.
        try {
          const metadata = session.metadata ?? {};
          const email =
            metadata.email ?? session.customer_details?.email ?? null;
          const piId =
            typeof session.payment_intent === "string"
              ? session.payment_intent
              : null;

          if (!email) {
            console.log(
              `[webhook] checkout.session.completed: no email — skipping persistence+delivery (session=${session.id})`
            );
            break;
          }

          // Best-effort: persist the purchase so it shows up in /conta.
          try {
            await getServiceClient()
              .from("purchases")
              .upsert(
                {
                  payment_intent_id: piId ?? session.id,
                  email,
                  product: metadata.product ?? "outro",
                  amount_cents: session.amount_total ?? null,
                },
                { onConflict: "payment_intent_id", ignoreDuplicates: true }
              );
            console.log(
              `[webhook] Purchase persisted (session): session=${session.id} product=${metadata.product ?? "outro"}`
            );
          } catch (err) {
            console.error(
              `[webhook] Purchase upsert failed (non-fatal): session=${session.id}`,
              err
            );
          }

          const origin =
            process.env.NEXT_PUBLIC_SITE_URL ?? "https://resolvekit.com.br";

          let link: string | null = null;
          let productName = "";

          switch (metadata.product) {
            case "cobranca":
              link = piId
                ? `${origin}/api/cobranca/get-letter?payment_intent=${piId}`
                : null;
              productName = "Carta de Cobrança — ResolveKit";
              break;
            case "contrato-freela":
              link = piId
                ? `${origin}/api/contrato-freela/get-contract?payment_intent=${piId}`
                : null;
              productName = "Contrato de Prestação de Serviço";
              break;
            case "contrato-aluguel":
              link = piId
                ? `${origin}/api/contrato-aluguel/get-contract?payment_intent=${piId}`
                : null;
              productName = "Contrato de Locação Residencial";
              break;
            case "rescisao-pdf":
              link = piId
                ? `${origin}/api/rescisao/get-report?payment_intent=${piId}`
                : null;
              productName = "Relatório PDF — Rescisão Trabalhista";
              break;
            default:
              // modo-pro: entitlement is the session URL itself
              link = `${origin}/pro?session_id=${session.id}`;
              productName = "Modo Pro — Calculadora de Taxas";
              break;
          }

          if (!link) break;

          const sent = await sendDeliverableEmail({
            to: email,
            productName,
            link,
            subject: "Seu documento está pronto — ResolveKit",
            htmlContent: deliverableHtmlContent(productName, link),
          });

          if (sent) {
            console.log(
              `[webhook] Deliverable email sent (session): session=${session.id} product=${metadata.product} to=${email}`
            );
          } else {
            console.error(
              `[webhook] Deliverable email FAILED (session): session=${session.id} product=${metadata.product} to=${email}`
            );
          }
        } catch (err) {
          // Never let email delivery break the webhook (must return 200).
          console.error(
            "[webhook] checkout.session.completed handling error",
            err
          );
        }
      }
      break;
    }

    // ── Subscription lifecycle ──
    case "customer.subscription.created": {
      const sub = event.data.object as Stripe.Subscription;
      console.log(
        `[webhook] Subscription created: sub=${sub.id} customer=${sub.customer} plan=${sub.metadata?.plan}`
      );
      break;
    }

    case "customer.subscription.updated": {
      const sub = event.data.object as Stripe.Subscription;
      console.log(
        `[webhook] Subscription updated: sub=${sub.id} status=${sub.status}`
      );
      break;
    }

    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      console.log(
        `[webhook] Subscription cancelled: sub=${sub.id} customer=${sub.customer}`
      );
      break;
    }

    // ── Payment events for subscriptions ──
    case "invoice.paid": {
      const invoice = event.data.object as Stripe.Invoice;
      console.log(
        `[webhook] Invoice paid: invoice=${invoice.id} amount=${invoice.amount_paid} subscription=${invoice.subscription}`
      );
      break;
    }

    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice;
      console.log(
        `[webhook] Invoice payment failed: invoice=${invoice.id} subscription=${invoice.subscription}`
      );
      break;
    }

    // ── Embedded checkout payments (PaymentIntent-driven) ──
    // Deliver the purchased document link by email so closing the browser
    // never loses the purchase. Never throws — the webhook must return 200.
    case "payment_intent.succeeded": {
      try {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        const metadata = paymentIntent.metadata ?? {};
        const email = metadata.email;

        if (!email) {
          console.log(
            `[webhook] payment_intent.succeeded: no email metadata — skipping delivery (pi=${paymentIntent.id})`
          );
          break;
        }

        // Best-effort: persist the purchase so it shows up in /conta.
        // A failure must NOT block the Brevo email or throw — the webhook
        // always returns 200.
        try {
          await getServiceClient()
            .from("purchases")
            .upsert(
              {
                payment_intent_id: paymentIntent.id,
                email,
                product: metadata.product ?? "outro",
                amount_cents: paymentIntent.amount ?? null,
              },
              { onConflict: "payment_intent_id", ignoreDuplicates: true }
            );
          console.log(
            `[webhook] Purchase persisted: pi=${paymentIntent.id} product=${metadata.product ?? "outro"}`
          );
        } catch (err) {
          console.error(
            `[webhook] Purchase upsert failed (non-fatal): pi=${paymentIntent.id}`,
            err
          );
        }

        const id = paymentIntent.id;
        const origin =
          process.env.NEXT_PUBLIC_SITE_URL ?? "https://resolvekit.com.br";

        let link: string | null = null;
        let productName = "";

        switch (metadata.product) {
          case "cobranca":
            link = `${origin}/api/cobranca/get-letter?payment_intent=${id}`;
            productName = "Carta de Cobrança — ResolveKit";
            break;
          case "contrato-freela":
            link = `${origin}/api/contrato-freela/get-contract?payment_intent=${id}`;
            productName = "Contrato de Prestação de Serviço";
            break;
          case "contrato-aluguel":
            link = `${origin}/api/contrato-aluguel/get-contract?payment_intent=${id}`;
            productName = "Contrato de Locação Residencial";
            break;
          case "rescisao-pdf":
            link = `${origin}/api/rescisao/get-report?payment_intent=${id}`;
            productName = "Relatório PDF — Rescisão Trabalhista";
            break;
          default:
            // modo-pro or unknown/missing product — skip silently
            console.log(
              `[webhook] payment_intent.succeeded: no deliverable for product=${metadata.product ?? "(none)"} (pi=${id})`
            );
            break;
        }

        if (!link) break;

        const sent = await sendDeliverableEmail({
          to: email,
          productName,
          link,
          subject: "Seu documento está pronto — ResolveKit",
          htmlContent: deliverableHtmlContent(productName, link),
        });

        if (sent) {
          console.log(
            `[webhook] Deliverable email sent: pi=${id} product=${metadata.product} to=${email}`
          );
        } else {
          console.error(
            `[webhook] Deliverable email FAILED: pi=${id} product=${metadata.product} to=${email}`
          );
        }
      } catch (err) {
        // Never let email delivery break the webhook (must return 200).
        console.error("[webhook] payment_intent.succeeded handling error", err);
      }
      break;
    }
  }

  return NextResponse.json({ received: true });
}
