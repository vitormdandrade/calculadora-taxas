"use client";

import { useState, useEffect } from "react";
import type { CnpjData } from "@/lib/cnpj";
import { getStatusLabel, getPorteLabel } from "@/lib/cnpj";
import CnpjForm from "@/components/CnpjForm";

export default function ConsultaPage({
  params,
}: {
  params: Promise<{ cnpj: string }>;
}) {
  const [cnpj, setCnpj] = useState("");
  const [data, setData] = useState<CnpjData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    params.then((p) => setCnpj(p.cnpj));
  }, [params]);

  useEffect(() => {
    if (!cnpj) return;
    setLoading(true);
    setError("");
    fetch(`/api/cnpj/${cnpj}`)
      .then((res) => {
        if (!res.ok) return res.json().then((d) => Promise.reject(d.error || "Erro"));
        return res.json();
      })
      .then((d) => setData(d))
      .catch((e) => setError(typeof e === "string" ? e : "Erro ao carregar dados."))
      .finally(() => setLoading(false));
  }, [cnpj]);

  const status = data ? getStatusLabel(data.situacao_cadastral) : null;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
          <p className="mt-4 text-ink-soft">Consultando CNPJ...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
          <p className="text-lg font-semibold text-red-700">{error}</p>
          <div className="mt-6 max-w-sm mx-auto">
            <CnpjForm compact />
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const formatDate = (d: string) => {
    if (!d) return "—";
    const [y, m, day] = d.split("-");
    return `${day}/${m}/${y}`;
  };

  const formatCnpj = (c: string) => {
    const d = c.replace(/\D/g, "");
    return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12, 14)}`;
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-2xl font-bold text-brand-950 sm:text-3xl">
            {data.razao_social}
          </h1>
          {status && (
            <span
              className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${status.color}`}
            >
              {status.label}
            </span>
          )}
        </div>
        {data.nome_fantasia && (
          <p className="mt-1 text-lg text-ink-soft">{data.nome_fantasia}</p>
        )}
        <p className="mt-1 text-sm text-ink-faint">
          CNPJ {formatCnpj(data.cnpj)}
        </p>
      </div>

      {/* Free preview - basic data */}
      <div className="rounded-xl border border-brand-900/10 bg-white p-6">
        <h2 className="text-lg font-semibold text-brand-950">
          Resumo Gratuito
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">
              Abertura
            </p>
            <p className="mt-1 text-sm text-brand-950">
              {formatDate(data.data_inicio_atividade)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">
              Porte
            </p>
            <p className="mt-1 text-sm text-brand-950">
              {getPorteLabel(data.porte)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">
              CNAE Principal
            </p>
            <p className="mt-1 text-sm text-brand-950">
              {data.cnae_fiscal_descricao}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">
              Natureza Jurídica
            </p>
            <p className="mt-1 text-sm text-brand-950">
              {data.natureza_juridica}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">
              Capital Social
            </p>
            <p className="mt-1 text-sm text-brand-950">
              R$ {data.capital_social?.toLocaleString("pt-BR") || "0"}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">
              Simples Nacional
            </p>
            <p className="mt-1 text-sm text-brand-950">
              {data.opcao_pelo_simples ? "Sim" : "Não"}
              {data.opcao_pelo_mei ? " (MEI)" : ""}
            </p>
          </div>
        </div>

        <div className="mt-4">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">
            Endereço
          </p>
          <p className="mt-1 text-sm text-brand-950">
            {[
              data.logradouro,
              data.numero,
              data.complemento,
              data.bairro,
              `${data.municipio} — ${data.uf}`,
              data.cep,
            ]
              .filter(Boolean)
              .join(", ")}
          </p>
        </div>
      </div>

      {/* Quadro Societário (QSA) — dados oficiais da Receita Federal via Brasil API */}
      {data.qsa && data.qsa.length > 0 && (
        <div className="mt-8 rounded-xl border border-brand-900/10 bg-white p-6">
          <h2 className="text-lg font-semibold text-brand-950">
            👥 Quadro Societário (QSA)
          </h2>
          <div className="mt-4 space-y-3">
            {data.qsa.map((socio, i) => (
              <div
                key={i}
                className="rounded-lg bg-brand-50 p-4 border border-brand-900/5"
              >
                <p className="text-sm font-semibold text-brand-950">
                  {socio.nome_socio}
                </p>
                <p className="text-xs text-ink-faint mt-0.5">
                  {socio.qualificacao_socio}
                </p>
                {socio.nome_representante_legal && (
                  <p className="text-xs text-ink-faint mt-0.5">
                    Rep. Legal: {socio.nome_representante_legal}
                  </p>
                )}
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-xs text-ink-faint">
                    {socio.faixa_etaria}
                  </span>
                  {socio.pais_origem && (
                    <span className="text-xs text-ink-faint">
                      • {socio.pais_origem}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Another CnpjForm at bottom */}
      <div className="mt-12 border-t border-brand-900/10 pt-8">
        <h3 className="text-center text-sm font-medium text-ink-faint mb-4">
          Consultar outro CNPJ
        </h3>
        <div className="max-w-sm mx-auto">
          <CnpjForm compact />
        </div>
      </div>
    </div>
  );
}
