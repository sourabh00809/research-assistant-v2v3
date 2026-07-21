import { createClient as createSupabaseClient } from "@supabase/supabase-js";

export function createClient() {
  if (typeof window === "undefined") return null as any;
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
