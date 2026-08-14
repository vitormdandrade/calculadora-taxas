-- Compras / entitlements para a página /conta
-- Executar no SQL Editor do projeto Supabase compartilhado (ref vtpfmfxkhmlkoxmgtnmm).
-- Auth: Supabase Auth (e-mail+senha e link mágico). Vendas via PaymentIntent (Stripe).
-- gen_random_uuid() é built-in no PostgreSQL 13+ (não requer pgcrypto no Supabase).

create table if not exists purchases (
  id uuid primary key default gen_random_uuid(),
  payment_intent_id text unique not null,
  user_id uuid null references auth.users(id) on delete set null,
  email text not null,
  product text not null,
  amount_cents integer,
  created_at timestamptz not null default now()
);

alter table purchases enable row level security;

-- SELECT: o dono vê as compras vinculadas ao seu user_id e também as compras
-- "órfãs" (user_id null) cujo e-mail bate com o e-mail da sessão atual.
-- Isso permite vincular compras feitas como visitante (guest checkout) na
-- primeira vez que o usuário entra com o mesmo e-mail.
create policy "purchases_select_own_or_orphan_by_email" on purchases
  for select
  to authenticated
  using (
    user_id = auth.uid()
    or (
      user_id is null
      and email = (select email from auth.users where id = auth.uid())
    )
  );

-- Sem policies de INSERT/UPDATE/DELETE: apenas a service role (webhook do
-- Stripe e claim em /api/conta/claim) escreve na tabela.

create index if not exists purchases_email_idx on purchases (email);
create index if not exists purchases_user_id_idx on purchases (user_id);
