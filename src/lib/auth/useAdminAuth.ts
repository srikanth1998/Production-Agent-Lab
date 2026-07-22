import * as React from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/config";

export type AdminAuthState =
  | { status: "loading" }
  | { status: "authenticated"; email: string | null }
  | { status: "unauthenticated" }
  | { status: "not-configured" };

/**
 * Client-side admin auth state. Any authenticated Supabase user is treated as
 * an admin in phase one — tighten to an allowlist or role claim before a real
 * production launch. When Supabase is not configured, the dashboard runs in
 * read-only preview mode.
 */
export function useAdminAuth(): AdminAuthState {
  const [state, setState] = React.useState<AdminAuthState>(() =>
    isSupabaseConfigured() ? { status: "loading" } : { status: "not-configured" },
  );

  React.useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setState({ status: "not-configured" });
      return;
    }

    function fromUser(user: User | null): AdminAuthState {
      return user
        ? { status: "authenticated", email: user.email ?? null }
        : { status: "unauthenticated" };
    }

    supabase.auth.getUser().then(({ data }) => setState(fromUser(data.user)));

    const { data: subscription } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setState(fromUser(session?.user ?? null));
      },
    );

    return () => subscription.subscription.unsubscribe();
  }, []);

  return state;
}

export async function canMutate(): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;
  const { data } = await supabase.auth.getUser();
  return Boolean(data.user);
}
