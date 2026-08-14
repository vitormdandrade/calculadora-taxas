// Types based on Brasil API CNPJ endpoint: https://brasilapi.com.br/api/cnpj/v1/{cnpj}

export interface CnaeEntry {
  codigo: number;
  descricao: string;
}

export interface QsaEntry {
  nome_socio: string;
  qualificacao_socio: string;
  tipo_socio: string;
  faixa_etaria: string;
  pais_origem?: string;
  nome_representante_legal?: string;
  qualificacao_representante_legal?: string;
}

export interface CnpjData {
  cnpj: string;
  razao_social: string;
  nome_fantasia: string;
  data_inicio_atividade: string;
  situacao_cadastral: string;
  data_situacao_cadastral: string;
  cnae_fiscal: number;
  cnae_fiscal_descricao: string;
  cnaes_secundarios: CnaeEntry[];
  natureza_juridica: string;
  logradouro: string;
  numero: string;
  complemento: string;
  cep: string;
  bairro: string;
  municipio: string;
  uf: string;
  email: string;
  telefone: string;
  capital_social: number;
  porte: string;
  qsa: QsaEntry[];
  data_opcao_pelo_simples?: string;
  data_exclusao_do_simples?: string;
  opcao_pelo_simples?: boolean;
  opcao_pelo_mei?: boolean;
}

// Fetch CNPJ data from Brasil API
export async function fetchCnpjData(cnpj: string): Promise<CnpjData> {
  const cleanCnpj = cnpj.replace(/\D/g, "");
  const url = `https://brasilapi.com.br/api/cnpj/v1/${cleanCnpj}`;

  const res = await fetch(url, {
    headers: {
      "User-Agent": "CNPJRadar/1.0",
    },
  });

  if (!res.ok) {
    if (res.status === 404) {
      throw new Error("CNPJ não encontrado na base da Receita Federal.");
    }
    if (res.status === 400) {
      throw new Error("CNPJ inválido. Verifique o formato.");
    }
    throw new Error(`Erro ao consultar Brasil API: ${res.status}`);
  }

  return res.json();
}

// Classify CNPJ status for display
export function getStatusLabel(situacao: string): { label: string; color: string } {
  switch (situacao) {
    case "Ativa":
      return { label: "Ativa", color: "text-green-600 bg-green-50" };
    case "Suspensa":
      return { label: "Suspensa", color: "text-yellow-600 bg-yellow-50" };
    case "Inapta":
      return { label: "Inapta", color: "text-red-600 bg-red-50" };
    case "Baixada":
      return { label: "Baixada", color: "text-gray-600 bg-gray-50" };
    case "Nula":
      return { label: "Nula", color: "text-red-600 bg-red-50" };
    default:
      return { label: situacao, color: "text-gray-600 bg-gray-50" };
  }
}

// Determine porte label
export function getPorteLabel(porte: string): string {
  switch (porte) {
    case "01":
      return "Não Informado";
    case "00":
      return "Não Informado";
    case "03":
      return "Empresa de Pequeno Porte (EPP)";
    case "05":
      return "Demais";
    case "ME":
      return "Microempresa (ME)";
    default:
      return porte;
  }
}
