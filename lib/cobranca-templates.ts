// Templates multi-opção para Carta de Cobrança — integrados ao ResolveKit.
// Cada template tem seus próprios campos, renderizador e metadados do produto.

export type TemplateId = "carta-cobranca" | "notificacao-extrajudicial" | "cobranca-aluguel";

export interface TemplateField {
  name: string;
  label: string;
  type?: string;
  placeholder?: string;
}

export interface TemplateConfig {
  id: TemplateId;
  name: string;
  description: string;
  icon: string;
  priceCents: number;
  productName: string;
  productDescription: string;
  fields: TemplateField[];
  heading: string;
  subheading: string;
  successTitle: string;
  successMessage: string;
}

export const TEMPLATES: Record<TemplateId, TemplateConfig> = {
  "carta-cobranca": {
    id: "carta-cobranca",
    name: "Carta de Cobrança",
    description: "Notificação formal de pagamento para serviços não pagos",
    icon: "📄",
    priceCents: 4990,
    productName: "Carta de Cobrança",
    productDescription: "Uma carta de cobrança com linguagem jurídica, pronta para enviar.",
    heading: "Envie uma Carta de Cobrança Quando o Cliente Não Paga",
    subheading: "Uma carta de cobrança formal em 60 segundos. Sem precisar de advogado.",
    successTitle: "Sua carta de cobrança está pronta!",
    successMessage:
      "Revise abaixo, depois baixe ou imprima como PDF para enviar ao seu cliente.",
    fields: [
      { name: "seuNome", label: "Seu Nome Completo", placeholder: "Maria Empreendedora" },
      { name: "seuEmail", label: "Seu E-mail", type: "email", placeholder: "maria@exemplo.com.br" },
      { name: "seuCPF", label: "Seu CPF/CNPJ", placeholder: "123.456.789-00" },
      { name: "nomeCliente", label: "Nome do Cliente / Empresa", placeholder: "Empresa XYZ Ltda" },
      { name: "enderecoCliente", label: "Endereço do Cliente", placeholder: "Rua Exemplo, 123, São Paulo - SP, 01234-567" },
      { name: "valor", label: "Valor Devido (R$)", placeholder: "2.500,00" },
      { name: "descricao", label: "Breve Descrição do Serviço Prestado", placeholder: "Desenvolvimento de site institucional" },
      { name: "dataConclusao", label: "Data de Conclusão do Serviço", placeholder: "15 de março de 2026" },
    ],
  },

  "notificacao-extrajudicial": {
    id: "notificacao-extrajudicial",
    name: "Notificação Extrajudicial",
    description: "Notificação formal para cessar conduta indevida ou exigir obrigação",
    icon: "⚖️",
    priceCents: 4990,
    productName: "Notificação Extrajudicial",
    productDescription: "Uma notificação extrajudicial formal, pronta para enviar.",
    heading: "Envie uma Notificação Extrajudicial",
    subheading: "Formalize exigências ou notifique condutas indevidas. Rápido e com validade jurídica.",
    successTitle: "Sua notificação extrajudicial está pronta!",
    successMessage:
      "Revise abaixo, depois baixe ou imprima como PDF para enviar.",
    fields: [
      { name: "seuNome", label: "Seu Nome Completo", placeholder: "João Silva" },
      { name: "seuEmail", label: "Seu E-mail", type: "email", placeholder: "joao@exemplo.com.br" },
      { name: "seuCPF", label: "Seu CPF/CNPJ", placeholder: "123.456.789-00" },
      { name: "seuEndereco", label: "Seu Endereço", placeholder: "Rua Principal, 100, Rio de Janeiro - RJ, 20000-000" },
      { name: "nomeDestinatario", label: "Nome do Destinatário", placeholder: "Empresa ABC Ltda" },
      { name: "enderecoDestinatario", label: "Endereço do Destinatário", placeholder: "Av. Comercial, 500, São Paulo - SP, 01000-000" },
      { name: "tipoNotificacao", label: "Tipo de Notificação", placeholder: "Cobrança de dívida, obrigação de fazer, cessar uso indevido de marca, etc." },
      { name: "descricaoFatos", label: "Descrição Detalhada dos Fatos", placeholder: "Descreva os fatos, datas e circunstâncias que motivam esta notificação…" },
      { name: "exigencia", label: "Exigência / Prazo", placeholder: "Solicito o pagamento do valor devido no prazo de 15 dias a contar do recebimento desta notificação…" },
    ],
  },

  "cobranca-aluguel": {
    id: "cobranca-aluguel",
    name: "Cobrança de Aluguel",
    description: "Notificação formal de aluguel em atraso para inquilinos",
    icon: "🏠",
    priceCents: 4990,
    productName: "Cobrança de Aluguel",
    productDescription: "Uma notificação formal de aluguel em atraso, pronta para enviar.",
    heading: "Envie uma Cobrança de Aluguel em Atraso",
    subheading: "Notifique inquilinos sobre aluguel vencido. Profissional e juridicamente válido.",
    successTitle: "Sua notificação de cobrança de aluguel está pronta!",
    successMessage:
      "Revise abaixo, depois baixe ou imprima como PDF para enviar ou afixar.",
    fields: [
      { name: "seuNome", label: "Seu Nome (Locador / Administrador)", placeholder: "Carlos Locador" },
      { name: "seuEmail", label: "Seu E-mail", type: "email", placeholder: "carlos@exemplo.com.br" },
      { name: "seuCPF", label: "Seu CPF/CNPJ", placeholder: "123.456.789-00" },
      { name: "seuEndereco", label: "Seu Endereço para Correspondência", placeholder: "Rua do Proprietário, 50, Belo Horizonte - MG, 30000-000" },
      { name: "nomeInquilino", label: "Nome do Inquilino", placeholder: "Ana Inquilina" },
      { name: "enderecoImovel", label: "Endereço do Imóvel Alugado", placeholder: "Rua Alugada, 200, Apto 302, Curitiba - PR, 80000-000" },
      { name: "valorAluguel", label: "Valor Mensal do Aluguel (R$)", placeholder: "1.500,00" },
      { name: "valorDevido", label: "Valor Total em Atraso (R$)", placeholder: "1.500,00" },
      { name: "mesesAtraso", label: "Meses em Atraso / Detalhes", placeholder: "Aluguel referente a junho de 2026, vencido no dia 10 e não pago" },
      { name: "multa", label: "Multa por Atraso (se houver, R$)", placeholder: "150,00" },
      { name: "prazo", label: "Prazo para Pagamento", placeholder: "15 dias a contar do recebimento desta notificação" },
    ],
  },
};

export const TEMPLATE_LIST: TemplateConfig[] = Object.values(TEMPLATES);

export function getTemplate(id: string): TemplateConfig | undefined {
  return TEMPLATES[id as TemplateId];
}

export const COBRANCA_PRICE_CENTS = 4990;
export const COBRANCA_PRICE_LABEL = "R$49,90";
