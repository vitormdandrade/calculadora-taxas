"use client";

import type { ContratoAluguelData } from "@/lib/contrato-aluguel-data";
import { TIPO_IMOVEL_LABELS, GARANTIA_LABELS } from "@/lib/contrato-aluguel-data";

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
    "", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove",
  ];
  const dezenas = [
    "", "dez", "vinte", "trinta", "quarenta", "cinquenta", "sessenta",
  ];
  const especiais: Record<number, string> = {
    11: "onze", 12: "doze", 13: "treze", 14: "quatorze", 15: "quinze",
    16: "dezesseis", 17: "dezessete", 18: "dezoito", 19: "dezenove",
  };
  if (meses <= 9) return unidades[meses];
  if (meses <= 19) return especiais[meses] || `${unidades[meses - 10]}`;
  const d = Math.floor(meses / 10);
  const u = meses % 10;
  if (u === 0) return dezenas[d];
  return `${dezenas[d]} e ${unidades[u]}`;
}

function GarantiaTexto({ garantia, valorAluguel }: { garantia: string; valorAluguel: string }) {
  const valor = valorAluguel ? `R$ ${valorAluguel}` : "R$ 0,00";
  const map: Record<string, string> = {
    fiador:
      "A presente locação será garantida por FIADOR, que se obriga solidariamente ao LOCATÁRIO pelo pagamento dos aluguéis e demais encargos previstos neste contrato, renunciando expressamente ao benefício de ordem previsto no art. 827 do Código Civil.",
    caucao:
      `O LOCATÁRIO depositará a título de CAUÇÃO o valor equivalente a 3 (três) meses de aluguel (${valor} x 3), a ser mantido em conta poupança conjunta a ser aberta pelas partes, nos termos do art. 38 da Lei do Inquilinato (Lei nº 8.245/91).`,
    seguroFianca:
      "A presente locação será garantida por SEGURO FIANÇA, contratado pelo LOCATÁRIO junto a seguradora idônea devidamente autorizada pela SUSEP, devendo o comprovante ser apresentado ao LOCADOR antes da assinatura deste contrato.",
  };
  return <>{map[garantia] || map.fiador}</>;
}

