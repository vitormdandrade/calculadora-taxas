// Motor de renderização de cartas de cobrança — portado para o ResolveKit.
// Gera HTML independente e imprimível a partir dos campos do formulário.

import type { TemplateId } from "./cobranca-templates";

// ─── Tipos de campos por template ────────────────────────────────────────────

export interface CartaCobrancaFields {
  seuNome: string;
  seuEmail: string;
  seuCPF?: string;
  nomeCliente: string;
  enderecoCliente: string;
  valor: string;
  descricao: string;
  dataConclusao: string;
  seuEndereco?: string;
}

export interface NotificacaoExtrajudicialFields {
  seuNome: string;
  seuEmail: string;
  seuCPF?: string;
  seuEndereco?: string;
  nomeDestinatario: string;
  enderecoDestinatario: string;
  tipoNotificacao: string;
  descricaoFatos: string;
  exigencia: string;
}

export interface CobrancaAluguelFields {
  seuNome: string;
  seuEmail: string;
  seuCPF?: string;
  seuEndereco?: string;
  nomeInquilino: string;
  enderecoImovel: string;
  valorAluguel: string;
  valorDevido: string;
  mesesAtraso: string;
  multa?: string;
  prazo: string;
}

export type AnyTemplateFields =
  | CartaCobrancaFields
  | NotificacaoExtrajudicialFields
  | CobrancaAluguelFields;

export function getFieldKeys(templateId: TemplateId): string[] {
  const COBRANCA_KEYS: (keyof CartaCobrancaFields)[] = [
    "seuNome", "seuEmail", "seuCPF", "nomeCliente", "enderecoCliente",
    "valor", "descricao", "dataConclusao", "seuEndereco",
  ];
  const NOTIFICACAO_KEYS: (keyof NotificacaoExtrajudicialFields)[] = [
    "seuNome", "seuEmail", "seuCPF", "seuEndereco", "nomeDestinatario",
    "enderecoDestinatario", "tipoNotificacao", "descricaoFatos", "exigencia",
  ];
  const ALUGUEL_KEYS: (keyof CobrancaAluguelFields)[] = [
    "seuNome", "seuEmail", "seuCPF", "seuEndereco", "nomeInquilino",
    "enderecoImovel", "valorAluguel", "valorDevido", "mesesAtraso", "multa", "prazo",
  ];
  switch (templateId) {
    case "carta-cobranca": return COBRANCA_KEYS as string[];
    case "notificacao-extrajudicial": return NOTIFICACAO_KEYS as string[];
    case "cobranca-aluguel": return ALUGUEL_KEYS as string[];
    default: return COBRANCA_KEYS as string[];
  }
}

// ─── Helpers HTML compartilhados ────────────────────────────────────────────

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function multiline(value: string): string {
  return escapeHtml(value).replace(/\r?\n/g, "<br />");
}

function formatarValor(raw: string): string {
  const cleaned = raw.replace(/[^0-9,.]/g, "").replace(",", ".");
  const n = Number.parseFloat(cleaned);
  if (Number.isFinite(n)) {
    return n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  return escapeHtml(raw);
}

function hojeExtenso(): string {
  return new Date().toLocaleDateString("pt-BR", {
    year: "numeric", month: "long", day: "numeric", timeZone: "America/Sao_Paulo",
  });
}

function numeroReferencia(): string {
  const now = new Date();
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, "");
  const tail = now.getTime().toString(36).slice(-4).toUpperCase();
  return `CC-${datePart}-${tail}`;
}

// ─── Shell da carta ─────────────────────────────────────────────────────────

