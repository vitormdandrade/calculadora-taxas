"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";

function formatCnpj(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 14);
  let formatted = "";
  for (let i = 0; i < digits.length; i++) {
    if (i === 2 || i === 5) formatted += ".";
    if (i === 8) formatted += "/";
    if (i === 12) formatted += "-";
    formatted += digits[i];
  }
  return formatted;
}

export default function CnpjForm({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [cnpj, setCnpj] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError("");

      const clean = cnpj.replace(/\D/g, "");
      if (clean.length !== 14) {
        setError("CNPJ deve ter 14 dígitos.");
        return;
      }

      setLoading(true);
      try {
        // Quick validation: check if CNPJ exists via our API
        const res = await fetch(`/api/cnpj/${clean}`);
        if (!res.ok) {
          const data = await res.json();
          setError(data.error || "CNPJ não encontrado.");
          setLoading(false);
          return;
        }
        router.push(`/cnpj/consulta/${clean}`);
      } catch {
        setError("Erro ao consultar CNPJ. Tente novamente.");
      } finally {
        setLoading(false);
      }
    },
    [cnpj, router],
  );

  return (
    <form onSubmit={handleSubmit} className={`${compact ? "flex flex-col gap-3" : "flex flex-col gap-4"}`}>
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            value={cnpj}
            onChange={(e) => setCnpj(formatCnpj(e.target.value))}
            placeholder="00.000.000/0000-00"
            className={`w-full rounded-lg border border-brand-900/20 bg-white px-4 py-3 text-brand-950 placeholder-brand-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20 ${
              compact ? "text-sm" : "text-base"
            }`}
            maxLength={18}
            autoComplete="off"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className={`rounded-lg bg-brand-950 font-semibold text-white transition-colors hover:bg-brand-800 disabled:opacity-50 ${
            compact ? "px-6 py-3 text-sm" : "px-8 py-3 text-base"
          }`}
        >
          {loading ? "Consultando..." : "Consultar"}
        </button>
      </div>
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">
          {error}
        </p>
      )}
    </form>
  );
}
