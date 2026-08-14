export type Sistema = "SAC" | "Price";

export interface FinancingInput {
  valorImovel: number;
  entrada: number;
  prazo: number; // anos
  taxaAnual: number; // %
  sistema: Sistema;
  cet: number; // % ao ano
}

export interface Parcela {
  numero: number;
  saldoDevedor: number;
  amortizacao: number;
  juros: number;
  parcela: number;
}

export interface FinancingResult {
  valorFinanciado: number;
  parcelaInicial: number;
  parcelaMedia: number;
  parcelaFinal: number;
  totalPago: number;
  totalJuros: number;
  custeioTotal: number;
  tabelaSAC: Parcela[];
  tabelaPrice: Parcela[];
}

function taxaMensal(taxaAnual: number): number {
  return Math.pow(1 + taxaAnual / 100, 1 / 12) - 1;
}

export function calcularSAC(valorFinanciado: number, prazoMeses: number, taxaAnual: number): Parcela[] {
  const tm = taxaMensal(taxaAnual);
  const amortizacao = valorFinanciado / prazoMeses;
  const tabela: Parcela[] = [];
  let saldo = valorFinanciado;

  for (let i = 1; i <= prazoMeses; i++) {
    const juros = saldo * tm;
    const parcela = amortizacao + juros;
    saldo -= amortizacao;
    tabela.push({
      numero: i,
      saldoDevedor: Math.max(0, saldo),
      amortizacao,
      juros,
      parcela,
    });
  }

  return tabela;
}

export function calcularPrice(valorFinanciado: number, prazoMeses: number, taxaAnual: number): Parcela[] {
  const tm = taxaMensal(taxaAnual);
  const parcela = (valorFinanciado * tm * Math.pow(1 + tm, prazoMeses)) / (Math.pow(1 + tm, prazoMeses) - 1);
  const tabela: Parcela[] = [];
  let saldo = valorFinanciado;

  for (let i = 1; i <= prazoMeses; i++) {
    const juros = saldo * tm;
    const amortizacao = parcela - juros;
    saldo -= amortizacao;
    tabela.push({
      numero: i,
      saldoDevedor: Math.max(0, saldo),
      amortizacao,
      juros,
      parcela,
    });
  }

  return tabela;
}

export function calcularFinanciamento(input: FinancingInput): FinancingResult {
  const valorFinanciado = input.valorImovel - input.entrada;
  const prazoMeses = input.prazo * 12;

  const tabelaSAC = calcularSAC(valorFinanciado, prazoMeses, input.taxaAnual);
  const tabelaPrice = calcularPrice(valorFinanciado, prazoMeses, input.taxaAnual);

  const tabela = input.sistema === "SAC" ? tabelaSAC : tabelaPrice;

  const totalPago = tabela.reduce((acc, p) => acc + p.parcela, 0);
  const totalJuros = tabela.reduce((acc, p) => acc + p.juros, 0);

  const cetMensal = Math.pow(1 + input.cet / 100, 1 / 12) - 1;
  const custeioMensal = valorFinanciado * cetMensal;
  const custeioTotal = custeioMensal * prazoMeses;

  const parcelaInicial = tabela[0].parcela;
  const parcelaFinal = tabela[tabela.length - 1].parcela;
  const parcelaMedia = totalPago / prazoMeses;

  return {
    valorFinanciado,
    parcelaInicial,
    parcelaMedia,
    parcelaFinal,
    totalPago,
    totalJuros,
    custeioTotal,
    tabelaSAC,
    tabelaPrice,
  };
}

export function formatBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}
