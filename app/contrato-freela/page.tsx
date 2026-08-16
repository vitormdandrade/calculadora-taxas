"use client";

import { useState, useRef, useEffect } from "react";
import EmbeddedCheckout from "@/components/EmbeddedCheckout";

type FieldType = "text" | "email" | "date" | "number" | "textarea" | "select" | "checkbox";

interface FormField {
  name: string;
  label: string;
  placeholder?: string;
  type: FieldType;
  options?: readonly string[];
  required?: boolean;
  section?: string;
}

const SERVICE_TYPES = [
  "Design gráfico",
  "Desenvolvimento de software",
  "Fotografia",
  "Consultoria",
  "Marketing digital",
  "Aulas particulares",
  "Outros",
] as const;

const PAYMENT_METHODS = [
  "PIX",
  "Transferência bancária",
  "Boleto",
  "Cartão de crédito",
];

const FORM_FIELDS: FormField[] = [
  {
    name: "serviceType",
    label: "Tipo de Serviço",
    type: "select",
    options: SERVICE_TYPES,
    required: true,
    section: "Serviço",
  },
  {
    name: "contractorName",
    label: "Nome do Profissional (Contratado)",
    placeholder: "Seu nome completo ou razão social",
    type: "text",
    required: true,
    section: "Profissional",
  },
  {
    name: "contractorDocument",
    label: "CPF/CNPJ do Profissional",
    placeholder: "000.000.000-00 ou 00.000.000/0001-00",
    type: "text",
    required: true,
    section: "Profissional",
  },
  {
    name: "contractorEmail",
    label: "E-mail do Profissional",
    placeholder: "seu@email.com",
    type: "email",
    required: true,
    section: "Profissional",
  },
  {
    name: "contractorAddress",
    label: "Endereço do Profissional",
    placeholder: "Rua, número, bairro, cidade - UF, CEP",
    type: "text",
    section: "Profissional",
  },
  {
    name: "clientName",
    label: "Nome do Cliente (Contratante)",
    placeholder: "Nome completo ou razão social do cliente",
    type: "text",
    required: true,
    section: "Cliente",
  },
  {
    name: "clientDocument",
    label: "CPF/CNPJ do Cliente",
    placeholder: "000.000.000-00 ou 00.000.000/0001-00",
    type: "text",
    required: true,
    section: "Cliente",
  },
  {
    name: "clientEmail",
    label: "E-mail do Cliente",
    placeholder: "cliente@email.com",
    type: "email",
    required: true,
    section: "Cliente",
  },
  {
    name: "clientAddress",
    label: "Endereço do Cliente",
    placeholder: "Rua, número, bairro, cidade - UF, CEP",
    type: "text",
    section: "Cliente",
  },
  {
    name: "serviceDescription",
    label: "Descrição do Serviço",
    placeholder: "Descreva detalhadamente o serviço a ser prestado...",
    type: "textarea",
    required: true,
    section: "Serviço",
  },
  {
    name: "serviceValue",
    label: "Valor do Serviço (R$)",
    placeholder: "Ex: 1500.00",
    type: "number",
    required: true,
    section: "Serviço",
  },
  {
    name: "deliveryDeadline",
    label: "Prazo de Entrega",
    type: "date",
    section: "Serviço",
  },
  {
    name: "paymentMethod",
    label: "Forma de Pagamento",
    type: "select",
    options: PAYMENT_METHODS,
    section: "Serviço",
  },
  {
    name: "confidentiality",
    label: "Cláusula de Confidencialidade",
    type: "checkbox",
    section: "Cláusulas Adicionais",
  },
  {
    name: "nonCompete",
    label: "Cláusula de Não-Concorrência",
    type: "checkbox",
    section: "Cláusulas Adicionais",
  },
  {
    name: "intellectualProperty",
    label: "Cláusula de Propriedade Intelectual",
    type: "checkbox",
    section: "Cláusulas Adicionais",
  },
];

const PRICE_CENTS = 3990; // R$39,90
const PRICE_LABEL = "R$39,90";

const PASSOS = [
  {
    icon: "📝",
    title: "Preencha os dados",
    body: "Informe seus dados, os dados do cliente e os detalhes do serviço. Leva cerca de dois minutos.",
  },
  {
    icon: "🔒",
    title: "Pague com segurança",
    body: `Pagamento único de ${PRICE_LABEL} via Stripe. Sem assinatura, sem cadastro, sem surpresas.`,
  },
  {
    icon: "📄",
    title: "Baixe seu contrato",
    body: "Receba um contrato profissional pronto para assinar. Salve como PDF e envie para seu cliente.",
  },
];

const CONSENT =
  "Li e aceito os Termos de Serviço. Entendo que o Contrato de Prestação de Serviço gera modelos de documentos e não constitui assessoria jurídica. Nenhuma relação advogado-cliente é criada.";

