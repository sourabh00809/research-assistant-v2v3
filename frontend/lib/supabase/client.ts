import { createClient as createSupabaseClient } from "@supabase/supabase-js";

let _client: ReturnType<typeof createSupabaseClient> | null = null;
let _initPromise: Promise<void> | null = null;

export function createClient() {
  return _client;
}

export async function initClient() {
  if (_client || _initPromise) return _initPromise;
  _initPromise = (async () => {
    try {
      const res = await fetch("/api/public-config");
      const { supabaseUrl, supabaseAnonKey } = await res.json();
      if (!supabaseUrl || !supabaseAnonKey) return;
      _client = createSupabaseClient(supabaseUrl, supabaseAnonKey);
    } catch {
      // config fetch failed — remain null, auth will be unavailable
    }
  })();
  return _initPromise;
}
