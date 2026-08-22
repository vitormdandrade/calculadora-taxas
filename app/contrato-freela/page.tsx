import type { Metadata } from "next";
import ContratoFreelaPage from "@/components/ContratoFreelaPage";

export const metadata: Metadata = {
  title: "Contrato de Prestação de Serviço — Modelo para Freelancer | ResolveKit",
  description:
    "Gere seu contrato de prestação de serviços profissional com cláusulas de confidencialidade, não-concorrência e propriedade intelectual. Baseado nos artigos 593 a 609 do Código Civil. R$39,90.",
  alternates: { canonical: "/contrato-freela" },
  openGraph: {
    title: "Contrato de Prestação de Serviço — Modelo para Freelancer | ResolveKit",
    description:
      "Contrato de prestação de serviços profissional, baseado no Código Civil brasileiro. R$39,90 pagamento único.",
    url: "https://resolvekit.com.br/contrato-freela",
  },
};

export default function Page() {
  return <ContratoFreelaPage />;
}
