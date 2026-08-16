"use client";

import { useState, useRef, useEffect } from "react";
import EmbeddedCheckout from "@/components/EmbeddedCheckout";
import ContratoAluguelHTML from "@/components/ContratoAluguelHTML";
import type { ContratoAluguelData } from "@/lib/contrato-aluguel-data";
import { FORM_FIELDS, TIPO_IMOVEL_LABELS } from "@/lib/contrato-aluguel-data";

const PASSOS = [
  {
    icon: "📝",
    title: "Preencha os dados",
    body: "Informe os dados do locador, locatário e imóvel. Leva cerca de 2 minutos.",
  },
  {
    icon: "🔒",
    title: "Pague com segurança",
    body: "Pagamento único de R$49,90 via Stripe. Sem assinatura, sem cadastro, sem surpresas.",
  },
  {
    icon: "📄",
    title: "Baixe seu contrato",
    body: "Receba um contrato personalizado com 9 cláusulas, baseado na Lei do Inquilinato. Pronto para imprimir e assinar.",
  },
];

const CONSENT =
  "Li e aceito os Termos de Serviço. Entendo que o Contrato de Aluguel gera modelos de documentos e não constitui assessoria jurídica. Nenhuma relação advogado-cliente é criada.";

const INITIAL_VALUES: ContratoAluguelData = {
  locadorNome: "",
  locadorCpf: "",
  locadorEndereco: "",
  locatarioNome: "",
  locatarioCpf: "",
  locatarioEstadoCivil: "",
  imovelEndereco: "",
  imovelTipo: "apartamento",
  valorAluguel: "",
  vencimentoDia: "5",
  prazoMeses: "30",
  indiceReajuste: "IGPM",
  multaAtraso: "10",
  garantia: "fiador",
};

const SECTION_ORDER = ["Locador", "Locatário", "Imóvel", "Termos", "Cláusulas"];

