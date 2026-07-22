import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { isSupabaseConfigured } from "@/lib/config";

/**
 * Server Supabase client bound to the request cookies. Used in server
 * components, route handlers, and server actions for auth-aware reads/writes
 * under row-level security. Returns null when Supabase is not configured.
 */
export async function createSupabaseServerClient() {
  if (!isSupabaseConfigured()) return null;

  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(
          cookiesToSet: {
            name: string;
            value: string;
            options?: Record<string, unknown>;
          }[],
        ) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set({ name, value, ...options }),
            );
          } catch {
            // `setAll` is called from a Server Component where cookies are
            // read-only. Safe to ignore when a middleware refreshes sessions.
          }
        },
      },
    },
  );
}

/**
 * Privileged server client using the service-role key. Server-only. Never
 * import this into a client component. Used for admin writes and analytics
 * ingestion that must bypass RLS. Returns null when not configured.
 */
export function createSupabaseAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;

  return createServerClient(url, serviceKey, {
    cookies: {
      getAll() {
        return [];
      },
      setAll() {
        // No cookie mutation for the service-role client.
      },
    },
  });
}
