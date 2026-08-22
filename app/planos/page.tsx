import type { Metadata } from "next";
import PlanosPage from "@/components/PlanosPage";

export const metadata: Metadata = {
  title: "Planos Pro — Calculadora de Taxas de Marketplace | ResolveKit",
  description:
    "Modo Pro da Calculadora de Taxas: cálculo em lote via CSV, comparação entre Shopee, Mercado Livre, Amazon e Magalu, planilha de análise e ponto de equilíbrio. A partir de R$39,90.",
  alternates: { canonical: "/planos" },
  openGraph: {
    title: "Planos Pro — Calculadora de Taxas de Marketplace | ResolveKit",
    description:
      "Cálculo em lote, comparação entre marketplaces e planilha de análise. Assine o Modo Pro.",
    url: "https://resolvekit.com.br/planos",
  },
};

export default function Page() {
  return <PlanosPage />;
}
