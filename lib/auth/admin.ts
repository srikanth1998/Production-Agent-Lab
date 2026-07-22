import "server-only";

import { isSupabaseConfigured } from "@/lib/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AdminAuthState =
  | { status: "authenticated"; email: string | null }
  | { status: "unauthenticated" }
  | { status: "not-configured" };

/**
 * Resolve the current admin auth state on the server.
 *
 * - `not-configured`: Supabase is not set up. The admin dashboard renders in a
 *   read-only preview mode with a clear banner; no mutations are possible.
 * - `authenticated` / `unauthenticated`: a real Supabase session decides access.
 *
 * Any authenticated Supabase user is treated as an admin in phase one. Tighten
 * this to an allowlist / role claim before enabling live writes in production.
 */
export async function getAdminAuthState(): Promise<AdminAuthState> {
  if (!isSupabaseConfigured()) return { status: "not-configured" };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "not-configured" };

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { status: "unauthenticated" };
  return { status: "authenticated", email: user.email ?? null };
}

/** Whether the current request may perform admin mutations. */
export async function canMutate(): Promise<boolean> {
  const state = await getAdminAuthState();
  return state.status === "authenticated";
}
