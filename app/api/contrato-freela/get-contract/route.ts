import { NextRequest } from "next/server";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

function renderContractHtml(fields: Record<string, string>): string {
  const today = new Date().toLocaleDateString("pt-BR");

  const formatDate = (dateStr: string): string => {
    if (!dateStr) return "___/___/______";
    const [year, month, day] = dateStr.split("-");
    return `${day}/${month}/${year}`;
  };

  const formatCurrency = (value: string): string => {
    const num = parseFloat(value);
    if (isNaN(num)) return "R$ ______";
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(num);
  };

  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  const hasConfidentiality = fields.confidentiality === "true";
  const hasNonCompete = fields.nonCompete === "true";
  const hasIntellectualProperty = fields.intellectualProperty === "true";

  const safe = (key: string, fallback = "______________________") =>
    fields[key] ? esc(fields[key]) : fallback;

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Contrato de Prestação de Serviços</title>
<style>
  @page { size: A4; margin: 25mm; }
  body {
    font-family: "Times New Roman", Georgia, serif;
    font-size: 13px;
    line-height: 1.6;
    color: #1a1a1a;
    max-width: 700px;
    margin: 0 auto;
    padding: 40px 32px;
    background: #fff;
  }
  @media print {
    body { padding: 0; max-width: none; }
  }
  h1 { text-align: center; font-size: 18px; text-transform: uppercase; color: #1a365d; border-bottom: 2px solid #1a365d; padding-bottom: 12px; margin-bottom: 8px; }
  .subtitle { text-align: center; font-size: 12px; color: #555; margin-bottom: 28px; }
  .section { margin-bottom: 18px; }
  .section-title { font-size: 13px; font-weight: bold; color: #1a365d; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; margin-bottom: 10px; }
  .row { margin-bottom: 6px; }
  .label { font-weight: bold; }
  .clause { margin-bottom: 8px; padding-left: 12px; border-left: 2px solid #e2e8f0; }
  .signatures { margin-top: 60px; display: flex; justify-content: space-between; }
  .sig-col { width: 45%; text-align: center; }
  .sig-line { border-top: 1px solid #1a365d; margin-top: 50px; margin-bottom: 6px; }
  .sig-name { font-size: 11px; }
  .sig-date { text-align: center; margin-top: 20px; font-size: 11px; color: #555; }
  .disclaimer { margin-top: 40px; padding: 10px; background: #fffbeb; border: 1px solid #f59e0b; border-radius: 4px; font-size: 10px; color: #92400e; text-align: center; }
</style>
</head>
<body>
<h1>Contrato de Prestação de Serviços</h1>
<p class="subtitle">Contrato particular firmado em ${today}</p>

<div class="section">
  <p class="section-title">1. DAS PARTES</p>
  <p class="row">
    <strong>CONTRATANTE:</strong> ${safe("clientName")},
    ${fields.clientDocument && fields.clientDocument.length === 14 ? "CNPJ" : "CPF"}
    nº ${safe("clientDocument")},
    residente em ${safe("clientAddress")},
    e-mail: ${safe("clientEmail")}.
  </p>
  <p class="row" style="margin-top:8px;">
    <strong>CONTRATADO(A):</strong> ${safe("contractorName")},
    ${fields.contractorDocument && fields.contractorDocument.length === 14 ? "CNPJ" : "CPF"}
    nº ${safe("contractorDocument")},
    residente em ${safe("contractorAddress")},
    e-mail: ${safe("contractorEmail")}.
  </p>
</div>

<div class="section">
  <p class="section-title">2. DO OBJETO</p>
  <p>O presente contrato tem como objeto a prestação de serviços de
  <strong>${safe("serviceType")}</strong>, conforme descrição abaixo:</p>
  <p style="margin-top:8px; font-style:italic; color:#555;">
    ${safe("serviceDescription", "Descrição do serviço a ser detalhada.")}
  </p>
</div>

<div class="section">
  <p class="section-title">3. DO PREÇO E FORMA DE PAGAMENTO</p>
  <p>O CONTRATANTE pagará ao CONTRATADO o valor de
  <strong>${formatCurrency(fields.serviceValue || "")}</strong> (valor total),
  a ser pago via <strong>${safe("paymentMethod", "a combinar")}</strong>.</p>
</div>

<div class="section">
  <p class="section-title">4. DO PRAZO</p>
  <p>O serviço será executado no prazo estipulado, com entrega prevista para
  <strong>${formatDate(fields.deliveryDeadline || "")}</strong>.
  O prazo poderá ser prorrogado mediante acordo entre as partes.</p>
</div>

${
  hasConfidentiality || hasNonCompete || hasIntellectualProperty
    ? `<div class="section">
  <p class="section-title">5. CLÁUSULAS ADICIONAIS</p>
  ${
    hasConfidentiality
      ? `<div class="clause">
    <p><strong>5.1 Confidencialidade</strong></p>
    <p>As partes se comprometem a manter o mais absoluto sigilo sobre todas as informações, dados, documentos e especificações técnicas e comerciais que venham a ter conhecimento em decorrência deste contrato, não podendo divulgá-los a terceiros.</p>
  </div>`
      : ""
  }
  ${
    hasNonCompete
      ? `<div class="clause">
    <p><strong>5.2 Não-Concorrência</strong></p>
    <p>Durante a vigência deste contrato e pelo período de 6 (seis) meses após seu término, o CONTRATADO se compromete a não prestar serviços similares diretamente para clientes do CONTRATANTE que tenham sido apresentados durante a execução deste contrato.</p>
  </div>`
      : ""
  }
  ${
    hasIntellectualProperty
      ? `<div class="clause">
    <p><strong>5.3 Propriedade Intelectual</strong></p>
    <p>Todos os direitos de propriedade intelectual sobre os trabalhos desenvolvidos no âmbito deste contrato pertencerão ao CONTRATANTE, após o pagamento integral do valor acordado. O CONTRATADO cede e transfere todos os direitos patrimoniais de autor sobre as obras criadas.</p>
  </div>`
      : ""
  }
</div>`
    : ""
}

<div class="section">
  <p class="section-title">${hasConfidentiality || hasNonCompete || hasIntellectualProperty ? "6" : "5"}. DO FORO</p>
  <p>Fica eleito o foro da comarca da residência do CONTRATADO para dirimir quaisquer dúvidas oriundas deste contrato, com renúncia expressa de qualquer outro, por mais privilegiado que seja.</p>
</div>

<div class="signatures">
  <div class="sig-col">
    <div class="sig-line"></div>
    <p class="sig-name">${safe("clientName", "CONTRATANTE")}</p>
  </div>
  <div class="sig-col">
    <div class="sig-line"></div>
    <p class="sig-name">${safe("contractorName", "CONTRATADO")}</p>
  </div>
</div>
<p class="sig-date">${today}</p>

<div class="disclaimer">
  ⚠️ Este documento tem caráter informativo. Recomenda-se revisão por profissional jurídico. As informações disponibilizadas não substituem a consulta a um advogado.
</div>

</body>
</html>`;
}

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

  const metadata = (paymentIntent.metadata ?? {}) as Record<string, string>;

  if (!metadata.contractorName) {
    return Response.json(
      { error: "Dados do contrato não encontrados neste pagamento." },
      { status: 422 }
    );
  }

  const html = renderContractHtml(metadata);

  const asDownload =
    request.nextUrl.searchParams.get("download") === "1";
  const filename = "contrato-prestacao-servicos.html";

  const headers: Record<string, string> = {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
  };
  if (asDownload) {
    headers["Content-Disposition"] = `attachment; filename="${filename}"`;
  }

  return new Response(html, { status: 200, headers });
}
