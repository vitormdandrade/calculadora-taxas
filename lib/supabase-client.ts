import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Browser-side Supabase client (Auth + listing purchases on /conta).
// Never instantiate at module scope: NEXT_PUBLIC_* values are inlined by
// Next.js at build time and may be missing in some environments.
// Env-tolerant: missing env → log a warning and throw; callers should guard
// with isSupabaseConfigured() so the app never crashes.
let cachedClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function getBrowserClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    console.warn(
      "[supabase-client] NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY are not set — auth features disabled"
    );
    throw new Error("Supabase não configurado");
  }

  if (!cachedClient) {
    cachedClient = createClient(url, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true },
    });
  }
  return cachedClient;
}
