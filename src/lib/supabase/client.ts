import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/config";

let cached: SupabaseClient | null | undefined;

/**
 * Single Supabase browser client for the whole app (auth, reads, and — where
 * RLS allows — direct writes such as feedback and admin CRUD). Returns null
 * when Supabase is not configured so callers can fall back to the static
 * sample registry.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (cached !== undefined) return cached;
  if (!isSupabaseConfigured()) {
    cached = null;
    return cached;
  }
  cached = createClient(
    import.meta.env.VITE_SUPABASE_URL as string,
    import.meta.env.VITE_SUPABASE_ANON_KEY as string,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    },
  );
  return cached;
}
