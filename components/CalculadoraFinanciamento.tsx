"use client";

import { useState } from "react";
import {
  calcularFinanciamento,
  formatBRL,
  type FinancingInput,
  type FinancingResult,
  type Sistema,
} from "@/lib/financiamento";

// --- Input helpers ---

function parseBRL(value: string): number {
  return parseFloat(value.replace(/\./g, "").replace(",", ".")) || 0;
}

function formatInput(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";
  const number = parseInt(digits, 10) / 100;
  return number.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function formatCurrency(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";
  const number = parseInt(digits, 10) / 100;
  return number.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// --- Stat card ---

function StatCard({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-xl p-4 border ${highlight ? "bg-brand-50 border-brand-200" : "bg-white border-slate-100"}`}>
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">{label}</p>
      <p className={`text-xl font-bold ${highlight ? "text-brand-700" : "text-slate-800"}`}>{value}</p>
    </div>
  );
}

// --- Results Panel ---

function ResultsPanel({ result, sistema }: { result: FinancingResult; sistema: Sistema }) {
  const sacFirst = result.tabelaSAC[0];
  const sacLast = result.tabelaSAC[result.tabelaSAC.length - 1];
  const sacTotal = result.tabelaSAC.reduce((a, p) => a + p.parcela, 0);
  const priceFirst = result.tabelaPrice[0];
  const priceTotal = result.tabelaPrice.reduce((a, p) => a + p.parcela, 0);

  const activeTable = sistema === "SAC" ? result.tabelaSAC : result.tabelaPrice;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Resumo do Financiamento</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard label="Valor Financiado" value={formatBRL(result.valorFinanciado)} />
          <StatCard label="1ª Parcela" value={formatBRL(result.parcelaInicial)} highlight />
          <StatCard label="Parcela Média" value={formatBRL(result.parcelaMedia)} />
          <StatCard label="Última Parcela" value={formatBRL(result.parcelaFinal)} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
          <StatCard label="Total Pago" value={formatBRL(result.totalPago)} />
          <StatCard label="Total de Juros" value={formatBRL(result.totalJuros)} />
          <StatCard label="Custeio Total (CET)" value={formatBRL(result.custeioTotal)} />
        </div>
      </div>

      {/* SAC vs Price Comparison */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">SAC vs Price — Comparação</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* SAC */}
          <div className={`rounded-xl p-5 border-2 ${sistema === "SAC" ? "border-brand-500 bg-brand-50" : "border-slate-100 bg-slate-50"}`}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-slate-800 text-lg">SAC</h3>
              {sistema === "SAC" && (
                <span className="bg-brand-600 text-white text-xs font-semibold px-2 py-0.5 rounded-full">Selecionado</span>
              )}
            </div>
            <p className="text-xs text-slate-500 mb-4">Parcelas decrescentes — começa mais alto, vai caindo</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">1ª parcela</span>
                <span className="font-semibold text-slate-800">{formatBRL(sacFirst.parcela)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Última parcela</span>
                <span className="font-semibold text-slate-800">{formatBRL(sacLast.parcela)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 mt-2">
                <span className="text-slate-600 font-medium">Total pago</span>
                <span className="font-bold text-slate-900">{formatBRL(sacTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 font-medium">Total juros</span>
                <span className="font-bold text-red-600">{formatBRL(result.tabelaSAC.reduce((a, p) => a + p.juros, 0))}</span>
              </div>
            </div>
          </div>

          {/* Price */}
          <div className={`rounded-xl p-5 border-2 ${sistema === "Price" ? "border-brand-500 bg-brand-50" : "border-slate-100 bg-slate-50"}`}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-slate-800 text-lg">Price (Tabela Price)</h3>
              {sistema === "Price" && (
                <span className="bg-brand-600 text-white text-xs font-semibold px-2 py-0.5 rounded-full">Selecionado</span>
              )}
            </div>
            <p className="text-xs text-slate-500 mb-4">Parcelas fixas — sempre o mesmo valor do início ao fim</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Parcela fixa</span>
                <span className="font-semibold text-slate-800">{formatBRL(priceFirst.parcela)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Última parcela</span>
                <span className="font-semibold text-slate-800">{formatBRL(priceFirst.parcela)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 mt-2">
                <span className="text-slate-600 font-medium">Total pago</span>
                <span className="font-bold text-slate-900">{formatBRL(priceTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 font-medium">Total juros</span>
                <span className="font-bold text-red-600">{formatBRL(result.tabelaPrice.reduce((a, p) => a + p.juros, 0))}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Insight */}
        <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
          <strong>Dica:</strong>{" "}
          {sacTotal < priceTotal
            ? `O sistema SAC é ${formatBRL(priceTotal - sacTotal)} mais barato no total. Porém as primeiras parcelas são mais altas.`
            : `O sistema Price tem parcelas fixas mais acessíveis. O SAC economiza ${formatBRL(sacTotal - priceTotal)} no total.`}
        </div>
      </div>

      {/* Amortization Table - First 12 rows */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-800">
            Tabela de Amortização — {sistema}
          </h2>
          <span className="text-xs text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
            Primeiros 12 meses
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-3 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Parcela</th>
                <th className="text-right py-3 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Saldo Devedor</th>
                <th className="text-right py-3 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Amortização</th>
                <th className="text-right py-3 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Juros</th>
                <th className="text-right py-3 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Parcela</th>
              </tr>
            </thead>
            <tbody>
              {activeTable.slice(0, 12).map((row, i) => (
                <tr key={row.numero} className={`border-b border-slate-50 ${i % 2 === 0 ? "bg-white" : "bg-slate-50/50"}`}>
                  <td className="py-3 px-2 font-medium text-slate-600">{row.numero}</td>
                  <td className="py-3 px-2 text-right text-slate-700">{formatBRL(row.saldoDevedor)}</td>
                  <td className="py-3 px-2 text-right text-brand-700 font-medium">{formatBRL(row.amortizacao)}</td>
                  <td className="py-3 px-2 text-right text-red-500">{formatBRL(row.juros)}</td>
                  <td className="py-3 px-2 text-right font-bold text-slate-800">{formatBRL(row.parcela)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-400 mt-3 text-center">
          Tabela exibe apenas os 12 primeiros meses. Solicite a tabela completa abaixo.
        </p>
      </div>
    </div>
  );
}

// --- Lead Form ---

function LeadForm({
  valorFinanciado,
  sistema,
  resultado,
  onSuccess,
}: {
  valorFinanciado: number;
  sistema: Sistema;
  resultado: FinancingResult;
  onSuccess: () => void;
}) {
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [cidade, setCidade] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome,
          telefone,
          email,
          resumo: JSON.stringify({
            tipo: "financiamento",
            cidade,
            sistema,
            valorFinanciado,
            parcelaInicial: resultado.parcelaInicial,
            totalPago: resultado.totalPago,
          }),
        }),
      });

      if (!res.ok) throw new Error("Erro ao enviar. Tente novamente.");
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="text-left max-w-lg mx-auto">
      <div className="bg-white/10 rounded-xl p-5 mb-4 text-center">
        <p className="text-brand-100 text-sm">Financiamento solicitado:</p>
        <p className="text-white font-bold text-2xl">{formatBRL(valorFinanciado)}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm text-brand-100 mb-1">Nome completo *</label>
          <input
            required
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/90 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-white text-sm"
            placeholder="Seu nome"
          />
        </div>
        <div>
          <label className="block text-sm text-brand-100 mb-1">Telefone / WhatsApp *</label>
          <input
            required
            value={telefone}
            onChange={(e) => setTelefone(formatPhone(e.target.value))}
            className="w-full px-4 py-3 rounded-xl bg-white/90 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-white text-sm"
            placeholder="(11) 99999-9999"
          />
        </div>
        <div>
          <label className="block text-sm text-brand-100 mb-1">E-mail *</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/90 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-white text-sm"
            placeholder="seu@email.com"
          />
        </div>
        <div>
          <label className="block text-sm text-brand-100 mb-1">Cidade</label>
          <input
            value={cidade}
            onChange={(e) => setCidade(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/90 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-white text-sm"
            placeholder="São Paulo, SP"
          />
        </div>
      </div>

      {error && (
        <p className="text-red-300 text-sm mt-3 text-center">{error}</p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-4 w-full bg-white text-brand-700 font-bold py-4 rounded-xl hover:bg-brand-50 transition text-lg disabled:opacity-60"
      >
        {loading ? "Enviando..." : "Quero ser contactado por um especialista"}
      </button>
      <p className="text-brand-200 text-xs text-center mt-2">
        Seus dados são protegidos. Sem spam.
      </p>
    </form>
  );
}

// --- Main Calculator Component ---

export default function CalculadoraFinanciamento() {
  const [valorImovel, setValorImovel] = useState("500.000,00");
  const [entrada, setEntrada] = useState("100.000,00");
  const [entradaMode, setEntradaMode] = useState<"R$" | "%">("R$");
  const [prazo, setPrazo] = useState("30");
  const [taxa, setTaxa] = useState("11,00");
  const [sistema, setSistema] = useState<Sistema>("SAC");
  const [cet, setCet] = useState("12,50");
  const [result, setResult] = useState<FinancingResult | null>(null);
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [leadSubmitted, setLeadSubmitted] = useState(false);

  function calcular() {
    const imovel = parseBRL(valorImovel);
    let entradaValor = parseBRL(entrada);
    if (entradaMode === "%") {
      entradaValor = (imovel * entradaValor) / 100;
    }

    const input: FinancingInput = {
      valorImovel: imovel,
      entrada: entradaValor,
      prazo: parseInt(prazo, 10),
      taxaAnual: parseBRL(taxa),
      sistema,
      cet: parseBRL(cet),
    };

    setResult(calcularFinanciamento(input));
    setShowLeadForm(false);
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 px-4 py-1.5 rounded-full text-sm font-medium mb-4 border border-brand-200">
          <span className="w-2 h-2 bg-brand-500 rounded-full" />
          Atualizado para 2026
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-ink mb-3 font-display">
          Simulador de Financiamento Imobiliário
        </h1>
        <p className="text-ink-soft text-lg max-w-2xl mx-auto">
          Compare SAC vs Price, calcule parcelas e veja o custo total do seu financiamento
        </p>
      </div>

      {/* Calculator Form */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8 mb-8">
        <h2 className="text-lg font-semibold text-slate-800 mb-6">Dados do Financiamento</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Valor do Imóvel */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Valor do Imóvel (R$)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">R$</span>
              <input
                type="text"
                value={valorImovel}
                onChange={(e) => setValorImovel(formatInput(e.target.value))}
                className="w-full pl-9 pr-4 py-3 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
                placeholder="500.000,00"
              />
            </div>
          </div>

          {/* Entrada */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Entrada
            </label>
            <div className="flex gap-2">
              <div className="flex border border-slate-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => setEntradaMode("R$")}
                  className={`px-3 py-3 text-sm font-medium transition ${entradaMode === "R$" ? "bg-brand-600 text-white" : "bg-white text-slate-600 hover:bg-slate-50"}`}
                >
                  R$
                </button>
                <button
                  onClick={() => setEntradaMode("%")}
                  className={`px-3 py-3 text-sm font-medium transition ${entradaMode === "%" ? "bg-brand-600 text-white" : "bg-white text-slate-600 hover:bg-slate-50"}`}
                >
                  %
                </button>
              </div>
              <input
                type="text"
                value={entrada}
                onChange={(e) =>
                  setEntrada(entradaMode === "%" ? e.target.value : formatInput(e.target.value))
                }
                className="flex-1 px-4 py-3 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
                placeholder={entradaMode === "R$" ? "100.000,00" : "20"}
              />
            </div>
          </div>

          {/* Prazo */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Prazo (anos): <span className="text-brand-600 font-semibold">{prazo} anos</span>
            </label>
            <input
              type="range"
              min="5"
              max="35"
              value={prazo}
              onChange={(e) => setPrazo(e.target.value)}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-brand-600"
            />
            <div className="flex justify-between text-xs text-slate-400 mt-1">
              <span>5 anos</span>
              <span>35 anos</span>
            </div>
          </div>

          {/* Taxa de Juros */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Taxa de Juros Anual (%)
            </label>
            <div className="relative">
              <input
                type="text"
                value={taxa}
                onChange={(e) => setTaxa(e.target.value)}
                className="w-full px-4 pr-9 py-3 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
                placeholder="11,00"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">%</span>
            </div>
          </div>

          {/* Sistema */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Sistema de Amortização
            </label>
            <div className="flex gap-3">
              {(["SAC", "Price"] as Sistema[]).map((s) => (
                <button
                  key={s}
                  onClick={() => setSistema(s)}
                  className={`flex-1 py-3 rounded-xl font-medium text-sm transition border-2 ${
                    sistema === s
                      ? "border-brand-600 bg-brand-600 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-brand-300"
                  }`}
                >
                  {s === "SAC" ? "SAC (parcelas decrescentes)" : "Price (parcelas fixas)"}
                </button>
              ))}
            </div>
          </div>

          {/* CET */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              CET — Custo Efetivo Total (% a.a.)
            </label>
            <div className="relative">
              <input
                type="text"
                value={cet}
                onChange={(e) => setCet(e.target.value)}
                className="w-full px-4 pr-9 py-3 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
                placeholder="12,50"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">%</span>
            </div>
          </div>
        </div>

        <button
          onClick={calcular}
          className="mt-8 w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-4 rounded-xl transition text-lg shadow-sm hover:shadow-md"
        >
          Calcular Financiamento
        </button>
      </div>

      {/* Results */}
      {result && (
        <>
          <ResultsPanel result={result} sistema={sistema} />

          {/* Lead Generation CTA */}
          {!leadSubmitted && (
            <div className="mt-8 bg-gradient-to-br from-brand-600 to-brand-800 rounded-2xl p-8 text-white text-center shadow-lg">
              <div className="text-3xl mb-3">📊</div>
              <h3 className="text-2xl font-bold mb-2">Receba a Tabela Completa + Propostas</h3>
              <p className="text-brand-100 mb-6 text-lg">
                Veja todas as parcelas mês a mês e receba propostas reais de bancos para o seu perfil — grátis.
              </p>
              {!showLeadForm ? (
                <button
                  onClick={() => setShowLeadForm(true)}
                  className="bg-white text-brand-700 font-bold px-8 py-4 rounded-xl hover:bg-brand-50 transition text-lg shadow"
                >
                  Quero Receber as Propostas
                </button>
              ) : (
                <LeadForm
                  valorFinanciado={result.valorFinanciado}
                  sistema={sistema}
                  resultado={result}
                  onSuccess={() => setLeadSubmitted(true)}
                />
              )}
            </div>
          )}

          {leadSubmitted && (
            <div className="mt-8 bg-green-50 border border-green-200 rounded-2xl p-8 text-center">
              <div className="text-4xl mb-3">✅</div>
              <h3 className="text-2xl font-bold text-green-800 mb-2">Solicitação Enviada!</h3>
              <p className="text-green-700 text-lg">
                Em breve você receberá a tabela completa e as propostas dos bancos no seu e-mail.
              </p>
            </div>
          )}
        </>
      )}

      {/* Disclaimer */}
      <p className="mt-10 text-center text-xs text-ink-faint max-w-2xl mx-auto">
        ⚠️ Esta é uma <strong>simulação, não uma oferta vinculante</strong>. Os valores reais podem variar conforme o banco,
        seu perfil de crédito, e condições de mercado. Consulte um especialista antes de fechar seu financiamento.
      </p>
    </div>
  );
}
