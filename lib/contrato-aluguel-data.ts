export interface ContratoAluguelData {
  locadorNome: string;
  locadorCpf: string;
  locadorEndereco: string;
  locatarioNome: string;
  locatarioCpf: string;
  locatarioEstadoCivil: string;
  imovelEndereco: string;
  imovelTipo: "casa" | "apartamento" | "comercial";
  valorAluguel: string;
  vencimentoDia: string;
  prazoMeses: string;
  indiceReajuste: "IGPM" | "IPCA";
  multaAtraso: string;
  garantia: "fiador" | "caucao" | "seguroFianca";
}

export const TIPO_IMOVEL_LABELS: Record<string, string> = {
  casa: "Casa",
  apartamento: "Apartamento",
  comercial: "Comercial",
};

export const GARANTIA_LABELS: Record<string, string> = {
  fiador: "Fiador",
  caucao: "Caução (3 meses de aluguel)",
  seguroFianca: "Seguro Fiança",
};

export const FORM_FIELDS = [
  { name: "locadorNome", label: "Nome do Locador (Proprietário)", placeholder: "Ex: João da Silva", section: "Locador" },
  { name: "locadorCpf", label: "CPF do Locador", placeholder: "000.000.000-00", section: "Locador" },
  { name: "locadorEndereco", label: "Endereço do Locador", placeholder: "Rua, número, bairro, cidade - UF", section: "Locador" },
  { name: "locatarioNome", label: "Nome do Locatário (Inquilino)", placeholder: "Ex: Maria Souza", section: "Locatário" },
  { name: "locatarioCpf", label: "CPF do Locatário", placeholder: "000.000.000-00", section: "Locatário" },
  { name: "locatarioEstadoCivil", label: "Estado Civil do Locatário", placeholder: "Solteiro(a), Casado(a)...", section: "Locatário" },
  { name: "imovelEndereco", label: "Endereço do Imóvel", placeholder: "Rua, número, complemento, bairro, cidade, estado e CEP", section: "Imóvel", textarea: true },
  { name: "imovelTipo", label: "Tipo de Imóvel", section: "Imóvel", type: "select", options: ["casa", "apartamento", "comercial"] as const },
  { name: "valorAluguel", label: "Valor do Aluguel (R$)", placeholder: "Ex: 1.500,00", section: "Termos" },
  { name: "vencimentoDia", label: "Dia de Vencimento", section: "Termos", type: "select", options: Array.from({ length: 28 }, (_, i) => String(i + 1)) },
  { name: "prazoMeses", label: "Prazo da Locação (meses)", section: "Termos", type: "select", options: ["12", "24", "30", "36", "48", "60"] },
  { name: "indiceReajuste", label: "Índice de Reajuste Anual", section: "Termos", type: "select", options: ["IGPM", "IPCA"] as const },
  { name: "multaAtraso", label: "Multa por Atraso (%)", section: "Cláusulas", type: "select", options: ["5", "10", "15", "20"] },
  { name: "garantia", label: "Tipo de Garantia", section: "Cláusulas", type: "select", options: ["fiador", "caucao", "seguroFianca"] as const },
] as const;
