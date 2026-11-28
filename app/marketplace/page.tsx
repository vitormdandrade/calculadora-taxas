import Calculator from "@/components/Calculator";
import DisclaimerBanner from "@/components/DisclaimerBanner";
import { FEES_VERIFIED_AT, SOURCES } from "@/lib/fees";
import type { Metadata } from "next";

const PRO_FEATURES = [
  { title: "Cálculo em lote via CSV", desc: "Suba sua planilha com 100+ produtos e receba taxa, lucro e margem de todos de uma vez." },
  { title: "Comparação entre as 4 plataformas", desc: "Veja lado a lado onde cada produto deixa mais dinheiro no seu bolso." },
  { title: "Planilha de análise completa", desc: "Baixe o resultado em planilha compatível com Excel, pronta para sua gestão." },
  { title: "Ponto de equilíbrio", desc: "Descubra o preço mínimo de venda para não ter prejuízo em cada plataforma." },
];

const FAQ = [
  { q: "Quanto o Shopee cobra de taxa por venda em 2026?", a: "A comissão da Shopee depende do preço do item, não da categoria: 20% + R$4,50 até R$79,99; 14% + R$16 entre R$80 e R$99,99; 14% + R$20 entre R$100 e R$199,99; 14% + R$26 a partir de R$200. Abaixo de R$8 o adicional por item é metade do preço do produto." },
  { q: "Qual é a taxa do Mercado Livre no anúncio Clássico?", a: "No anúncio Clássico a comissão vai de 10% a 14% conforme a categoria e no Premium de 15% a 19%. Existe custo fixo apenas abaixo de R$79: 50% do valor até R$12,49 e três faixas não publicadas entre R$12,50 e R$78,99." },
  { q: "A calculadora é realmente grátis?", a: "Sim. O cálculo individual é 100% grátis e sem cadastro. O ResolveKit Pro (R$19,90/mês) libera o cálculo em lote via CSV, a comparação das 4 plataformas, a exportação da planilha e o preço de equilíbrio." },
  { q: "As taxas estão atualizadas?", a: "As taxas foram verificadas em 28/11/2026 nas páginas oficiais de Shopee, Mercado Livre, Amazon e Magalu. Confirme sempre no portal do vendedor antes de precificar." },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
};

const softwareJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Calculadora de Taxas — ResolveKit",
  url: "https://resolvekit.com.br/marketplace",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  inLanguage: "pt-BR",
  description:
    "Calculadora educacional de taxas, comissões e lucro real para vendedores do Shopee, Mercado Livre, Amazon e Magalu.",
  offers: [
    { "@type": "Offer", price: "0", priceCurrency: "BRL", name: "Cálculo individual" },
    { "@type": "Offer", price: "19.90", priceCurrency: "BRL", name: "ResolveKit Pro (mensal)" },
    { "@type": "Offer", price: "149.90", priceCurrency: "BRL", name: "ResolveKit Pro (anual)" },
  ],
  publisher: { "@type": "Organization", name: "ResolveKit", url: "https://resolvekit.com.br" },
};

export const metadata: Metadata = {
  title:
    "Calculadora de Taxas de Marketplace — Shopee, ML, Amazon, Magalu | ResolveKit",
  description:
    "Calcule grátis as taxas e o lucro de vendas no Shopee, Mercado Livre, Amazon e Magalu. ResolveKit Pro com cálculo em lote via CSV e ponto de equilíbrio.",
  alternates: { canonical: "/marketplace" },
};

