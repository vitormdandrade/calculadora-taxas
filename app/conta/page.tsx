"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  getBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase-client";

type Purchase = {
  id: string;
  payment_intent_id: string;
  user_id: string | null;
  email: string;
  product: string;
  amount_cents: number | null;
  created_at: string;
};

type Notice = { type: "success" | "error"; text: string } | null;

const PRODUCT_NAMES: Record<string, string> = {
  cobranca: "Carta de Cobrança",
  "contrato-freela": "Contrato de Prestação de Serviço",
  "contrato-aluguel": "Contrato de Locação Residencial",
  "rescisao-pdf": "Relatório PDF — Rescisão Trabalhista",
  "modo-pro": "ResolveKit Pro",
  "resolvekit-pro": "ResolveKit Pro",
};

/** Same URL mapping as the webhook (app/api/webhook/route.ts). */
function deliverableLink(product: string, paymentIntentId: string): string | null {
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "https://resolvekit.com.br";
  switch (product) {
    case "cobranca":
      return `${origin}/api/cobranca/get-letter?payment_intent=${paymentIntentId}`;
    case "contrato-freela":
      return `${origin}/api/contrato-freela/get-contract?payment_intent=${paymentIntentId}`;
    case "contrato-aluguel":
      return `${origin}/api/contrato-aluguel/get-contract?payment_intent=${paymentIntentId}`;
    case "rescisao-pdf":
      return `${origin}/api/rescisao/get-report?payment_intent=${paymentIntentId}`;
    case "modo-pro":
    case "resolvekit-pro":
      // Pro access is verified from the Checkout Session id, so only rows that
      // stored a session id can hand back a working link. Legacy rows saved the
      // PaymentIntent id (embedded checkout) and have no recoverable link here.
      return paymentIntentId.startsWith("cs_")
        ? `${origin}/pro?session_id=${encodeURIComponent(paymentIntentId)}`
        : null;
    default:
      return null;
  }
}

