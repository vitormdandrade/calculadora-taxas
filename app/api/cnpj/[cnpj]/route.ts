import { NextResponse } from "next/server";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ cnpj: string }> },
) {
  const { cnpj } = await params;
  const cleanCnpj = cnpj.replace(/\D/g, "");

  if (cleanCnpj.length !== 14) {
    return NextResponse.json(
      { error: "CNPJ inválido. Deve conter 14 dígitos." },
      { status: 400 },
    );
  }

  try {
    const url = `https://brasilapi.com.br/api/cnpj/v1/${cleanCnpj}`;

    const res = await fetch(url, {
      headers: {
        "User-Agent": "ResolveKit-CNPJ/1.0",
      },
      next: { revalidate: 3600 }, // Cache 1 hour
    });

    if (!res.ok) {
      if (res.status === 404) {
        return NextResponse.json(
          { error: "CNPJ não encontrado na base da Receita Federal." },
          { status: 404 },
        );
      }
      if (res.status === 400) {
        return NextResponse.json(
          { error: "CNPJ inválido. Verifique o formato." },
          { status: 400 },
        );
      }
      return NextResponse.json(
        { error: `Erro ao consultar Brasil API: ${res.status}` },
        { status: res.status },
      );
    }

    const data = await res.json();

    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch (err) {
    console.error("[cnpj-api] failed", err);
    return NextResponse.json(
      { error: "Erro ao consultar os dados do CNPJ." },
      { status: 500 },
    );
  }
}
