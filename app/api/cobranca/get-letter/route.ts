import { NextRequest } from "next/server";
import { getStripe } from "@/lib/stripe";
import {
  getFieldKeys,
  renderTemplateHtml,
} from "@/lib/cobranca-letter";
import type { TemplateId } from "@/lib/cobranca-templates";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const paymentIntentId = request.nextUrl.searchParams.get("payment_intent");
  if (!paymentIntentId) {
    return Response.json(
      { error: "payment_intent não informado." },
      { status: 400 }
    );
  }

  let paymentIntent;
  try {
    const stripe = getStripe();
    paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
  } catch {
    return Response.json(
      { error: "Pagamento não encontrado." },
      { status: 404 }
    );
  }

  if (paymentIntent.status !== "succeeded") {
    return Response.json(
      { error: "Pagamento não confirmado para este pedido." },
      { status: 402 }
    );
  }

  const metadata = paymentIntent.metadata ?? {};
  const templateId = (metadata.template as TemplateId) || "carta-cobranca";

  const fieldKeys = getFieldKeys(templateId);
  const fields: Record<string, string> = {};
  for (const key of fieldKeys) {
    if (typeof metadata[key] === "string") {
      fields[key] = metadata[key];
    }
  }

  if (!fields.seuNome) {
    return Response.json(
      { error: "Dados da carta não encontrados neste pagamento." },
      { status: 422 }
    );
  }

  const html = renderTemplateHtml(templateId, fields);

  const asDownload = request.nextUrl.searchParams.get("download") === "1";
  const filenames: Record<string, string> = {
    "carta-cobranca": "carta-de-cobranca.html",
    "notificacao-extrajudicial": "notificacao-extrajudicial.html",
    "cobranca-aluguel": "cobranca-de-aluguel.html",
  };
  const filename = filenames[templateId] || "documento.html";

  const headers: Record<string, string> = {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
  };
  if (asDownload) {
    headers["Content-Disposition"] = `attachment; filename="${filename}"`;
  }

  return new Response(html, { status: 200, headers });
}
