"use client";

import { useState } from "react";

type Plan = "monthly" | "yearly";

export default function PlanosPage() {
  const [loading, setLoading] = useState<Plan | null>(null);
  const [accepted, setAccepted] = useState(false);

  async function subscribe(plan: Plan) {
    setLoading(plan);
    try {
      const res = await fetch("/api/checkout/subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else alert(data.error || "Erro ao iniciar assinatura");
    } catch {
      alert("Erro de conexão. Tente novamente.");
    } finally {
      setLoading(null);
    }
  }

  return (
    <>
      <section className="max-w-5xl mx-auto px-5 sm:px-8 pt-12 sm:pt-20 pb-6 text-center">
        <link rel="canonical" href="https://resolvekit.com.br/planos" />
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600 mb-3">
          ResolveKit Pro
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-brand-950 max-w-[20ch] mx-auto leading-[1.1]">
          Todas as ferramentas. Um preço justo.
        </h1>
        <p className="mt-4 text-lg text-ink-soft max-w-[42ch] mx-auto leading-relaxed">
          Cálculo em lote por CSV, comparação das 4 plataformas, exportação da
          planilha e preço de equilíbrio. Um plano, sem pacote escondido.
        </p>
      </section>

      {/* Pricing cards */}
      <section className="max-w-4xl mx-auto px-5 sm:px-8 pb-20">
        <label className="flex items-start gap-3 mt-10 cursor-pointer select-none rounded-lg bg-slate-50 border border-slate-200 hover:border-slate-300 px-4 py-3.5 transition-colors max-w-2xl mx-auto">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-teal-700 flex-shrink-0"
          />
          <span className="text-sm leading-relaxed text-slate-700">
            Li e aceito os{" "}
            <a
              href="/termos"
              target="_blank"
              rel="noopener"
              className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-900"
            >
              Termos de Serviço
            </a>
            . Entendo que as ferramentas do ResolveKit geram modelos e não
            constituem assessoria jurídica, contábil ou financeira.
          </span>
        </label>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          {/* Monthly */}
          <div className="bg-white rounded-xl border border-brand-900/10 p-8 flex flex-col">
            <p className="text-sm font-semibold text-brand-600 uppercase tracking-wide">Mensal</p>
            <p className="mt-3 font-display text-5xl font-extrabold text-brand-950">
              R$19<span className="text-2xl">,90</span>
            </p>
            <p className="text-sm text-ink-faint mt-1">por mês · cancele quando quiser</p>
            <ul className="mt-6 space-y-3 text-sm text-ink-soft flex-grow">
              <li className="flex gap-2"><span className="text-brand-600 font-bold">✓</span> Cálculo em lote via CSV</li>
              <li className="flex gap-2"><span className="text-brand-600 font-bold">✓</span> Comparação das 4 plataformas</li>
              <li className="flex gap-2"><span className="text-brand-600 font-bold">✓</span> Exportação da planilha</li>
              <li className="flex gap-2"><span className="text-brand-600 font-bold">✓</span> Preço de equilíbrio</li>
              <li className="flex gap-2"><span className="text-brand-600 font-bold">✓</span> Acesso liberado enquanto a assinatura estiver ativa</li>
            </ul>
            <button
              onClick={() => subscribe("monthly")}
              disabled={loading !== null || !accepted}
              className="mt-8 w-full rounded-lg bg-brand-950 text-white font-bold text-base py-3.5 hover:bg-brand-800 disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {loading === "monthly" ? "Redirecionando..." : "Assinar Mensal"}
            </button>
          </div>

          {/* Yearly */}
          <div className="bg-brand-950 text-white rounded-xl border border-brand-800 p-8 flex flex-col relative">
            <div className="absolute -top-3 right-6 bg-brand-400 text-brand-950 text-xs font-bold px-3 py-1 rounded-full">
              Melhor valor
            </div>
            <p className="text-sm font-semibold text-brand-300 uppercase tracking-wide">Anual</p>
            <p className="mt-3 font-display text-5xl font-extrabold">
              R$149<span className="text-2xl">,90</span>
            </p>
            <p className="text-sm text-brand-200/70 mt-1">
              por ano · <span className="text-brand-300 font-semibold">R$12,49/mês</span> — 37% de desconto
            </p>
            <ul className="mt-6 space-y-3 text-sm text-brand-100/80 flex-grow">
              <li className="flex gap-2"><span className="text-brand-300 font-bold">✓</span> Tudo do plano mensal</li>
              <li className="flex gap-2"><span className="text-brand-300 font-bold">✓</span> Economia de R$88,90 no ano (37%)</li>
              <li className="flex gap-2"><span className="text-brand-300 font-bold">✓</span> Cálculo em lote via CSV</li>
              <li className="flex gap-2"><span className="text-brand-300 font-bold">✓</span> Comparação das 4 plataformas</li>
              <li className="flex gap-2"><span className="text-brand-300 font-bold">✓</span> Exportação da planilha e preço de equilíbrio</li>
              <li className="flex gap-2"><span className="text-brand-300 font-bold">✓</span> Acesso liberado enquanto a assinatura estiver ativa</li>
            </ul>
            <button
              onClick={() => subscribe("yearly")}
              disabled={loading !== null || !accepted}
              className="mt-8 w-full rounded-lg bg-brand-400 text-brand-950 font-bold text-base py-3.5 hover:bg-brand-300 disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {loading === "yearly" ? "Redirecionando..." : "Assinar Anual"}
            </button>
          </div>
        </div>

        <p className="text-xs text-ink-faint text-center mt-6">
          Pagamento processado com segurança pela Stripe. Cancele a qualquer
          momento. Enviamos o seu link de acesso por e-mail após a compra, e ele
          fica disponível em{" "}
          <a href="/conta" className="font-semibold underline underline-offset-2 hover:text-ink">
            Minhas compras
          </a>
          . O acesso vale enquanto a assinatura estiver ativa.
        </p>
      </section>
    </>
  );
}
