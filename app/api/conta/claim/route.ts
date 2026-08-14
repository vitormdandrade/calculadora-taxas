import { NextResponse } from "next/server";
import { getServiceClient } from "@/lib/supabase";

/**
 * POST /api/conta/claim
 * Authorization: Bearer <access_token>
 *
 * Links orphan purchases (user_id IS NULL) to the authenticated user by
 * matching e-mail. Called by /conta right after sign-in so guest-checkout
 * purchases show up in the account.
 *
 * Env-tolerant: missing Supabase env → 503 JSON, never crashes.
 */
export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    console.warn(
      "[conta/claim] NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set — skipping claim"
    );
    return NextResponse.json(
      { error: "Supabase não configurado" },
      { status: 503 }
    );
  }

  const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) {
    return NextResponse.json({ error: "Token ausente" }, { status: 401 });
  }

  try {
    const { data, error } = await getServiceClient().auth.getUser(token);
    if (error || !data.user) {
      return NextResponse.json({ error: "Sessão inválida" }, { status: 401 });
    }

    const user = data.user;
    if (!user.email) {
      return NextResponse.json({ claimed: 0 });
    }

    // Service role bypasses RLS — this is the only writer allowed to UPDATE.
    const { count, error: updateError } = await getServiceClient()
      .from("purchases")
      .update({ user_id: user.id }, { count: "exact" })
      .eq("email", user.email)
      .is("user_id", null);

    if (updateError) {
      console.error("[conta/claim] update failed", updateError);
      return NextResponse.json(
        { error: "Erro ao vincular compras" },
        { status: 500 }
      );
    }

    return NextResponse.json({ claimed: count ?? 0 });
  } catch (err) {
    console.error("[conta/claim] error", err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
