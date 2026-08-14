import { NextRequest } from "next/server";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

const TIPO_IMOVEL_LABELS: Record<string, string> = {
  casa: "Casa",
  apartamento: "Apartamento",
  comercial: "Comercial",
};

function formatCPF(cpf: string): string {
  const digits = cpf.replace(/\D/g, "");
  if (digits.length === 11) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
  }
  return cpf;
}

function numeroPorExtenso(valor: string): string {
  const meses = parseInt(valor, 10);
  if (isNaN(meses)) return valor;
  const unidades = [
    "",
    "um",
    "dois",
    "três",
    "quatro",
    "cinco",
    "seis",
    "sete",
    "oito",
    "nove",
  ];
  const dezenas = ["", "dez", "vinte", "trinta", "quarenta", "cinquenta", "sessenta"];
  const especiais: Record<number, string> = {
    11: "onze",
    12: "doze",
    13: "treze",
    14: "quatorze",
    15: "quinze",
    16: "dezesseis",
    17: "dezessete",
    18: "dezoito",
    19: "dezenove",
  };
  if (meses <= 9) return unidades[meses];
  if (meses <= 19) return especiais[meses] || `${unidades[meses - 10]}`;
  const d = Math.floor(meses / 10);
  const u = meses % 10;
  if (u === 0) return dezenas[d];
  return `${dezenas[d]} e ${unidades[u]}`;
}

function garantiaTexto(garantia: string, valorAluguel: string): string {
  const valor = valorAluguel ? `R$ ${valorAluguel}` : "R$ 0,00";
  const map: Record<string, string> = {
    fiador:
      "A presente locação será garantida por FIADOR, que se obriga solidariamente ao LOCATÁRIO pelo pagamento dos aluguéis e demais encargos previstos neste contrato, renunciando expressamente ao benefício de ordem previsto no art. 827 do Código Civil.",
    caucao: `O LOCATÁRIO depositará a título de CAUÇÃO o valor equivalente a 3 (três) meses de aluguel (${valor} x 3), a ser mantido em conta poupança conjunta a ser aberta pelas partes, nos termos do art. 38 da Lei do Inquilinato (Lei nº 8.245/91).`,
    seguroFianca:
      "A presente locação será garantida por SEGURO FIANÇA, contratado pelo LOCATÁRIO junto a seguradora idônea devidamente autorizada pela SUSEP, devendo o comprovante ser apresentado ao LOCADOR antes da assinatura deste contrato.",
  };
  return map[garantia] || map.fiador;
}