export default function ContratoAluguelHTML({ data }: { data: ContratoAluguelData }) {
  const hoje = new Date().toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const tipoImovel = TIPO_IMOVEL_LABELS[data.imovelTipo] || data.imovelTipo;
  const garantiaLabel = GARANTIA_LABELS[data.garantia] || data.garantia;
  const prazoExtenso = numeroPorExtenso(data.prazoMeses);
  const indiceLabel = data.indiceReajuste === "IGPM"
    ? "IGP-M (Índice Geral de Preços do Mercado)"
    : "IPCA (Índice Nacional de Preços ao Consumidor Amplo)";

  return (
    <div className="bg-white text-zinc-900 font-serif" id="contrato-aluguel-print">
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #contrato-aluguel-print, #contrato-aluguel-print * { visibility: visible; }
          #contrato-aluguel-print { position: absolute; top: 0; left: 0; width: 100%; }
          #contrato-aluguel-actions { display: none !important; }
        }
      `}</style>

      <article className="max-w-[210mm] mx-auto px-8 py-12 text-[11pt] leading-relaxed">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-[14pt] font-bold uppercase tracking-wide mb-2">
            Contrato de Locação de Imóvel Residencial
          </h1>
          <p className="text-[10pt] text-zinc-500">
            Gerado em {hoje} via resolvekit.com.br
          </p>
        </header>

        {/* Preâmbulo */}
        <p className="mb-6 text-justify">
          Pelo presente instrumento particular de Contrato de Locação de Imóvel,
          as partes abaixo qualificadas têm entre si justo e acordado o seguinte:
        </p>

        {/* Cláusula 1 - Das Partes */}
        <h2 className="text-[13pt] font-bold mt-8 mb-3">
          CLÁUSULA PRIMEIRA — DAS PARTES
        </h2>
        <p className="font-bold mb-1">1.1 LOCADOR(A) (Proprietário(a)):</p>
        <p>Nome: {data.locadorNome || "—"}</p>
        <p>CPF: {data.locadorCpf ? formatCPF(data.locadorCpf) : "—"}</p>
        <p>Endereço: {data.locadorEndereco || "—"}</p>
        <p className="font-bold mt-3 mb-1">1.2 LOCATÁRIO(A) (Inquilino(a)):</p>
        <p>Nome: {data.locatarioNome || "—"}</p>
        <p>CPF: {data.locatarioCpf ? formatCPF(data.locatarioCpf) : "—"}</p>
        <p>Estado Civil: {data.locatarioEstadoCivil || "—"}</p>

        {/* Cláusula 2 - Do Imóvel */}
        <h2 className="text-[13pt] font-bold mt-8 mb-3">
          CLÁUSULA SEGUNDA — DO IMÓVEL
        </h2>
        <p>
          O imóvel objeto da presente locação é um(a) {tipoImovel}, situado(a) no seguinte endereço:
        </p>
        <p className="ml-8 mt-1">{data.imovelEndereco || "—"}</p>

        {/* Cláusula 3 - Do Prazo */}
        <h2 className="text-[13pt] font-bold mt-8 mb-3">
          CLÁUSULA TERCEIRA — DO PRAZO DE LOCAÇÃO
        </h2>
        <p className="text-justify">
          O presente contrato terá prazo de {data.prazoMeses || "—"} ({prazoExtenso}) meses,
          iniciando-se na data de sua assinatura, podendo ser renovado mediante acordo entre as partes.
        </p>

        {/* Cláusula 4 - Do Valor do Aluguel e Reajuste */}
        <h2 className="text-[13pt] font-bold mt-8 mb-3">
          CLÁUSULA QUARTA — DO VALOR DO ALUGUEL E REAJUSTE
        </h2>
        <p className="text-justify">
          O valor mensal do aluguel é de R$ {data.valorAluguel || "—"}
          {data.valorAluguel ? ` (${data.valorAluguel.replace("R$", "").trim()} reais)` : ""},
          a ser pago até o dia {data.vencimentoDia || "—"} de cada mês
          mediante depósito bancário ou PIX em conta indicada pelo LOCADOR.
        </p>
        <p className="text-justify mt-3">
          O valor do aluguel será reajustado anualmente com base na variação do{" "}
          {indiceLabel}, apurado nos 12 (doze) meses anteriores ao mês do reajuste.
        </p>

        {/* Cláusula 5 - Da Multa e Encargos */}
        <h2 className="text-[13pt] font-bold mt-8 mb-3">
          CLÁUSULA QUINTA — DA MULTA E ENCARGOS MORATÓRIOS
        </h2>
        <p className="text-justify">
          Em caso de atraso no pagamento do aluguel, incidirá multa de {data.multaAtraso || "—"}%
          sobre o valor devido, além de juros de mora de 1% (um por cento) ao mês,
          calculados pro rata die.
        </p>

        {/* Cláusula 6 - Da Garantia */}
        <h2 className="text-[13pt] font-bold mt-8 mb-3">
          CLÁUSULA SEXTA — DA GARANTIA LOCATÍCIA
        </h2>
        <p className="text-justify">
          <GarantiaTexto garantia={data.garantia} valorAluguel={data.valorAluguel} />
        </p>

        {/* Cláusula 7 - Das Obrigações */}
        <h2 className="text-[13pt] font-bold mt-8 mb-3">
          CLÁUSULA SÉTIMA — DAS OBRIGAÇÕES DAS PARTES
        </h2>
        <p className="font-bold mb-1">7.1 Obrigações do LOCADOR:</p>
        <p className="ml-4">a) Entregar o imóvel em perfeitas condições de uso e habitabilidade;</p>
        <p className="ml-4">b) Fornecer os recibos de pagamento dos aluguéis quando solicitado;</p>
        <p className="ml-4">c) Realizar os reparos estruturais necessários ao imóvel.</p>
        <p className="font-bold mt-3 mb-1">7.2 Obrigações do LOCATÁRIO:</p>
        <p className="ml-4">a) Pagar pontualmente o aluguel e encargos na data estipulada;</p>
        <p className="ml-4">b) Zelar pela conservação do imóvel, realizando pequenos reparos;</p>
        <p className="ml-4">c) Não modificar a estrutura do imóvel sem autorização expressa do LOCADOR;</p>
        <p className="ml-4">d) Devolver o imóvel nas mesmas condições em que o recebeu, ressalvado o desgaste natural.</p>

        {/* Cláusula 8 - Da Rescisão */}
        <h2 className="text-[13pt] font-bold mt-8 mb-3">
          CLÁUSULA OITAVA — DA RESCISÃO CONTRATUAL
        </h2>
        <p className="text-justify">
          O presente contrato poderá ser rescindido por qualquer das partes, mediante
          notificação por escrito com antecedência mínima de 30 (trinta) dias, nos termos
          do art. 6º da Lei do Inquilinato (Lei nº 8.245/91). Em caso de descumprimento
          de quaisquer cláusulas contratuais, a parte inocente poderá rescindir o contrato
          independentemente de notificação prévia, sem prejuízo da cobrança de perdas e danos.
        </p>

        {/* Cláusula 9 - Do Foro */}
        <h2 className="text-[13pt] font-bold mt-8 mb-3">
          CLÁUSULA NONA — DO FORO
        </h2>
        <p className="text-justify">
          Fica eleito o foro da comarca da situação do imóvel para dirimir quaisquer
          dúvidas oriundas do presente contrato, com exclusão de qualquer outro, por mais
          privilegiado que seja.
        </p>

        {/* Assinaturas */}
        <div className="mt-12 text-center">
          <p className="mb-8">
            E, por estarem justos e contratados, assinam o presente em 2 (duas) vias.
          </p>
          <div className="grid grid-cols-2 gap-12 mt-8">
            <div className="text-center">
              <div className="border-b border-zinc-400 pt-8"></div>
              <p className="text-[10pt] mt-2 text-zinc-600">LOCADOR(A)</p>
            </div>
            <div className="text-center">
              <div className="border-b border-zinc-400 pt-8"></div>
              <p className="text-[10pt] mt-2 text-zinc-600">LOCATÁRIO(A)</p>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
