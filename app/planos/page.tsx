import type { Metadata } from "next";
import PlanosPage from "@/components/PlanosPage";

export const metadata: Metadata = {
  title: "Planos Pro — Calculadora de Taxas de Marketplace | ResolveKit",
  description:
    "ResolveKit Pro da Calculadora de Taxas: cálculo em lote via CSV, comparação entre Shopee, Mercado Livre, Amazon e Magalu, exportação da planilha e preço de equilíbrio. R$19,90/mês.",
  alternates: { canonical: "/planos" },
  openGraph: {
    title: "Planos Pro — Calculadora de Taxas de Marketplace | ResolveKit",
    description:
      "Cálculo em lote, comparação entre as 4 plataformas e exportação da planilha. Assine o ResolveKit Pro por R$19,90/mês.",
    url: "https://resolvekit.com.br/planos",
  },
};

export default function Page() {
  return <PlanosPage />;
}
