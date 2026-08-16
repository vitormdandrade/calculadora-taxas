import { NextResponse } from "next/server";
import {
  getStripe,
  PRO_PRICE_CENTS,
  RESCISAO_PDF_PRICE_CENTS,
  COBRANCA_PRICE_CENTS,
  CONTRATO_ALUGUEL_PRICE_CENTS,
  CONTRATO_FREELA_PRICE_CENTS,
} from "@/lib/stripe";
import { getFieldKeys } from "@/lib/cobranca-letter";
import type { TemplateId } from "@/lib/cobranca-templates";

interface CheckoutBody {
  product?: string;
  embedded?: boolean;
  amount?: number;
  template?: string;
  [key: string]: unknown;
}

export async function POST(req: Request) {
  try {
    const stripe = getStripe();
    const origin =
      req.headers.get("origin") ??
      process.env.NEXT_PUBLIC_SITE_URL ??
      "https://resolvekit.com.br";

    let body: CheckoutBody = {};
    try {
      body = await req.json();
    } catch {
      // no JSON body — defaults to Modo Pro
    }

    const isRescisao = body.product === "rescisao-pdf";
    const isCobranca = body.product === "cobranca";
    const isContratoAluguel = body.product === "contrato-aluguel";
    const isContratoFreela = body.product === "contrato-freela";
    const unitAmount = isRescisao
      ? RESCISAO_PDF_PRICE_CENTS
      : isCobranca
        ? (body.amount ?? COBRANCA_PRICE_CENTS)
        : isContratoAluguel
          ? CONTRATO_ALUGUEL_PRICE_CENTS
          : isContratoFreela
            ? CONTRATO_FREELA_PRICE_CENTS
            : (body.amount ?? PRO_PRICE_CENTS);
    const productName = isRescisao
      ? "Relatório PDF — Rescisão Trabalhista"
      : isCobranca
        ? "Carta de Cobrança — ResolveKit"
        : isContratoAluguel
          ? "Contrato de Locação Residencial"
          : isContratoFreela
            ? "Contrato de Prestação de Serviço"
            : "Modo Pro — Calculadora de Taxas";
    const productDesc = isRescisao
      ? "Relatório completo com memória de cálculo das verbas rescisórias, direitos detalhados e orientações. Estimativa educacional baseada na CLT."
      : isCobranca
        ? "Modelo de documento formal para cobrança extrajudicial. Personalizado com seus dados."
        : isContratoAluguel
          ? "Contrato de locação de imóvel personalizado com 9 cláusulas. Baseado na Lei do Inquilinato (Lei nº 8.245/91). Pagamento único."
          : isContratoFreela
            ? "Contrato de prestação de serviços personalizado. Baseado nos artigos 593 a 609 do Código Civil Brasileiro. Pagamento único."
            : "Cálculo em lote via CSV, comparação entre Shopee, Mercado Livre, Amazon e Magalu, planilha de análise e ponto de equilíbrio. Pagamento único.";

    const metadata: Record<string, string> = isCobranca
      ? { product: "cobranca" }
      : isContratoAluguel
        ? { product: "contrato-aluguel" }
        : isContratoFreela
          ? { product: "contrato-freela" }
          : { product: isRescisao ? "rescisao-pdf" : "modo-pro" };

    // For cobranca, store all form fields in metadata for letter generation
    if (isCobranca) {
      const templateId = (typeof body.template === "string" ? body.template : "carta-cobranca") as TemplateId;
      metadata.template = templateId.slice(0, 480);
      const fieldKeys = getFieldKeys(templateId);
      for (const key of fieldKeys) {
        const val = body[key];
        if (typeof val === "string" && val.trim()) {
          metadata[key] = val.trim().slice(0, 480);
        }
      }
    }

    // For contrato-aluguel, store all form fields in metadata
    if (isContratoAluguel) {
      const contractFields = [
        "locadorNome", "locadorCpf", "locadorEndereco",
        "locatarioNome", "locatarioCpf", "locatarioEstadoCivil",
        "imovelEndereco", "imovelTipo",
        "valorAluguel", "vencimentoDia", "prazoMeses", "indiceReajuste",
        "multaAtraso", "garantia",
      ];
      for (const key of contractFields) {
        const val = body[key];
        if (typeof val === "string" && val.trim()) {
          metadata[key] = val.trim().slice(0, 480);
        }
      }
    }

    // For contrato-freela, store all form fields in metadata for contract generation
    if (isContratoFreela) {
      const contractFields = [
        "serviceType",
        "contractorName", "contractorDocument", "contractorAddress", "contractorEmail",
        "clientName", "clientDocument", "clientAddress", "clientEmail",
        "serviceDescription", "deliveryDeadline", "serviceValue", "paymentMethod",
        "confidentiality", "nonCompete", "intellectualProperty",
      ];
      for (const key of contractFields) {
        const val = body[key];
        if (typeof val === "string" && val.trim()) {
          metadata[key] = val.trim().slice(0, 480);
        } else if (typeof val === "boolean") {
          metadata[key] = String(val);
        }
      }
    }

    // For rescisao-pdf, store the calculation inputs in metadata so
    // /api/rescisao/get-report can rebuild the report after payment —
    // used by both the success-screen link and the Brevo email link.
    if (isRescisao) {
      const calcFields = [
        "salario",
        "dataAdmissao",
        "dataDesligamento",
        "motivo",
        "avisoPrevio",
        "temFeriasVencidas",
        "periodosVencidos",
      ];
      for (const key of calcFields) {
        const val = body[key];
        if (typeof val === "string" && val.trim()) {
          metadata[key] = val.trim().slice(0, 100);
        } else if (typeof val === "boolean") {
          metadata[key] = String(val);
        }
      }
    }

    // Store customer email for deliverable-link delivery (Brevo). Applies to
    // ALL products (including modo-pro) when the form captured an email.
    if (typeof body.email === "string" && body.email.trim()) {
      metadata.email = body.email.trim().slice(0, 120);
    }

    // ── Embedded mode: return PaymentIntent clientSecret ──
    if (body.embedded) {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: unitAmount,
        currency: "brl",
        metadata,
        description: `${productName} — ${productDesc}`,
      });

      return NextResponse.json({
        clientSecret: paymentIntent.client_secret,
        amount: unitAmount,
        product: isCobranca ? "cobranca" : isContratoAluguel ? "contrato-aluguel" : isContratoFreela ? "contrato-freela" : isRescisao ? "rescisao-pdf" : "modo-pro",
        paymentId: paymentIntent.id,
      });
    }

    // ── Redirect mode (legacy): return Stripe Checkout URL ──
    const cancelUrl = isRescisao ? `${origin}/rescisao` : `${origin}/marketplace`;
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      locale: "pt-BR",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "brl",
            unit_amount: unitAmount,
            product_data: {
              name: productName,
              description: productDesc,
            },
          },
        },
      ],
      success_url: `${origin}/sucesso?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl,
      metadata,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[checkout] failed", err);
    return NextResponse.json(
      { error: "Não foi possível iniciar o pagamento." },
      { status: 500 }
    );
  }
}
