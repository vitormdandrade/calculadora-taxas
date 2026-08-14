import type { Metadata } from "next";
import CalculadoraFinanciamento from "@/components/CalculadoraFinanciamento";
import DisclaimerBanner from "@/components/DisclaimerBanner";

export const metadata: Metadata = {
  title: "Simulador de Financiamento Imobiliário 2026 — ResolveKit",
  description:
    "Simule parcelas do financiamento imobiliário: compare SAC vs Price, calcule CET, entrada e prazo. Simulação gratuita — receba propostas de bancos.",
  alternates: { canonical: "/simulador-financiamento" },
  openGraph: {
    title: "Simulador de Financiamento Imobiliário 2026 — ResolveKit",
    description:
      "Compare SAC vs Price, calcule parcelas e veja o custo total do seu financiamento imobiliário. Grátis e sem cadastro.",
    url: "https://resolvekit.com.br/simulador-financiamento",
  },
};

const FAQ = [
  {
    q: "Qual a diferença entre SAC e Price no financiamento imobiliário?",
    a: "No SAC (Sistema de Amortização Constante), a amortização é fixa e os juros diminuem a cada mês, resultando em parcelas decrescentes. No sistema Price, as parcelas são fixas durante todo o contrato, mas no início paga-se mais juros e menos amortização.",
  },
  {
    q: "Qual sistema é mais barato, SAC ou Price?",
    a: "No total, o SAC costuma ser mais barato pois amortiza o saldo devedor mais rapidamente, reduzindo os juros ao longo do tempo. Porém, as parcelas iniciais do SAC são mais altas que as do Price.",
  },
  {
    q: "O que é CET em financiamento imobiliário?",
    a: "O CET (Custo Efetivo Total) representa o custo real do financiamento, incluindo não apenas os juros nominais, mas também seguros, tarifas administrativas e outros encargos. É expresso em porcentagem ao ano.",
  },
  {
    q: "Qual o prazo máximo para financiamento imobiliário no Brasil?",
    a: "O prazo máximo para financiamento imobiliário no Brasil é de 35 anos (420 meses) pelo sistema SFH (Sistema Financeiro de Habitação) e pelo FGTS.",
  },
  {
    q: "Qual a entrada mínima para financiamento imobiliário?",
    a: "Em geral, os bancos financiam até 80% do valor do imóvel (sistema Price) ou até 90% (SAC), exigindo entrada mínima de 10% a 20%. Com FGTS, é possível reduzir a entrada ou abater parcelas.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

const softwareJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Simulador de Financiamento Imobiliário — ResolveKit",
  url: "https://resolvekit.com.br/simulador-financiamento",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  inLanguage: "pt-BR",
  description:
    "Simulador educacional de financiamento imobiliário: compare SAC e Price, calcule CET, entrada, prazo e parcelas. Ferramenta gratuita.",
};

export default function SimuladorFinanciamentoPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
      />

      <CalculadoraFinanciamento />

      {/* Disclaimer */}
      <div className="max-w-5xl mx-auto px-4 mb-10">
        <DisclaimerBanner
          product="Simulador de Financiamento Imobiliário"
          variant="financial"
          riskLevel="low"
        />
      </div>

      {/* FAQ Section */}
      <section className="max-w-5xl mx-auto px-4 pb-16">
        <h2 className="text-2xl font-bold text-brand-950 mb-6 text-center font-display">
          Perguntas Frequentes
        </h2>
        <div className="space-y-4">
          {FAQ.map((item, i) => (
            <details
              key={i}
              className="bg-white rounded-xl border border-slate-100 p-5 group shadow-sm"
            >
              <summary className="font-medium text-slate-800 cursor-pointer list-none flex items-center justify-between">
                {item.q}
                <span className="text-brand-600 text-lg font-light ml-3 group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="mt-3 text-slate-600 text-sm leading-relaxed">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
