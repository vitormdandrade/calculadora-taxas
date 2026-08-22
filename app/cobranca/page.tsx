import type { Metadata } from "next";
import CobrancaPage from "@/components/CobrancaPage";

export const metadata: Metadata = {
  title: "Carta de Cobrança Online — Modelo Pronto em Minutos | ResolveKit",
  description:
    "Gere sua carta de cobrança profissional em minutos: notificação de pagamento, notificação extrajudicial e cobrança de aluguel. Modelos baseados na legislação brasileira. Pagamento único de R$49,90.",
  alternates: { canonical: "/cobranca" },
  openGraph: {
    title: "Carta de Cobrança Online — Modelo Pronto em Minutos | ResolveKit",
    description:
      "Carta de cobrança, notificação extrajudicial e cobrança de aluguel personalizadas. R$49,90 pagamento único.",
    url: "https://resolvekit.com.br/cobranca",
  },
};

export default function Page() {
  return <CobrancaPage />;
}
