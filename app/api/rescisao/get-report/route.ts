import { NextRequest } from "next/server";
import { getStripe } from "@/lib/stripe";
import {
  calcularRescisao,
  formatBRL,
  MOTIVO_LABEL,
  type DadosRescisao,
  type MotivoRescisao,
  type ResultadoRescisao,
  type TipoAvisoPrevio,
} from "@/lib/rescisao";

export const runtime = "nodejs";

const MOTIVOS: MotivoRescisao[] = [
  "sem_justa_causa",
  "com_justa_causa",
  "pedido_demissao",
  "fim_experiencia",
];
const AVISOS: TipoAvisoPrevio[] = ["trabalhado", "indenizado"];

/** Converte o valor mascarado pt-BR ("2.500,00") em número. */
function parseSalarioBR(raw: string): number {
  return parseFloat(raw.replace(/\./g, "").replace(",", ".")) || 0;
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Reconstrói os dados do cálculo a partir das metadata do PaymentIntent. */
function buildInputs(
  metadata: Record<string, string>
): { dados: DadosRescisao; resultado: ResultadoRescisao } | null {
  const salario = parseSalarioBR(metadata.salario ?? "");
  if (!salario || salario <= 0) return null;

  const dataAdmissao = metadata.dataAdmissao ?? "";
  const dataDesligamento = metadata.dataDesligamento ?? "";
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(dataAdmissao) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dataDesligamento)
  ) {
    return null;
  }

  const admissao = new Date(`${dataAdmissao}T00:00:00`);
  const desligamento = new Date(`${dataDesligamento}T00:00:00`);
  if (
    isNaN(admissao.getTime()) ||
    isNaN(desligamento.getTime()) ||
    desligamento <= admissao
  ) {
    return null;
  }

  const motivo: MotivoRescisao = MOTIVOS.includes(
    metadata.motivo as MotivoRescisao
  )
    ? (metadata.motivo as MotivoRescisao)
    : "sem_justa_causa";
  const avisoPrevio: TipoAvisoPrevio = AVISOS.includes(
    metadata.avisoPrevio as TipoAvisoPrevio
  )
    ? (metadata.avisoPrevio as TipoAvisoPrevio)
    : "indenizado";
  const feriasVencidasPeriodos =
    metadata.temFeriasVencidas === "true"
      ? Math.min(
          Math.max(parseInt(metadata.periodosVencidos ?? "1", 10) || 1, 1),
          3
        )
      : 0;

  const dados: DadosRescisao = {
    salario,
    dataAdmissao: admissao,
    dataDesligamento: desligamento,
    motivo,
    avisoPrevio,
    feriasVencidasPeriodos,
  };

  return { dados, resultado: calcularRescisao(dados) };
}

