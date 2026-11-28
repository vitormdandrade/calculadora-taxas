import type { Metadata } from "next";
import { isSessionPaid } from "@/lib/pro";

export const metadata: Metadata = {
  title: "Pagamento confirmado — ResolveKit Pro",
  robots: { index: false },
};

export default async function SucessoPage({
  searchParams,
}: {
  searchParams: { session_id?: string };
}) {
  const sessionId = searchParams.session_id;
  const paid = await isSessionPaid(sessionId);

  return (
    <div className="max-w-xl mx-auto px-5 sm:px-8 py-20 text-center">
      {paid ? (
        <>
          <p className="text-5xl mb-6" aria-hidden="true">
            ✅
          </p>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-brand-950 mb-3">
            Pagamento confirmado!
          </h1>
          <p className="text-ink-soft leading-relaxed mb-8">
            O ResolveKit Pro está liberado. Também enviamos este link de acesso
            para o seu e-mail, e ele fica salvo em Minhas compras — você não
            depende de guardar esta página.
          </p>
          <a
            href={`/pro?session_id=${encodeURIComponent(sessionId!)}`}
            className="inline-block rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-bold px-8 py-3.5 no-underline transition-colors"
          >
            Abrir o ResolveKit Pro →
          </a>
          <p className="text-xs text-ink-faint mt-6">
            O acesso vale enquanto a assinatura estiver ativa.{" "}
            <a href="/conta" className="font-semibold underline underline-offset-2 hover:text-ink">
              Ver minhas compras
            </a>
          </p>
        </>
      ) : (
        <>
          <p className="text-5xl mb-6" aria-hidden="true">
            ⏳
          </p>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-brand-950 mb-3">
            Não encontramos uma assinatura ativa
          </h1>
          <p className="text-ink-soft leading-relaxed mb-8">
            Se você acabou de pagar, aguarde alguns segundos e recarregue esta
            página. Se a assinatura estiver cancelada ou com pagamento em
            atraso, o acesso fica suspenso até a regularização.
          </p>
          <a
            href="/planos"
            className="inline-block rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-bold px-8 py-3.5 no-underline transition-colors"
          >
            Ver os planos
          </a>
        </>
      )}
    </div>
  );
}