export default function MarketplacePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }} />

      <section className="max-w-5xl mx-auto px-5 sm:px-8 pt-8 sm:pt-14 pb-10">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600 mb-3">Calculadora de Taxas</p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-brand-950 max-w-[22ch] leading-[1.08]">
          Quanto sobra de verdade em cada venda?
        </h1>
        <p className="mt-4 text-lg text-ink-soft max-w-[52ch] leading-relaxed">
          Calcule taxas, comissões e lucro real no{" "}
          <strong className="text-ink font-semibold">Shopee</strong>,{" "}
          <strong className="text-ink font-semibold">Mercado Livre</strong>,{" "}
          <strong className="text-ink font-semibold">Amazon</strong> e{" "}
          <strong className="text-ink font-semibold">Magalu</strong>. Grátis e sem cadastro.
        </p>
      </section>

      <section className="max-w-5xl mx-auto px-5 sm:px-8">
        <div className="mb-8">
          <DisclaimerBanner product="Calculadora de Taxas" variant="educational">
            Calculadora de Taxas é uma ferramenta educacional. Taxas
            verificadas em {FEES_VERIFIED_AT} — fonte:{" "}
            <a href={SOURCES.shopee} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">Shopee</a>,{" "}
            <a href={SOURCES.mercadolivre} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">Mercado Livre</a>,{" "}
            <a href={SOURCES.amazon} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">Amazon</a> e{" "}
            <a href={SOURCES.magalu} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">Magalu</a>.
            As taxas mudam sem aviso: confirme no portal oficial de cada
            marketplace antes de precificar.
          </DisclaimerBanner>
        </div>
        <Calculator />
      </section>

      <section className="max-w-5xl mx-auto px-5 sm:px-8 mt-20">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-brand-950">
          Taxas da Shopee por faixa de preço
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-soft max-w-[70ch]">
          Desde 01/10/2026 a Shopee cobra comissão sobre o valor do item, não
          sobre a categoria. A tabela abaixo é a oficial, transcrita de{" "}
          <a href={SOURCES.shopee} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 underline underline-offset-2">
            Como funciona a Política de Comissão para vendedores da Shopee
          </a>{" "}
          e verificada em {FEES_VERIFIED_AT}.
        </p>
        <div className="mt-6 overflow-x-auto rounded-lg border border-brand-900/10 bg-white">
          <table className="w-full text-sm text-left">
            <caption className="sr-only">
              Comissão da Shopee por faixa de preço do item — verificada em {FEES_VERIFIED_AT}
            </caption>
            <thead className="bg-brand-50 text-brand-950">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">Valor do item</th>
                <th scope="col" className="px-4 py-3 font-bold">Comissão</th>
                <th scope="col" className="px-4 py-3 font-bold">Subsídio Pix (para o comprador)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-900/10 text-ink-soft">
              <tr><th scope="row" className="px-4 py-3 font-semibold text-ink">Até R$79,99</th><td className="px-4 py-3">20% + R$4,50</td><td className="px-4 py-3">—</td></tr>
              <tr><th scope="row" className="px-4 py-3 font-semibold text-ink">R$80,00 a R$99,99</th><td className="px-4 py-3">14% + R$16,00</td><td className="px-4 py-3">5%</td></tr>
              <tr><th scope="row" className="px-4 py-3 font-semibold text-ink">R$100,00 a R$199,99</th><td className="px-4 py-3">14% + R$20,00</td><td className="px-4 py-3">5%</td></tr>
              <tr><th scope="row" className="px-4 py-3 font-semibold text-ink">R$200,00 a R$499,99</th><td className="px-4 py-3">14% + R$26,00</td><td className="px-4 py-3">5%</td></tr>
              <tr><th scope="row" className="px-4 py-3 font-semibold text-ink">Acima de R$500,00</th><td className="px-4 py-3">14% + R$26,00</td><td className="px-4 py-3">até 8%</td></tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-ink-faint max-w-[70ch]">
          Itens abaixo de R$8 pagam metade do preço do produto como adicional
          por item. A comissão não é cobrada em compras canceladas ou devolvidas
          com retorno do produto ao vendedor.
        </p>

        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-brand-950 mt-14">
          Taxas das outras plataformas
        </h2>
        <ul className="mt-4 space-y-4 text-[15px] leading-relaxed text-ink-soft">
          <li>
            <strong className="text-ink">Mercado Livre:</strong> anúncio
            Clássico com comissão de 10% a 14% conforme a categoria; Premium de
            15% a 19%. Custo fixo só abaixo de R$79 — 50% do valor até R$12,49
            e três faixas entre R$12,50 e R$78,99 que o Mercado Livre não
            publica. Fonte:{" "}
            <a href={SOURCES.mercadolivre} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 underline underline-offset-2">
              Como funcionam as taxas do Mercado Livre
            </a>.
          </li>
          <li>
            <strong className="text-ink">Amazon:</strong> comissão de 10% a 15%
            conforme a categoria, com mínimo de R$1,00 ou R$2,00 por venda. Não
            há tarifa fixa por item no plano Profissional (grátis no primeiro
            ano, R$19/mês depois); o plano Individual cobra R$2,00 por item
            vendido. Fonte:{" "}
            <a href={SOURCES.amazon} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 underline underline-offset-2">
              Quanto custa vender na Amazon
            </a>.
          </li>
          <li>
            <strong className="text-ink">Magalu:</strong> tarifa de R$5,50 por
            item vendido desde 10/09/2026 nas categorias listadas pelo Magalu e
            comissão padrão de 18% (novos vendedores pagam 9,9% por 90 dias ou
            até R$100 mil em vendas). Fonte:{" "}
            <a href={SOURCES.magalu} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 underline underline-offset-2">
              Atualização na Tarifa por Item do Marketplace
            </a>.
          </li>
        </ul>
      </section>

      <section id="pro" className="mt-24 bg-brand-950 text-white">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-300 mb-3">ResolveKit Pro · R$19,90/mês</p>
          <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-10 lg:gap-16 items-start">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight max-w-[20ch] leading-[1.1]">
                Precifique o catálogo inteiro, não um produto por vez.
              </h2>
              <ul className="mt-8 space-y-5">
                {PRO_FEATURES.map((f) => (
                  <li key={f.title} className="flex gap-3">
                    <span className="text-brand-300 font-bold" aria-hidden="true">→</span>
                    <div><p className="font-semibold">{f.title}</p><p className="text-sm text-brand-100/70 mt-0.5">{f.desc}</p></div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:pt-10">
              <div className="rounded-xl bg-white/[0.06] border border-white/10 p-6">
                <p className="font-display text-5xl font-extrabold tabular-nums">R$19<span className="text-2xl">,90</span></p>
                <p className="text-sm text-brand-100/70 mt-1 mb-6">por mês · cancele quando quiser. O plano anual de R$149,90 também está disponível.</p>
                <a
                  href="/planos"
                  className="block w-full text-center rounded-lg bg-brand-400 hover:bg-brand-300 text-brand-950 font-bold text-base py-3.5 transition-colors no-underline"
                >
                  Ver o ResolveKit Pro
                </a>
                <p className="text-xs text-brand-100/50 mt-3 text-center">Pagamento processado pela Stripe.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-5 sm:px-8 mt-24 mb-16">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-brand-950 mb-8">Perguntas frequentes</h2>
        <div className="space-y-3">
          {FAQ.map(({ q, a }) => (
            <details key={q} className="group bg-white rounded-lg border border-brand-900/10 open:border-brand-600/40 transition-colors">
              <summary className="cursor-pointer list-none px-5 py-4 font-semibold text-ink flex justify-between items-center gap-4">
                {q}<span className="text-brand-600 transition-transform group-open:rotate-45 text-xl leading-none" aria-hidden="true">+</span>
              </summary>
              <p className="px-5 pb-5 text-[15px] leading-relaxed text-ink-soft">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
