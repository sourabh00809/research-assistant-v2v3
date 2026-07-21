import { createClient as createSupabaseClient } from "@supabase/supabase-js";

export function createClient() {
  if (typeof window === "undefined") return null as any;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null as any;
  return createSupabaseClient(url, key);
}