/** Mesmo relatório exibido na tela após o pagamento, em HTML imprimível. */
function renderReportHtml(
  metadata: Record<string, string>,
  inputs: { dados: DadosRescisao; resultado: ResultadoRescisao }
): string {
  const { dados, resultado } = inputs;
  const hoje = new Date().toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const avisoNota =
    resultado.avisoPrevioIndenizado > 0
      ? `${resultado.diasAvisoPrevio} dias (30 + 3 por ano completo, máx. 90) × (salário ÷ 30)`
      : dados.motivo === "sem_justa_causa"
        ? "aviso trabalhado — pago em folha durante o cumprimento"
        : "não se aplica neste caso";
  const multaNota =
    resultado.multaFgts > 0
      ? `40% sobre o FGTS estimado (${formatBRL(
          resultado.fgtsEstimado
        )}) — devido apenas na demissão sem justa causa`
      : "não se aplica neste caso";

  const row = (label: string, nota: string, valor: number, inativo = false) =>
    `<div class="row${inativo ? " inativo" : ""}">
      <span class="label">${label}<small>${nota}</small></span>
      <span class="valor">${formatBRL(valor)}</span>
    </div>`;

  const feriasVencidasRow =
    resultado.feriasVencidasPeriodos > 0
      ? row(
          "Férias vencidas + 1/3",
          `${resultado.feriasVencidasPeriodos} período(s) não gozado(s) × salário × 1,3333 — devido em qualquer modalidade`,
          resultado.feriasVencidasComTerco
        )
      : "";

  const avisoLegal =
    resultado.total >= 20000
      ? `<div class="aviso">
      ⚠️ Este valor de verbas rescisórias excede R$20.000. Recomendamos
      consultar um advogado ou contador antes de tomar decisões com base
      neste cálculo. Esta ferramenta é educacional e não substitui
      aconselhamento profissional.
      <br><a href="/termos">Leia os Termos de Serviço →</a>
    </div>`
      : "";

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Relatório de Verbas Rescisórias — ResolveKit</title>
<style>
  @page { size: A4; margin: 18mm; }
  body {
    font-family: Arial, Helvetica, sans-serif;
    font-size: 14px;
    line-height: 1.5;
    color: #1a1a1a;
    max-width: 720px;
    margin: 0 auto;
    padding: 32px;
    background: #fff;
  }
  @media print {
    body { padding: 0; max-width: none; }
  }
  .header { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 20px; }
  .brand { font-size: 11px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: #0f766e; }
  h1 { font-size: 22px; margin: 4px 0 0; color: #0f172a; }
  .meta { text-align: right; font-size: 11px; color: #94a3b8; line-height: 1.6; }
  .dados { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 24px; font-size: 13px; margin-bottom: 24px; }
  .dados dt { color: #94a3b8; }
  .dados dd { margin: 0 0 6px; font-weight: 700; color: #1e293b; }
  h2 { font-size: 15px; text-transform: uppercase; letter-spacing: 0.06em; color: #0f172a; margin: 0 0 12px; }
  .row { display: flex; justify-content: space-between; gap: 16px; padding: 7px 0; border-bottom: 1px dashed #e2e8f0; }
  .row .label { color: #334155; }
  .row .label small { display: block; color: #94a3b8; font-size: 11px; margin-top: 1px; }
  .row .valor { font-weight: 700; white-space: nowrap; }
  .row.inativo { opacity: 0.45; }
  .row.inativo .valor { text-decoration: line-through; }
  .fgts { display: flex; justify-content: space-between; gap: 16px; font-size: 13px; color: #64748b; padding: 10px 0 0; }
  .fgts small { display: block; color: #94a3b8; font-size: 11px; }
  .total { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; margin-top: 10px; padding-top: 14px; border-top: 2px solid #0f172a; }
  .total .label { font-weight: 800; color: #0f172a; }
  .total .valor { font-size: 26px; font-weight: 800; color: #0f766e; white-space: nowrap; }
  .notas { margin-top: 24px; padding-top: 14px; border-top: 1px solid #e2e8f0; font-size: 11.5px; color: #64748b; }
  .notas p { margin: 4px 0; }
  .aviso { margin-top: 14px; background: #fffbeb; border: 1px solid #fcd34d; border-radius: 6px; padding: 10px 12px; font-size: 12px; color: #92400e; }
  .aviso a { color: #78350f; font-weight: 700; }
  .footer { margin-top: 28px; text-align: center; font-size: 10.5px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 10px; }
</style>
</head>
<body>
  <div class="header">
    <div>
      <p class="brand">ResolveKit</p>
      <h1>Relatório de Verbas Rescisórias</h1>
    </div>
    <p class="meta">Gerado em ${hoje}<br>resolvekit.com.br</p>
  </div>

  <div class="dados">
    <div><dt>Motivo</dt><dd>${esc(MOTIVO_LABEL[dados.motivo])}</dd></div>
    <div><dt>Admissão</dt><dd>${dados.dataAdmissao.toLocaleDateString("pt-BR")}</dd></div>
    <div><dt>Desligamento</dt><dd>${dados.dataDesligamento.toLocaleDateString("pt-BR")}</dd></div>
    <div><dt>Salário bruto</dt><dd>R$ ${esc(metadata.salario ?? "")}</dd></div>
    <div><dt>Aviso prévio</dt><dd>${dados.avisoPrevio === "indenizado" ? "Indenizado" : "Trabalhado"}</dd></div>
    <div><dt>Férias vencidas</dt><dd>${dados.feriasVencidasPeriodos > 0 ? `${dados.feriasVencidasPeriodos} período(s)` : "Nenhum período"}</dd></div>
  </div>

  <h2>Memória de cálculo</h2>
  <div>
    ${row(
      "Saldo de salário",
      `${resultado.diasSaldo} dias trabalhados no mês do desligamento × (salário ÷ 30)`,
      resultado.saldoSalario
    )}
    ${row(
      "Aviso prévio (indenizado)",
      avisoNota,
      resultado.avisoPrevioIndenizado,
      resultado.avisoPrevioIndenizado === 0
    )}
    ${row(
      "13º proporcional",
      `${resultado.avosDecimo}/12 avos × (salário ÷ 12) — devido em todas as modalidades, exceto justa causa`,
      resultado.decimoTerceiro,
      dados.motivo === "com_justa_causa"
    )}
    ${row(
      "Férias proporcionais + 1/3",
      `${resultado.avosFerias}/12 avos × (salário ÷ 12) × 1,3333 — devido em todas as modalidades, exceto justa causa`,
      resultado.feriasProporcionaisComTerco,
      dados.motivo === "com_justa_causa"
    )}
    ${feriasVencidasRow}
    ${row(
      "Multa de 40% do FGTS",
      multaNota,
      resultado.multaFgts,
      resultado.multaFgts === 0
    )}
  </div>

  <div class="fgts">
    <span>FGTS depositado (saque, fora do total)<small>8% do salário × ${resultado.mesesContrato} ${resultado.mesesContrato === 1 ? "mês" : "meses"} de contrato</small></span>
    <span>${formatBRL(resultado.fgtsEstimado)}</span>
  </div>

  <div class="total">
    <span class="label">Total rescisório</span>
    <span class="valor">${formatBRL(resultado.total)}</span>
  </div>

  <div class="notas">
    <p>• Valores brutos, sem descontos de INSS e IRRF. Cálculo estimativo baseado na CLT; convenções coletivas e adicionais (insalubridade, periculosidade, horas extras) podem alterar os valores reais.</p>
    <p>• Este relatório é educacional e não substitui a consulta com um advogado ou contador.</p>
  </div>

  ${avisoLegal}

  <div class="footer">
    Relatório gerado automaticamente após pagamento confirmado · ResolveKit ·
    resolvekit.com.br<br>
    Para revisão do cálculo por um advogado trabalhista, consulte um
    profissional de sua confiança.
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

  const inputs = buildInputs(metadata);
  if (!inputs) {
    return Response.json(
      { error: "Dados do cálculo não encontrados neste pagamento." },
      { status: 422 }
    );
  }

  const html = renderReportHtml(metadata, inputs);

  const asDownload = request.nextUrl.searchParams.get("download") === "1";
  const headers: Record<string, string> = {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
  };
  if (asDownload) {
    headers["Content-Disposition"] =
      'attachment; filename="relatorio-rescisao.html"';
  }

  return new Response(html, { status: 200, headers });
}
