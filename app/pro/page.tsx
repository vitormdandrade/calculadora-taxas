import type { Metadata } from "next";
import ProTools from "@/components/ProTools";
import { isSessionPaid } from "@/lib/pro";

export const metadata: Metadata = {
  title: "ResolveKit Pro — Calculadora de Taxas",
  robots: { index: false },
};

export default async function ProPage({
  searchParams,
}: {
  searchParams: { session_id?: string };
}) {
  const paid = await isSessionPaid(searchParams.session_id);

  if (!paid) {
    return (
      <div className="max-w-xl mx-auto px-5 sm:px-8 py-20 text-center">
        <p className="text-5xl mb-6" aria-hidden="true">
          🔒
        </p>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-brand-950 mb-3">
          ResolveKit Pro
        </h1>
        <p className="text-ink-soft leading-relaxed mb-8">
          Esta área é liberada para assinantes ativos do ResolveKit Pro
          (R$19,90/mês ou R$149,90/ano). Se você já assinou, use o link que
          enviamos por e-mail ou abra Minhas compras — o acesso é o mesmo e não
          expira enquanto a assinatura estiver ativa.
        </p>
        <a
          href="/planos"
          className="inline-block rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-bold px-8 py-3.5 no-underline transition-colors"
        >
          Ver os planos
        </a>
        <p className="mt-6 text-sm">
          <a
            href="/conta"
            className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-900"
          >
            Já assinei — recuperar meu acesso
          </a>
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-12">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600 mb-2">
        ResolveKit Pro
      </p>
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-950 mb-10">
        Seu catálogo, todas as plataformas.
      </h1>
      <ProTools />
    </div>
  );
}
