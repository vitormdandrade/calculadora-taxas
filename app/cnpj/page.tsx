import type { Metadata } from "next";
import CnpjForm from "@/components/CnpjForm";

export const metadata: Metadata = {
  title: "CNPJ Radar — Consulte Empresas | ResolveKit",
  description:
    "Consulta gratuita de CNPJ com dados oficiais da Receita Federal via Brasil API: razão social, situação cadastral, CNAE, endereço e quadro societário.",
  alternates: { canonical: "/cnpj" },
};

const steps = [
  {
    number: "1",
    title: "Digite o CNPJ",
    description:
      "Informe o CNPJ da empresa que você quer consultar. Nossa plataforma busca os dados na base da Receita Federal.",
  },
  {
    number: "2",
    title: "Veja o Resumo Grátis",
    description:
      "Confira razão social, situação cadastral, CNAE e endereço sem pagar nada.",
  },
  {
    number: "3",
    title: "Acesse os Dados Completos",
    description:
      "Consulte capital social, opção pelo Simples/MEI e quadro societário (QSA) — tudo gratuito.",
  },
];

const benefits = [
  {
    icon: "📇",
    title: "Dados Cadastrais",
    description:
      "Razão social, nome fantasia, data de abertura, capital social e porte da empresa.",
  },
  {
    icon: "✅",
    title: "Situação Cadastral",
    description:
      "Verifique se a empresa está ativa, suspensa, inapta ou baixada na Receita Federal.",
  },
  {
    icon: "📋",
    title: "Atividades (CNAE)",
    description:
      "Atividade principal, CNAEs secundários e natureza jurídica da empresa.",
  },
  {
    icon: "👥",
    title: "Sócios (QSA)",
    description:
      "Quadro societário com nome e qualificação de cada sócio da empresa.",
  },
];

const faq = [
  {
    q: "Os dados são oficiais?",
    a: "Sim! Todos os dados vêm da base da Receita Federal através da Brasil API. As informações são atualizadas e exibidas exatamente como retornadas pela fonte oficial.",
  },
  {
    q: "A consulta é gratuita?",
    a: "Sim, a consulta de CNPJ é 100% gratuita. Não é necessário cadastro e não há limite de consultas.",
  },
  {
    q: "Posso consultar qualquer CNPJ?",
    a: "Sim, qualquer CNPJ ativo na base da Receita Federal. Basta digitar o número no formato 00.000.000/0000-00.",
  },
  {
    q: "Preciso pagar alguma coisa?",
    a: "Não. A consulta de CNPJ é totalmente gratuita, sem assinatura e sem pagamento único.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.a,
    },
  })),
};

export default function CnpjPage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-950 to-brand-800 text-white">
        <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 sm:py-32">
          <div className="max-w-2xl">
            <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
              Consulte CNPJ Antes de Fechar Negócio
            </h1>
            <p className="mt-6 text-lg text-brand-100 sm:text-xl">
              Consulta gratuita de empresas brasileiras com dados oficiais da
              Receita Federal: razão social, situação cadastral, CNAE, endereço
              e quadro societário.
            </p>
            <div className="mt-10">
              <CnpjForm />
            </div>
            <p className="mt-3 text-sm text-brand-200">
              Consulta gratuita • Dados oficiais da Receita Federal
            </p>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-brand-950 text-center">
            Tudo que você precisa saber sobre uma empresa
          </h2>
          <p className="mt-4 text-lg text-ink-soft text-center max-w-2xl mx-auto">
            Antes de fechar aquele contrato ou aceitar um freelance, verifique o
            histórico da empresa.
          </p>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((b) => (
              <div
                key={b.title}
                className="rounded-xl border border-brand-900/10 bg-white p-6 hover:shadow-lg transition-shadow"
              >
                <div className="text-3xl">{b.icon}</div>
                <h3 className="mt-4 text-lg font-semibold text-brand-950">
                  {b.title}
                </h3>
                <p className="mt-2 text-sm text-ink-soft">{b.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="como-funciona" className="bg-brand-50 py-20 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-brand-950 text-center">
            Como Funciona
          </h2>
          <p className="mt-4 text-lg text-ink-soft text-center max-w-2xl mx-auto">
            Em três passos simples, você consulta qualquer CNPJ.
          </p>
          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            {steps.map((step) => (
              <div key={step.number} className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-950 text-xl font-bold text-white">
                  {step.number}
                </div>
                <h3 className="mt-5 text-lg font-semibold text-brand-950">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-ink-soft">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-brand-950 text-center">
            Perguntas Frequentes
          </h2>
          <div className="mt-12 space-y-6">
            {faq.map((item) => (
              <details
                key={item.q}
                className="group rounded-xl border border-brand-900/10 bg-white p-6"
              >
                <summary className="flex cursor-pointer items-center justify-between text-lg font-semibold text-brand-950 group-open:text-brand-600">
                  {item.q}
                  <span className="text-brand-400 group-open:hidden">+</span>
                  <span className="hidden text-brand-400 group-open:inline">
                    −
                  </span>
                </summary>
                <p className="mt-4 text-sm text-ink-soft">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-brand-950 py-16">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Pronto para consultar um CNPJ?
          </h2>
          <p className="mt-4 text-brand-200">
            Digite o CNPJ abaixo e comece sua consulta agora mesmo.
          </p>
          <div className="mt-8 mx-auto max-w-lg">
            <CnpjForm />
          </div>
        </div>
      </section>

      {/* JSON-LD structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
    </div>
  );
}