const CLAUSE_DESCRIPTIONS: Record<string, string> = {
  confidentiality: "Cláusula de sigilo sobre informações compartilhadas durante a prestação do serviço.",
  nonCompete: "Impede que você preste serviços diretamente para clientes do contratante por 6 meses.",
  intellectualProperty: "Define que os direitos sobre o trabalho pertencem ao contratante após pagamento.",
};

function groupBySection(fields: FormField[]): Map<string, FormField[]> {
  const map = new Map<string, FormField[]>();
  for (const f of fields) {
    const section = f.section || "Geral";
    if (!map.has(section)) map.set(section, []);
    map.get(section)!.push(f);
  }
  return map;
}

export default function ContratoFreelaPage() {
  const [values, setValues] = useState<Record<string, string | boolean>>({});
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

  function update(name: string, value: string | boolean) {
    if (!formStarted.current && (typeof value === "string" ? value.length > 0 : true)) {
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
          product: "contrato-freela",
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

  const requiredFields = FORM_FIELDS.filter((f) => f.required);
  const missingFields = requiredFields.filter((f) => !values[f.name]).length;

  // ── Success screen ──
  if (paymentSuccess) {
    return (
      <main className="mx-auto w-full max-w-[640px] px-5 py-16 text-center">
        <div className="rounded-2xl border border-brand-200 bg-white p-8 shadow-lg">
          <span className="text-5xl">✅</span>
          <h1 className="mt-4 text-2xl font-bold text-brand-950">
            Pagamento confirmado!
          </h1>
          <p className="mt-3 text-slate-600">
            Seu contrato de prestação de serviço está pronto. Clique abaixo para
            visualizar e baixar.
          </p>
          <a
            href={`/api/contrato-freela/get-contract?payment_intent=${paymentId}`}
            target="_blank"
            rel="noopener"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand-950 px-6 py-3 font-semibold text-white hover:bg-brand-800 transition-colors"
          >
            📄 Abrir Contrato
          </a>
          <p className="mt-4 text-xs text-slate-400">
            Você também pode salvar como PDF usando Ctrl+P (ou ⌘+P no Mac) na
            página do contrato.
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
            Gerar outro contrato
          </button>
        </div>
      </main>
    );
  }

  // ── Sections for form display ──
  const sections = groupBySection(FORM_FIELDS);
  const sectionOrder = ["Profissional", "Cliente", "Serviço", "Cláusulas Adicionais"];

  return (
    <main className="mx-auto w-full max-w-[600px] px-5 py-12 sm:py-16">
      <link rel="canonical" href="https://resolvekit.com.br/contrato-freela" />
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-brand-950 sm:text-4xl">
          Contrato de Prestação de Serviço
        </h1>
        <p className="mt-4 text-lg text-slate-600">
          Gere um contrato profissional em minutos. Preencha os dados do
          profissional, cliente e serviço.{" "}
          <span className="font-semibold text-brand-950">{PRICE_LABEL}.</span>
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
            Pagamento — Contrato de Prestação de Serviço
          </h2>
          <EmbeddedCheckout
            clientSecret={clientSecret}
            productLabel="Contrato de Prestação de Serviço"
            amount={PRICE_CENTS}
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
          {/* Disclaimer Banner */}
          <div className="mb-6 flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <span className="mt-0.5 shrink-0 text-lg leading-none" aria-hidden>
              ⚠️
            </span>
            <div>
              <p className="font-semibold">Aviso importante</p>
              <p className="mt-1 leading-relaxed">
                O Contrato de Prestação de Serviço gera{" "}
                <strong>modelos de documentos</strong> baseados nas informações
                fornecidas por você. Não constitui assessoria jurídica e não
                cria relação advogado-cliente. Para situações complexas ou
                valores elevados, consulte um advogado.
              </p>
            </div>
          </div>

          {/* Fields by section */}
          {sectionOrder.map((sectionName) => {
            const fields = sections.get(sectionName);
            if (!fields || fields.length === 0) return null;
            // Skip empty sections (checkbox sections can be shown differently)
            const isCheckboxSection = fields.every((f) => f.type === "checkbox");

            return (
              <div key={sectionName} className="mb-6">
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-brand-600">
                  {sectionName}
                </h3>
                <div className="flex flex-col gap-4">
                  {fields.map((field) => {
                    if (field.type === "checkbox") {
                      return (
                        <label
                          key={field.name}
                          className="flex items-start gap-3 rounded-lg border border-slate-200 p-4 hover:bg-slate-50 cursor-pointer transition-colors"
                        >
                          <input
                            type="checkbox"
                            name={field.name}
                            checked={!!values[field.name]}
                            onChange={(e) => update(field.name, e.target.checked)}
                            disabled={loading}
                            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                          />
                          <div>
                            <span className="text-sm font-medium text-slate-800">
                              {field.label}
                            </span>
                            {CLAUSE_DESCRIPTIONS[field.name] && (
                              <p className="text-xs text-slate-500 mt-0.5">
                                {CLAUSE_DESCRIPTIONS[field.name]}
                              </p>
                            )}
                          </div>
                        </label>
                      );
                    }

                    if (field.type === "textarea") {
                      return (
                        <div key={field.name} className="flex flex-col gap-1.5">
                          <label
                            htmlFor={field.name}
                            className="text-sm font-medium text-slate-700"
                          >
                            {field.label}
                            {field.required && (
                              <span className="text-red-500 ml-0.5">*</span>
                            )}
                          </label>
                          <textarea
                            id={field.name}
                            name={field.name}
                            rows={4}
                            value={(values[field.name] as string) || ""}
                            placeholder={field.placeholder}
                            onChange={(e) => update(field.name, e.target.value)}
                            required={field.required}
                            disabled={loading}
                            className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/30 disabled:opacity-60 resize-none"
                          />
                        </div>
                      );
                    }

                    if (field.type === "select") {
                      return (
                        <div key={field.name} className="flex flex-col gap-1.5">
                          <label
                            htmlFor={field.name}
                            className="text-sm font-medium text-slate-700"
                          >
                            {field.label}
                            {field.required && (
                              <span className="text-red-500 ml-0.5">*</span>
                            )}
                          </label>
                          <select
                            id={field.name}
                            name={field.name}
                            value={(values[field.name] as string) || ""}
                            onChange={(e) => update(field.name, e.target.value)}
                            required={field.required}
                            disabled={loading}
                            className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-slate-900 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/30 disabled:opacity-60"
                          >
                            <option value="">
                              {field.name === "serviceType"
                                ? "Selecione o tipo de serviço..."
                                : field.name === "paymentMethod"
                                  ? "Selecione a forma de pagamento..."
                                  : "Selecione..."}
                            </option>
                            {(field.options || []).map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                      );
                    }

                    // Default: text, email, date, number
                    return (
                      <div key={field.name} className="flex flex-col gap-1.5">
                        <label
                          htmlFor={field.name}
                          className="text-sm font-medium text-slate-700"
                        >
                          {field.label}
                          {field.required && (
                            <span className="text-red-500 ml-0.5">*</span>
                          )}
                        </label>
                        <input
                          id={field.name}
                          name={field.name}
                          type={field.type}
                          value={(values[field.name] as string) || ""}
                          placeholder={field.placeholder}
                          onChange={(e) => update(field.name, e.target.value)}
                          required={field.required}
                          disabled={loading}
                          min={field.type === "number" ? "0" : undefined}
                          step={field.type === "number" ? "0.01" : undefined}
                          className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/30 disabled:opacity-60"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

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

          {error && (
            <p className="mt-4 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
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
              . Entendo que o Contrato de Prestação de Serviço gera{" "}
              <strong>modelos de documentos</strong> e não constitui assessoria
              jurídica. Nenhuma relação advogado-cliente é criada.
            </span>
          </label>

          <button
            type="submit"
            disabled={
              loading ||
              !agreedToDisclaimer ||
              (submitted && missingFields > 0)
            }
            className="mt-5 flex w-full items-center justify-center rounded-lg bg-brand-950 px-4 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-brand-800 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-brand-500/40 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading
              ? "Iniciando pagamento…"
              : `Gerar Contrato — ${PRICE_LABEL}`}
          </button>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
            <span aria-hidden>🔒</span>
            Pagamento seguro via Stripe. Seu contrato é gerado instantaneamente
            após a confirmação.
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
                  name: "O contrato gerado tem validade jurídica?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Sim. O contrato é baseado nos artigos 593 a 609 do Código Civil Brasileiro, que regulam a prestação de serviços. Este site gera modelos de documentos — não substitui a consulta com um advogado para casos complexos.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Preciso de advogado para usar o contrato?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Para serviços simples e valores baixos, o modelo atende bem. Para valores elevados ou situações complexas, é recomendável consultar um advogado para revisão. Este site fornece modelos, não assessoria jurídica.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Posso editar o contrato depois de gerado?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Sim! O contrato é gerado em HTML e você pode salvar como PDF. Você também pode copiar o texto para um editor como Word ou Google Docs para fazer ajustes adicionais.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Quais formas de pagamento são aceitas?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Aceitamos cartão de crédito, débito e PIX. Todos os pagamentos são processados pelo Stripe, um provedor com certificação PCI-DSS Nível 1. Não armazenamos dados do seu cartão.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Meu pagamento está seguro?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Sim. Todos os pagamentos são processados pelo Stripe. Não armazenamos dados do seu cartão e utilizamos criptografia de ponta a ponta.",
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