export default function ContratoAluguelPage() {
  const [values, setValues] = useState<ContratoAluguelData>(INITIAL_VALUES);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [agreedToDisclaimer, setAgreedToDisclaimer] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const formStarted = useRef(false);

  // Stripe 3DS redirect: confirmPayment returns to this same page with
  // ?payment_intent=pi_xxx. Only set state to show the success view — never
  // re-call checkout (would double-charge).
  useEffect(() => {
    const paymentIntent = new URLSearchParams(window.location.search).get(
      "payment_intent"
    );
    if (paymentIntent) {
      setPaymentId(paymentIntent);
      setPaymentSuccess(true);
    }
  }, []);

  function update(name: string, value: string) {
    if (!formStarted.current && value.length > 0) {
      formStarted.current = true;
    }
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setSubmitted(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product: "contrato-aluguel",
          embedded: true,
          email,
          ...values,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.clientSecret) {
        throw new Error(data.error || "Erro ao iniciar pagamento.");
      }
      setClientSecret(data.clientSecret);
      setPaymentId(data.paymentId || null);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Algo deu errado.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  // Compute missing required fields
  const missingFields = FORM_FIELDS.filter((f) => !values[f.name as keyof ContratoAluguelData]).length;

  // ── Payment Success View ──
  if (paymentSuccess) {
    return (
      <main className="mx-auto w-full max-w-[800px] px-5 py-12 sm:py-16">
        <div id="contrato-aluguel-actions" className="rounded-2xl border border-brand-200 bg-white p-6 shadow-lg mb-8 text-center">
          <span className="text-5xl">✅</span>
          <h1 className="mt-4 text-2xl font-bold text-brand-950">
            Pagamento confirmado!
          </h1>
          <p className="mt-3 text-slate-600">
            Seu Contrato de Locação Residencial está pronto. Revise abaixo e
            imprima ou salve como PDF.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-950 px-6 py-3 font-semibold text-white hover:bg-brand-800 transition-colors"
            >
              🖨️ Imprimir Contrato
            </button>
            <a
              href={`/api/contrato-aluguel/get-contract?payment_intent=${paymentId}`}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              📄 Abrir versão para impressão
            </a>
            <button
              onClick={() => {
                setClientSecret(null);
                setPaymentSuccess(false);
                setSubmitted(false);
                setValues(INITIAL_VALUES);
                setPaymentId(null);
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Gerar outro contrato
            </button>
          </div>
          <p className="mt-4 text-xs text-slate-400">
            Você também pode salvar como PDF usando Ctrl+P (ou ⌘+P no Mac) e
            selecionar &ldquo;Salvar como PDF&rdquo; no destino da impressão.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/50 sm:p-8">
          <ContratoAluguelHTML data={values} />
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[600px] px-5 py-12 sm:py-16">
      <link rel="canonical" href="https://resolvekit.com.br/contrato-aluguel" />
      <header className="mb-8 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600 mb-3">
          Contrato de Aluguel
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-brand-950 sm:text-4xl">
          Contrato de Locação Residencial em Minutos
        </h1>
        <p className="mt-4 text-lg text-slate-600">
          Gere um contrato de aluguel personalizado, com cláusulas completas e
          baseado na Lei do Inquilinato.{" "}
          <span className="font-semibold text-brand-950">R$49,90.</span>
        </p>
        <div className="mt-5 flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-600 shadow-sm">
            ⚡ Contrato gerado em minutos
          </span>
        </div>
      </header>

      {/* ── Formulário ou Checkout ── */}
      {clientSecret ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/50 ring-1 ring-slate-900/5 sm:p-8">
          <h2 className="text-lg font-semibold text-brand-950 mb-4">
            Pagamento — Contrato de Locação Residencial
          </h2>
          <EmbeddedCheckout
            clientSecret={clientSecret}
            productLabel="Contrato de Locação Residencial"
            amount={4990}
            consentLabel={CONSENT}
            onSuccess={() => setPaymentSuccess(true)}
            onCancel={() => setClientSecret(null)}
          />
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/50 ring-1 ring-slate-900/5 sm:p-8"
        >
          {/* Disclaimer */}
          <div className="mb-6 flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <span className="mt-0.5 shrink-0 text-lg leading-none" aria-hidden>
              ⚠️
            </span>
            <div>
              <p className="font-semibold">Aviso importante</p>
              <p className="mt-1 leading-relaxed">
                O Contrato de Aluguel gera{" "}
                <strong>modelos de documentos</strong> baseados na Lei do
                Inquilinato (Lei nº 8.245/91) e no Código Civil Brasileiro. Não
                constitui assessoria jurídica e não cria relação
                advogado-cliente. Para situações complexas ou valores elevados,
                consulte um advogado.
              </p>
            </div>
          </div>

          {/* Form fields by section */}
          <div className="flex flex-col gap-6">
            {SECTION_ORDER.map((section) => {
              const sectionFields = FORM_FIELDS.filter((f) => f.section === section);
              return (
                <fieldset key={section} className="border-t border-slate-200 pt-5 first:border-t-0 first:pt-0">
                  <legend className="text-sm font-semibold uppercase tracking-wide text-brand-600 mb-3">
                    {section}
                  </legend>
                  <div className="flex flex-col gap-4">
                    {sectionFields.map((field) => {
                      const name = field.name as keyof ContratoAluguelData;
                      const isSelect = "type" in field && field.type === "select";
                      const isTextarea = "textarea" in field && field.textarea;

                      if (isSelect) {
                        return (
                          <div key={field.name} className="flex flex-col gap-1.5">
                            <label
                              htmlFor={field.name}
                              className="text-sm font-medium text-slate-700"
                            >
                              {field.label}
                            </label>
                            <select
                              id={field.name}
                              name={field.name}
                              value={values[name] as string}
                              onChange={(e) => update(field.name, e.target.value)}
                              disabled={loading}
                              className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-slate-900 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/30 disabled:opacity-60"
                            >
                              {field.options.map((opt) => (
                                <option key={opt} value={opt}>
                                  {field.name === "imovelTipo"
                                    ? TIPO_IMOVEL_LABELS[opt] || opt
                                    : field.name === "garantia"
                                      ? opt === "fiador"
                                        ? "Fiador"
                                        : opt === "caucao"
                                          ? "Caução (3 meses de aluguel)"
                                          : "Seguro Fiança"
                                      : field.name === "indiceReajuste"
                                        ? opt === "IGPM"
                                          ? "IGP-M (FGV)"
                                          : "IPCA (IBGE)"
                                        : field.name === "vencimentoDia"
                                          ? `Dia ${opt}`
                                          : field.name === "prazoMeses"
                                            ? `${opt} meses`
                                            : field.name === "multaAtraso"
                                              ? `${opt}%`
                                              : opt}
                                </option>
                              ))}
                            </select>
                          </div>
                        );
                      }

                      if (isTextarea) {
                        return (
                          <div key={field.name} className="flex flex-col gap-1.5">
                            <label
                              htmlFor={field.name}
                              className="text-sm font-medium text-slate-700"
                            >
                              {field.label}
                            </label>
                            <textarea
                              id={field.name}
                              name={field.name}
                              value={values[name] as string}
                              placeholder={"placeholder" in field ? field.placeholder : ""}
                              onChange={(e) => update(field.name, e.target.value)}
                              required
                              disabled={loading}
                              rows={3}
                              className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/30 disabled:opacity-60 resize-none"
                            />
                          </div>
                        );
                      }

                      return (
                        <div key={field.name} className="flex flex-col gap-1.5">
                          <label
                            htmlFor={field.name}
                            className="text-sm font-medium text-slate-700"
                          >
                            {field.label}
                          </label>
                          <input
                            id={field.name}
                            name={field.name}
                            type="text"
                            value={values[name] as string}
                            placeholder={"placeholder" in field ? field.placeholder : ""}
                            onChange={(e) => update(field.name, e.target.value)}
                            required
                            disabled={loading}
                            className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/30 disabled:opacity-60"
                          />
                        </div>
                      );
                    })}
                  </div>
                </fieldset>
              );
            })}
          </div>

          {/* Email para receber o documento por e-mail */}
          <div className="mt-6 flex flex-col gap-1.5">
            <label
              htmlFor="email"
              className="text-sm font-medium text-slate-700"
            >
              Seu email para receber o documento
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={email}
              placeholder="voce@email.com"
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
              className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/30 disabled:opacity-60"
            />
          </div>

          {error && (
            <p className="mt-5 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </p>
          )}

          {/* Consent checkbox */}
          <label className="mt-5 flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 cursor-pointer hover:border-slate-300 transition-colors">
            <input
              type="checkbox"
              checked={agreedToDisclaimer}
              onChange={(e) => setAgreedToDisclaimer(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            <span className="text-sm text-slate-600 leading-relaxed">
              Li e aceito os{" "}
              <a
                href="/termos"
                target="_blank"
                className="font-medium text-brand-600 underline hover:text-brand-800"
              >
                Termos de Serviço
              </a>
              . Entendo que o Contrato de Aluguel gera{" "}
              <strong>modelos de documentos</strong> e não constitui assessoria
              jurídica. Nenhuma relação advogado-cliente é criada.
            </span>
          </label>

          <button
            type="submit"
            disabled={loading || !agreedToDisclaimer || (submitted && missingFields > 0)}
            className="mt-5 flex w-full items-center justify-center rounded-lg bg-brand-950 px-4 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-brand-800 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-brand-500/40 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading
              ? "Iniciando pagamento…"
              : "Gerar Contrato — R$49,90"}
          </button>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
            <span aria-hidden>🔒</span>
            Pagamento seguro via Stripe. Seu contrato é gerado instantaneamente após a
            confirmação.
          </p>
        </form>
      )}

      {/* ── Como funciona ── */}
      <section className="mt-14">
        <h2 className="text-center text-xl font-semibold text-brand-950">
          Como funciona
        </h2>
        <ol className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {PASSOS.map((step, i) => (
            <li
              key={step.title}
              className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-2xl">
                <span aria-hidden>{step.icon}</span>
              </div>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-brand-600">
                Passo {i + 1}
              </p>
              <h3 className="mt-1 text-base font-semibold text-brand-950">
                {step.title}
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── FAQ ── */}
      <section className="mt-14">
        <h2 className="text-center text-xl font-semibold text-brand-950">
          Perguntas frequentes
        </h2>
        <div className="mt-6 space-y-3">
          {[
            {
              q: "O contrato é juridicamente válido?",
              a: "Sim. Nosso modelo segue a Lei do Inquilinato (Lei nº 8.245/91) e o Código Civil Brasileiro. O contrato pode ser registrado em cartório para maior segurança jurídica.",
            },
            {
              q: "Preciso de advogado para usar este contrato?",
              a: "O modelo segue a Lei do Inquilinato (Lei nº 8.245/91) e o Código Civil Brasileiro. No entanto, recomendamos que as partes consultem um profissional do direito para revisar o documento antes da assinatura, especialmente em casos envolvendo valores elevados ou condições atípicas.",
            },
            {
              q: "Posso editar o contrato depois de gerado?",
              a: "Após a confirmação do pagamento, o contrato é exibido na tela para impressão. Caso precise de alterações, você pode gerar um novo contrato realizando uma nova compra.",
            },
            {
              q: "O pagamento é seguro?",
              a: "Sim! Todo o processamento de pagamento é feito pelo Stripe, uma das maiores plataformas de pagamento do mundo, com criptografia de ponta a ponta. Não armazenamos dados do seu cartão.",
            },
            {
              q: "Quanto tempo leva para receber o contrato?",
              a: "Imediatamente após a confirmação do pagamento, o contrato é exibido na tela. Você pode imprimir ou salvar como PDF na hora.",
            },
          ].map((faq) => (
            <details
              key={faq.q}
              className="group bg-white rounded-lg border border-brand-900/10 open:border-brand-600/40 transition-colors"
            >
              <summary className="cursor-pointer list-none px-5 py-4 font-semibold text-slate-800 flex justify-between items-center gap-4">
                {faq.q}
                <span
                  className="text-brand-600 transition-transform group-open:rotate-45 text-xl leading-none"
                  aria-hidden="true"
                >
                  +
                </span>
              </summary>
              <p className="px-5 pb-5 text-[15px] leading-relaxed text-slate-600">
                {faq.a}
              </p>
            </details>
          ))}
        </div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: [
                {
                  "@type": "Question",
                  name: "O contrato de aluguel é juridicamente válido?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Sim. Nosso modelo segue a Lei do Inquilinato (Lei nº 8.245/91) e o Código Civil Brasileiro. O contrato pode ser registrado em cartório para maior segurança jurídica.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Preciso de advogado para usar o contrato de aluguel?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "O modelo segue a Lei do Inquilinato (Lei nº 8.245/91) e o Código Civil Brasileiro. Recomendamos que as partes consultem um profissional do direito para revisar o documento antes da assinatura, especialmente em casos envolvendo valores elevados ou condições atípicas.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Posso editar o contrato de aluguel depois de gerado?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Após a confirmação do pagamento, o contrato é exibido na tela para impressão. Caso precise de alterações, você pode gerar um novo contrato realizando uma nova compra.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Meu pagamento está seguro?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Sim. Todos os pagamentos são processados pelo Stripe, um provedor com certificação PCI-DSS Nível 1. Não armazenamos dados do seu cartão.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Quanto tempo leva para receber o contrato de aluguel?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Imediatamente após a confirmação do pagamento, o contrato é exibido na tela. Você pode imprimir ou salvar como PDF na hora.",
                  },
                },
              ],
            }),
          }}
        />
      </section>
    </main>
  );
}
