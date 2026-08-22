"use client";

import { useState, useRef, useEffect } from "react";
import {
  TEMPLATE_LIST,
  type TemplateConfig,
} from "@/lib/cobranca-templates";
import EmbeddedCheckout from "@/components/EmbeddedCheckout";

const PASSOS = [
  {
    icon: "📝",
    title: "Preencha os dados",
    body: "Informe seus dados, os dados do devedor e a situação. Leva cerca de um minuto.",
  },
  {
    icon: "🔒",
    title: "Pague com segurança",
    body: "Pagamento único de R$49,90 via Stripe. Sem assinatura, sem cadastro, sem surpresas.",
  },
  {
    icon: "📄",
    title: "Baixe sua carta",
    body: "Receba uma carta formal pronta para enviar. Salve como PDF e envie por e-mail ou correios.",
  },
];

const CONSENT =
  "Li e aceito os Termos de Serviço. Entendo que a Carta de Cobrança gera modelos de documentos e não constitui assessoria jurídica. Nenhuma relação advogado-cliente é criada.";

export default function CobrancaPage() {
  const [template, setTemplate] = useState<TemplateConfig>(TEMPLATE_LIST[0]);
  const [values, setValues] = useState<Record<string, string>>({});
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

  function selectTemplate(t: TemplateConfig) {
    setTemplate(t);
    setValues({});
    setError(null);
    setClientSecret(null);
    setPaymentSuccess(false);
    setSubmitted(false);
    formStarted.current = false;
  }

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
          product: "cobranca",
          embedded: true,
          template: template.id,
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

  const missingFields = template.fields
    .filter((f) => !values[f.name])
    .length;

  if (paymentSuccess) {
    return (
      <main className="mx-auto w-full max-w-[640px] px-5 py-16 text-center">
        <div className="rounded-2xl border border-brand-200 bg-white p-8 shadow-lg">
          <span className="text-5xl">✅</span>
          <h1 className="mt-4 text-2xl font-bold text-brand-950">
            Pagamento confirmado!
          </h1>
          <p className="mt-3 text-slate-600">
            Sua {template.name.toLowerCase()} está pronta. Clique abaixo para
            visualizar e baixar.
          </p>
          <a
            href={`/api/cobranca/get-letter?payment_intent=${paymentId}`}
            target="_blank"
            rel="noopener"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand-950 px-6 py-3 font-semibold text-white hover:bg-brand-800 transition-colors"
          >
            📄 Abrir {template.name}
          </a>
          <p className="mt-4 text-xs text-slate-400">
            Você também pode salvar como PDF usando Ctrl+P (ou ⌘+P no Mac) na
            página da carta.
          </p>
          <button
            onClick={() => {
              setClientSecret(null);
              setPaymentSuccess(false);
              setSubmitted(false);
              setValues({});
              setPaymentId(null);
            }}
            className="mt-4 text-sm text-brand-700 underline hover:text-brand-900"
          >
            Gerar outra carta
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[600px] px-5 py-12 sm:py-16">
      <link rel="canonical" href="https://resolvekit.com.br/cobranca" />
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-brand-950 sm:text-4xl">
          {template.heading}
        </h1>
        <p className="mt-4 text-lg text-slate-600">
          {template.subheading}{" "}
          <span className="font-semibold text-brand-950">R$49,90.</span>
        </p>
        <div className="mt-5 flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-600 shadow-sm">
            ⚡ Carta gerada em segundos
          </span>
        </div>
      </header>

      {/* ── Seletor de Template ── */}
      <div className="mb-8">
        <p className="mb-3 text-sm font-medium text-slate-500">
          Escolha o tipo de documento:
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {TEMPLATE_LIST.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => selectTemplate(t)}
              className={`flex flex-col items-center rounded-xl border p-3 text-center transition ${
                template.id === t.id
                  ? "border-brand-500 bg-brand-50 ring-2 ring-brand-500/30"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <span className="text-2xl">{t.icon}</span>
              <span className="mt-1 text-xs font-semibold text-slate-800">
                {t.name}
              </span>
              <span className="mt-0.5 text-[10px] text-slate-500 leading-tight">
                {t.description}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Formulário ou Checkout ── */}
      {clientSecret ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/50 ring-1 ring-slate-900/5 sm:p-8">
          <h2 className="text-lg font-semibold text-brand-950 mb-4">
            Pagamento — {template.productName}
          </h2>
          <EmbeddedCheckout
            clientSecret={clientSecret}
            productLabel={template.productName}
            amount={template.priceCents}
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
                A Carta de Cobrança gera{" "}
                <strong>modelos de documentos</strong> baseados nas informações
                fornecidas por você. Não constitui assessoria jurídica e não
                cria relação advogado-cliente. Para situações complexas ou
                valores elevados, consulte um advogado.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-5">
            {template.fields.map((field) => (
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
                  type={field.type ?? "text"}
                  value={values[field.name] || ""}
                  placeholder={field.placeholder}
                  onChange={(e) => update(field.name, e.target.value)}
                  required
                  disabled={loading}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/30 disabled:opacity-60"
                />
              </div>
            ))}

            {/* Email para receber o documento por e-mail */}
            <div className="flex flex-col gap-1.5">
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
              . Entendo que a Carta de Cobrança gera{" "}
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
              : `Gerar ${template.name} — R$49,90`}
          </button>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
            <span aria-hidden>🔒</span>
            Pagamento seguro via Stripe. Sua carta é gerada instantaneamente após a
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: [
                {
                  "@type": "Question",
                  name: "O que é uma carta de cobrança e quando devo enviar?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "A carta de cobrança é um documento formal que notifica o devedor sobre um valor pendente e solicita o pagamento. Você deve enviar quando um cliente não pagou após tentativas de contato.",
                  },
                },
                {
                  "@type": "Question",
                  name: "A carta de cobrança tem validade jurídica?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Sim. A carta de cobrança é um documento formal que constitui o devedor em mora e serve como prova de tentativa de cobrança extrajudicial. Este site gera modelos de documentos — não substitui a consulta com um advogado.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Preciso de advogado para enviar uma carta de cobrança?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Uma carta de cobrança extrajudicial pode ser enviada por qualquer pessoa. No entanto, para valores elevados ou casos complexos, é recomendável consultar um advogado. Este site fornece modelos, não assessoria jurídica.",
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
              ],
            }),
          }}
        />
      </section>
    </main>
  );
}