function renderContractHtml(fields: Record<string, string>): string {
  const today = new Date().toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const esc = (s: string) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const safe = (key: string, fallback = "—") =>
    fields[key] ? esc(fields[key]) : fallback;

  const tipoImovel =
    TIPO_IMOVEL_LABELS[fields.imovelTipo] || esc(fields.imovelTipo) || "imóvel";
  const prazoExtenso = numeroPorExtenso(fields.prazoMeses || "");
  const indiceLabel =
    fields.indiceReajuste === "IPCA"
      ? "IPCA (Índice Nacional de Preços ao Consumidor Amplo)"
      : "IGP-M (Índice Geral de Preços do Mercado)";
  const garantia = garantiaTexto(fields.garantia || "", fields.valorAluguel || "");
  const valorAluguel = fields.valorAluguel
    ? esc(fields.valorAluguel)
    : "______";

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Contrato de Locação de Imóvel Residencial</title>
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
<h1>Contrato de Locação de Imóvel Residencial</h1>
<p class="subtitle">Gerado em ${today} via resolvekit.com.br</p>

<p class="row">Pelo presente instrumento particular de Contrato de Locação de Imóvel, as partes abaixo qualificadas têm entre si justo e acordado o seguinte:</p>

<div class="section">
  <p class="section-title">CLÁUSULA PRIMEIRA — DAS PARTES</p>
  <p class="label">1.1 LOCADOR(A) (Proprietário(a)):</p>
  <p class="row">Nome: ${safe("locadorNome")}</p>
  <p class="row">CPF: ${fields.locadorCpf ? formatCPF(fields.locadorCpf) : "—"}</p>
  <p class="row">Endereço: ${safe("locadorEndereco")}</p>
  <p class="label" style="margin-top:8px;">1.2 LOCATÁRIO(A) (Inquilino(a)):</p>
  <p class="row">Nome: ${safe("locatarioNome")}</p>
  <p class="row">CPF: ${fields.locatarioCpf ? formatCPF(fields.locatarioCpf) : "—"}</p>
  <p class="row">Estado Civil: ${safe("locatarioEstadoCivil")}</p>
</div>

<div class="section">
  <p class="section-title">CLÁUSULA SEGUNDA — DO IMÓVEL</p>
  <p>O imóvel objeto da presente locação é um(a) ${tipoImovel}, situado(a) no seguinte endereço:</p>
  <p class="row" style="margin-top:8px; padding-left:32px;">${safe("imovelEndereco")}</p>
</div>

<div class="section">
  <p class="section-title">CLÁUSULA TERCEIRA — DO PRAZO DE LOCAÇÃO</p>
  <p>O presente contrato terá prazo de ${safe("prazoMeses")} (${prazoExtenso}) meses, iniciando-se na data de sua assinatura, podendo ser renovado mediante acordo entre as partes.</p>
</div>

<div class="section">
  <p class="section-title">CLÁUSULA QUARTA — DO VALOR DO ALUGUEL E REAJUSTE</p>
  <p>O valor mensal do aluguel é de <strong>R$ ${valorAluguel}</strong>, a ser pago até o dia ${safe("vencimentoDia")} de cada mês mediante depósito bancário ou PIX em conta indicada pelo LOCADOR.</p>
  <p class="row" style="margin-top:8px;">O valor do aluguel será reajustado anualmente com base na variação do ${indiceLabel}, apurado nos 12 (doze) meses anteriores ao mês do reajuste.</p>
</div>

<div class="section">
  <p class="section-title">CLÁUSULA QUINTA — DA MULTA E ENCARGOS MORATÓRIOS</p>
  <p>Em caso de atraso no pagamento do aluguel, incidirá multa de ${safe("multaAtraso")}% sobre o valor devido, além de juros de mora de 1% (um por cento) ao mês, calculados pro rata die.</p>
</div>

<div class="section">
  <p class="section-title">CLÁUSULA SEXTA — DA GARANTIA LOCATÍCIA</p>
  <p class="clause">${garantia}</p>
</div>

<div class="section">
  <p class="section-title">CLÁUSULA SÉTIMA — DAS OBRIGAÇÕES DAS PARTES</p>
  <p class="label">7.1 Obrigações do LOCADOR:</p>
  <p class="row">a) Entregar o imóvel em perfeitas condições de uso e habitabilidade;</p>
  <p class="row">b) Fornecer os recibos de pagamento dos aluguéis quando solicitado;</p>
  <p class="row">c) Realizar os reparos estruturais necessários ao imóvel.</p>
  <p class="label" style="margin-top:8px;">7.2 Obrigações do LOCATÁRIO:</p>
  <p class="row">a) Pagar pontualmente o aluguel e encargos na data estipulada;</p>
  <p class="row">b) Zelar pela conservação do imóvel, realizando pequenos reparos;</p>
  <p class="row">c) Não modificar a estrutura do imóvel sem autorização expressa do LOCADOR;</p>
  <p class="row">d) Devolver o imóvel nas mesmas condições em que o recebeu, ressalvado o desgaste natural.</p>
</div>

<div class="section">
  <p class="section-title">CLÁUSULA OITAVA — DA RESCISÃO CONTRATUAL</p>
  <p>O presente contrato poderá ser rescindido por qualquer das partes, mediante notificação por escrito com antecedência mínima de 30 (trinta) dias, nos termos do art. 6º da Lei do Inquilinato (Lei nº 8.245/91). Em caso de descumprimento de quaisquer cláusulas contratuais, a parte inocente poderá rescindir o contrato independentemente de notificação prévia, sem prejuízo da cobrança de perdas e danos.</p>
</div>

<div class="section">
  <p class="section-title">CLÁUSULA NONA — DO FORO</p>
  <p>Fica eleito o foro da comarca da situação do imóvel para dirimir quaisquer dúvidas oriundas do presente contrato, com exclusão de qualquer outro, por mais privilegiado que seja.</p>
</div>

<div class="signatures">
  <div class="sig-col">
    <div class="sig-line"></div>
    <p class="sig-name">${safe("locadorNome", "LOCADOR(A)")}</p>
  </div>
  <div class="sig-col">
    <div class="sig-line"></div>
    <p class="sig-name">${safe("locatarioNome", "LOCATÁRIO(A)")}</p>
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

  if (!metadata.locadorNome) {
    return Response.json(
      { error: "Dados do contrato não encontrados neste pagamento." },
      { status: 422 }
    );
  }

  const html = renderContractHtml(metadata);

  const asDownload = request.nextUrl.searchParams.get("download") === "1";
  const filename = "contrato-de-locacao.html";

  const headers: Record<string, string> = {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
  };
  if (asDownload) {
    headers["Content-Disposition"] = `attachment; filename="${filename}"`;
  }

  return new Response(html, { status: 200, headers });
}