function renderizarShell(titulo: string, corpoHtml: string): string {
  const referencia = numeroReferencia();
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(titulo)}</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: #f1f5f9;
    color: #1f2937;
    font-family: Georgia, "Times New Roman", serif;
    font-size: 16px;
    line-height: 1.7;
  }
  .sheet {
    max-width: 720px;
    margin: 32px auto;
    background: #ffffff;
    padding: 56px 72px 40px;
    box-shadow: 0 1px 3px rgba(15, 23, 42, 0.12);
  }
  .letterhead {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 24px;
    padding-bottom: 20px;
    margin-bottom: 36px;
    border-bottom: 2px solid #1e3a8a;
  }
  .brand {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 24px;
    font-weight: 700;
    letter-spacing: 0.5px;
    color: #1e3a8a;
    margin: 0;
  }
  .brand-tagline {
    font-size: 12px;
    letter-spacing: 0.4px;
    color: #64748b;
    margin: 2px 0 0;
  }
  .ref {
    text-align: right;
    font-family: "Courier New", monospace;
    font-size: 12px;
    color: #475569;
    white-space: nowrap;
  }
  .ref strong { color: #1e293b; }
  .block { margin: 0 0 28px; }
  .re { font-weight: 700; margin: 0 0 28px; }
  p { margin: 0 0 18px; }
  .demand { font-weight: 700; }
  .signature { margin-top: 40px; }
  .letter-footer {
    margin-top: 48px;
    padding-top: 16px;
    border-top: 1px solid #e2e8f0;
    text-align: center;
    font-family: Arial, Helvetica, sans-serif;
    font-size: 11px;
    letter-spacing: 0.3px;
    color: #94a3b8;
  }
  @media print {
    body { background: #ffffff; }
    .sheet { margin: 0; box-shadow: none; max-width: none; padding: 48px; }
  }
</style>
</head>
<body>
  <div class="sheet">
    <div class="letterhead">
      <div>
        <p class="brand">ResolveKit</p>
        <p class="brand-tagline">Documentos Formais — resolvekit.com.br</p>
      </div>
      <div class="ref">
        Ref: <strong>${referencia}</strong><br />${hojeExtenso()}
      </div>
    </div>
${corpoHtml}
    <div class="letter-footer">
      Gerado por ResolveKit &middot; resolvekit.com.br
    </div>
  </div>
</body>
</html>`;
}

function blocoRemetente(nome: string, cpf?: string, endereco?: string): string {
  const parts = [escapeHtml(nome)];
  if (cpf) parts.push(`CPF/CNPJ: ${escapeHtml(cpf)}`);
  if (endereco) parts.push(multiline(endereco));
  return parts.join("<br />");
}

// ─── Renderizador: Carta de Cobrança ────────────────────────────────────────

export function renderizarCartaCobrancaHtml(fields: CartaCobrancaFields): string {
  const valor = formatarValor(fields.valor);
  const remetente = blocoRemetente(fields.seuNome, fields.seuCPF, fields.seuEndereco);
  const corpo = `
    <p class="block">${remetente}</p>
    <p class="block">${escapeHtml(fields.nomeCliente)}<br />${multiline(fields.enderecoCliente)}</p>
    <p class="re">Ref: Cobrança de Pagamento — Valor em Aberto de R$ ${valor}</p>
    <p>Prezado(a) ${escapeHtml(fields.nomeCliente)},</p>
    <p>A presente carta constitui <strong>notificação formal de cobrança</strong> referente ao valor de <strong>R$ ${valor}</strong>, referente a ${escapeHtml(fields.descricao)}, serviço concluído em ${escapeHtml(fields.dataConclusao)}.</p>
    <p>Apesar das comunicações anteriores, o referido valor permanece em aberto até a presente data.</p>
    <p class="demand">FICA NOTIFICADO o devedor a efetuar o pagamento integral do valor de R$ ${valor} no prazo de <strong>15 (quinze) dias</strong> a contar do recebimento desta notificação, sob pena de adoção das medidas judiciais cabíveis, incluindo, mas não se limitando a, ação de cobrança e protesto do título.</p>
    <p>O pagamento poderá ser realizado mediante transferência bancária ou PIX, conforme dados a serem fornecidos por e-mail: ${escapeHtml(fields.seuEmail)}.</p>
    <p>Ressalto que esta cobrança é feita sem prejuízo de eventuais juros, correção monetária e demais encargos previstos em lei.</p>
    <p class="signature">Atenciosamente,</p>
    <p>${escapeHtml(fields.seuNome)}</p>`;
  return renderizarShell(`Carta de Cobrança — ${escapeHtml(fields.seuNome)}`, corpo);
}

// ─── Renderizador: Notificação Extrajudicial ────────────────────────────────

export function renderizarNotificacaoExtrajudicialHtml(fields: NotificacaoExtrajudicialFields): string {
  const remetente = blocoRemetente(fields.seuNome, fields.seuCPF, fields.seuEndereco);
  const corpo = `
    <p class="block">${remetente}</p>
    <p class="block">VIA CORREIOS COM AR<br />${escapeHtml(fields.nomeDestinatario)}<br />${multiline(fields.enderecoDestinatario)}</p>
    <p class="re">Ref: Notificação Extrajudicial — ${escapeHtml(fields.tipoNotificacao)}</p>
    <p>Prezado(a) ${escapeHtml(fields.nomeDestinatario)},</p>
    <p>A presente <strong>NOTIFICAÇÃO EXTRAJUDICIAL</strong> tem por objetivo comunicar formalmente Vossa Senhoria acerca dos fatos abaixo descritos e constituí-lo em mora para os fins de direito.</p>
    <p><strong>Natureza da Notificação:</strong> ${escapeHtml(fields.tipoNotificacao)}</p>
    <p><strong>Descrição dos Fatos:</strong><br />${multiline(fields.descricaoFatos)}</p>
    <p class="demand">DIANTE DO EXPOSTO, fica Vossa Senhoria NOTIFICADO(A) para: ${multiline(fields.exigencia)}</p>
    <p>Na hipótese de descumprimento da presente notificação no prazo assinalado, serão adotadas as medidas judiciais cabíveis, sem prejuízo da responsabilização por perdas e danos, custas processuais e honorários advocatícios.</p>
    <p>Esta notificação é feita sem prejuízo de quaisquer outros direitos e ações, que ficam expressamente reservados.</p>
    <p class="signature">Atenciosamente,</p>
    <p>${escapeHtml(fields.seuNome)}</p>`;
  return renderizarShell(`Notificação Extrajudicial — ${escapeHtml(fields.seuNome)}`, corpo);
}

// ─── Renderizador: Cobrança de Aluguel ──────────────────────────────────────

export function renderizarCobrancaAluguelHtml(fields: CobrancaAluguelFields): string {
  const remetente = blocoRemetente(fields.seuNome, fields.seuCPF, fields.seuEndereco);
  const valorAluguel = formatarValor(fields.valorAluguel);
  const valorDevido = formatarValor(fields.valorDevido);
  const multa = fields.multa ? formatarValor(fields.multa) : null;
  const totalDevido = multa
    ? `R$ ${valorDevido} (acrescido de multa de R$ ${multa})`
    : `R$ ${valorDevido}`;
  const corpo = `
    <p class="block">${remetente}</p>
    <p class="block">VIA CORREIOS COM AR<br />${escapeHtml(fields.nomeInquilino)}<br />${multiline(fields.enderecoImovel)}</p>
    <p class="re">Ref: Notificação de Cobrança de Aluguel em Atraso — ${escapeHtml(fields.enderecoImovel)}</p>
    <p>Prezado(a) ${escapeHtml(fields.nomeInquilino)},</p>
    <p>A presente <strong>NOTIFICAÇÃO EXTRAJUDICIAL</strong> tem por finalidade comunicar que o aluguel referente ao imóvel localizado em ${escapeHtml(fields.enderecoImovel)} encontra-se em atraso.</p>
    <p><strong>Valor Mensal do Aluguel:</strong> R$ ${valorAluguel}</p>
    <p><strong>Valor Total em Aberto:</strong> ${totalDevido}</p>
    <p><strong>Detalhes:</strong> ${multiline(fields.mesesAtraso)}</p>
    <p class="demand">FICA NOTIFICADO o(a) inquilino(a) a efetuar o pagamento integral do valor devido no prazo de ${escapeHtml(fields.prazo)}, sob pena de rescisão do contrato de locação e adoção das medidas judiciais cabíveis, incluindo ação de despejo por falta de pagamento, nos termos da Lei do Inquilinato (Lei nº 8.245/1991).</p>
    <p>Ressalto que o não pagamento no prazo estipulado acarretará a rescisão contratual e a cobrança judicial dos valores devidos, acrescidos de juros, correção monetária, multa contratual, custas processuais e honorários advocatícios.</p>
    <p>Caso o pagamento já tenha sido efetuado ou esta notificação tenha sido enviada por engano, favor entrar em contato imediatamente pelo e-mail: ${escapeHtml(fields.seuEmail)}.</p>
    <p class="signature">Atenciosamente,</p>
    <p>${escapeHtml(fields.seuNome)}<br /><em>Locador / Administrador</em></p>`;
  return renderizarShell(`Cobrança de Aluguel — ${escapeHtml(fields.seuNome)}`, corpo);
}

// ─── Despachante ───────────────────────────────────────────────────────────

export function renderTemplateHtml(templateId: TemplateId, fields: Record<string, string>): string {
  switch (templateId) {
    case "carta-cobranca":
      return renderizarCartaCobrancaHtml(fields as unknown as CartaCobrancaFields);
    case "notificacao-extrajudicial":
      return renderizarNotificacaoExtrajudicialHtml(fields as unknown as NotificacaoExtrajudicialFields);
    case "cobranca-aluguel":
      return renderizarCobrancaAluguelHtml(fields as unknown as CobrancaAluguelFields);
    default:
      return renderizarCartaCobrancaHtml(fields as unknown as CartaCobrancaFields);
  }
}