function formatBRL(cents: number | null): string {
  if (cents === null || cents === undefined) return "—";
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function authErrorMessage(msg: string): string {
  const map: Record<string, string> = {
    "Invalid login credentials": "E-mail ou senha incorretos.",
    "Email not confirmed": "E-mail não confirmado. Verifique sua caixa de entrada.",
    "User already registered": "Este e-mail já está cadastrado. Tente entrar.",
    "Password should be at least 6 characters":
      "A senha deve ter pelo menos 6 caracteres.",
    "Signups not allowed for this instance": "Cadastro indisponível no momento.",
  };
  return map[msg] ?? msg;
}

export default function ContaPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [mode, setMode] = useState<"entrar" | "criar">("entrar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [purchasesLoading, setPurchasesLoading] = useState(false);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [notice, setNotice] = useState<Notice>(null);

  const loadPurchases = useCallback(async (s: Session) => {
    setPurchasesLoading(true);
    setNotice(null);
    try {
      // 1) Best-effort: link orphan purchases (guest checkout) by e-mail.
      try {
        const res = await fetch("/api/conta/claim", {
          method: "POST",
          headers: { Authorization: `Bearer ${s.access_token}` },
        });
        if (res.ok) {
          const data = await res.json();
          if (data.claimed > 0) {
            setNotice({
              type: "success",
              text: `${data.claimed} compra${
                data.claimed > 1 ? "s" : ""
              } anterior(es) vinculada${data.claimed > 1 ? "s" : ""} à sua conta.`,
            });
          }
        }
      } catch {
        // claim is best-effort — never blocks the listing
      }

      // 2) List visible purchases (RLS mirrors this filter).
      const emailAddr = s.user.email;
      const filter = emailAddr
        ? `user_id.eq.${s.user.id},and(user_id.is.null,email.eq.${emailAddr})`
        : `user_id.eq.${s.user.id}`;

      const { data, error } = await getBrowserClient()
        .from("purchases")
        .select("*")
        .or(filter)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setPurchases((data as Purchase[] | null) ?? []);
    } catch (err) {
      console.error("[conta] failed to load purchases", err);
      setNotice({
        type: "error",
        text: "Não foi possível carregar suas compras. Tente novamente.",
      });
    } finally {
      setPurchasesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let active = true;
    const supabase = getBrowserClient();

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      if (data.session) void loadPurchases(data.session);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      if (!active) return;
      setSession(next);
      if (next) void loadPurchases(next);
      else setPurchases([]);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [loadPurchases]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setNotice(null);
    try {
      const supabase = getBrowserClient();
      if (mode === "entrar") {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) {
          setNotice({ type: "error", text: authErrorMessage(error.message) });
          return;
        }
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) {
          setNotice({ type: "error", text: authErrorMessage(error.message) });
          return;
        }
        if (!data.session) {
          setNotice({
            type: "success",
            text: "Conta criada! Confirme seu e-mail para entrar.",
          });
        }
      }
    } catch {
      setNotice({ type: "error", text: "Erro de conexão. Tente novamente." });
    } finally {
      setLoading(false);
    }
  }

  async function handleMagicLink() {
    if (!email) {
      setNotice({ type: "error", text: "Digite seu e-mail primeiro." });
      return;
    }
    setLoading(true);
    setNotice(null);
    try {
      const { error } = await getBrowserClient().auth.signInWithOtp({ email });
      if (error) {
        setNotice({ type: "error", text: authErrorMessage(error.message) });
      } else {
        setNotice({
          type: "success",
          text: "Link mágico enviado! Confira seu e-mail para entrar.",
        });
      }
    } catch {
      setNotice({ type: "error", text: "Erro de conexão. Tente novamente." });
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    await getBrowserClient().auth.signOut();
  }

  if (!isSupabaseConfigured()) {
    return (
      <section className="max-w-3xl mx-auto px-5 sm:px-8 pt-12 sm:pt-20 pb-20">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600 mb-3">
          Minha conta
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-950 leading-[1.1]">
          Minhas compras
        </h1>
        <p className="mt-4 text-ink-soft">
          Indisponível no momento. Tente novamente mais tarde.
        </p>
      </section>
    );
  }

  return (
    <section className="max-w-3xl mx-auto px-5 sm:px-8 pt-12 sm:pt-20 pb-20">
      <link rel="canonical" href="https://resolvekit.com.br/conta" />
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600 mb-3">
        Minha conta
      </p>
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-950 leading-[1.1]">
        {session ? "Minhas compras" : "Acesse sua conta"}
      </h1>
      <p className="mt-3 text-ink-soft leading-relaxed">
        {session
          ? "Seus documentos e compras ficam salvos aqui para sempre."
          : "Entre ou crie uma conta para acessar seus documentos a qualquer momento. Compras feitas sem conta aparecem automaticamente aqui ao entrar com o mesmo e-mail."}
      </p>

      {notice && (
        <div
          className={`mt-6 rounded-lg border px-4 py-3 text-sm ${
            notice.type === "success"
              ? "border-brand-600/30 bg-brand-50 text-brand-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {notice.text}
        </div>
      )}

      {session ? (
        <div className="mt-8">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-brand-900/10 bg-white p-5">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">
                Conectado como
              </p>
              <p className="mt-1 truncate font-medium text-brand-950">
                {session.user.email}
              </p>
            </div>
            <button
              onClick={handleSignOut}
              className="shrink-0 rounded-lg border border-brand-900/10 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50 transition-colors"
            >
              Sair
            </button>
          </div>

          <h2 className="mt-8 text-lg font-bold text-brand-950">Compras</h2>

          {purchasesLoading ? (
            <p className="mt-3 text-sm text-ink-faint">Carregando suas compras…</p>
          ) : purchases.length === 0 ? (
            <div className="mt-3 rounded-xl border border-dashed border-brand-900/20 bg-white/60 p-8 text-center">
              <p className="text-sm text-ink-soft">
                Você ainda não tem compras registradas.
              </p>
              <p className="mt-1 text-sm text-ink-faint">
                Quando você comprar um documento, ele aparece aqui.
              </p>
            </div>
          ) : (
            <ul className="mt-3 space-y-3">
              {purchases.map((p) => {
                const link = deliverableLink(p.product, p.payment_intent_id);
                return (
                  <li
                    key={p.id}
                    className="flex flex-col gap-3 rounded-xl border border-brand-900/10 bg-white p-5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-grow">
                      <p className="font-semibold text-brand-950">
                        {PRODUCT_NAMES[p.product] ?? p.product}
                      </p>
                      <p className="mt-0.5 text-sm text-ink-faint">
                        {formatDate(p.created_at)} · {formatBRL(p.amount_cents)}
                      </p>
                    </div>
                    {link ? (
                      <a
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center justify-center rounded-lg bg-brand-950 px-4 py-2 text-sm font-semibold text-white no-underline hover:bg-brand-800 transition-colors"
                      >
                        Acessar
                      </a>
                    ) : (
                      <span className="inline-flex shrink-0 items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                        Enviado por e-mail
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : (
        <div className="mt-8">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
            {(["entrar", "criar"] as const).map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m);
                  setNotice(null);
                }}
                className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                  mode === m
                    ? "bg-white text-brand-950 shadow-sm"
                    : "text-ink-faint hover:text-brand-700"
                }`}
              >
                {m === "entrar" ? "Entrar" : "Criar conta"}
              </button>
            ))}
          </div>

          <form
            onSubmit={handleSubmit}
            className="mt-6 space-y-4 rounded-xl border border-brand-900/10 bg-white p-6"
          >
            <div>
              <label
                htmlFor="conta-email"
                className="mb-1.5 block text-sm font-medium text-brand-950"
              >
                E-mail
              </label>
              <input
                id="conta-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@exemplo.com"
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-brand-950 placeholder:text-ink-faint focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/40"
              />
            </div>
            <div>
              <label
                htmlFor="conta-password"
                className="mb-1.5 block text-sm font-medium text-brand-950"
              >
                Senha
              </label>
              <input
                id="conta-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-brand-950 placeholder:text-ink-faint focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/40"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-brand-950 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-800 disabled:opacity-60"
            >
              {loading ? "Aguarde…" : mode === "entrar" ? "Entrar" : "Criar conta"}
            </button>
            {mode === "entrar" && (
              <button
                type="button"
                onClick={handleMagicLink}
                disabled={loading}
                className="w-full rounded-lg border border-brand-900/10 px-4 py-3 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50 disabled:opacity-60"
              >
                Enviar link mágico por e-mail
              </button>
            )}
          </form>

          <p className="mt-4 text-xs leading-relaxed text-ink-faint">
            Ao criar uma conta, você concorda com os{" "}
            <a
              href="/termos"
              className="text-brand-600 underline underline-offset-2"
            >
              Termos de Serviço
            </a>
            .
          </p>
        </div>
      )}
    </section>
  );
}
