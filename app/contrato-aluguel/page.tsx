import type { Metadata } from "next";
import ContratoAluguelPage from "@/components/ContratoAluguelPage";

export const metadata: Metadata = {
  title: "Contrato de Aluguel Online — Gerar em Minutos | ResolveKit",
  description:
    "Gere seu contrato de locação residencial personalizado com 9 cláusulas, baseado na Lei do Inquilinato (Lei nº 8.245/91). Pronto para imprimir e assinar. Pagamento único de R$49,90.",
  alternates: { canonical: "/contrato-aluguel" },
  openGraph: {
    title: "Contrato de Aluguel Online — Gerar em Minutos | ResolveKit",
    description:
      "Contrato de locação residencial personalizado, baseado na Lei nº 8.245/91. R$49,90 pagamento único.",
    url: "https://resolvekit.com.br/contrato-aluguel",
  },
};

export default function Page() {
  return <ContratoAluguelPage />;
}
