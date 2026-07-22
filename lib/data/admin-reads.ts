import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/server";

/**
 * Read helpers for the admin conversations + feedback views. Return empty
 * arrays (with `available: false`) when Supabase is not configured so the UI
 * can render a clear preview/empty state instead of erroring.
 */

export interface ConversationSummary {
  id: string;
  agentId: string;
  sessionId: string;
  messageCount: number;
  createdAt: string;
}

export interface FeedbackEntry {
  id: string;
  agentId: string;
  rating: string;
  comment: string | null;
  createdAt: string;
}

export async function getRecentConversations(
  limit = 50,
): Promise<{ available: boolean; rows: ConversationSummary[] }> {
  const supabase = createSupabaseAdminClient();
  if (!supabase) return { available: false, rows: [] };
  try {
    const { data, error } = await supabase
      .from("conversations")
      .select("id, agent_id, session_id, created_at, messages(count)")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error || !data) return { available: true, rows: [] };
    const rows: ConversationSummary[] = data.map(
      (c: {
        id: string;
        agent_id: string;
        session_id: string;
        created_at: string;
        messages?: { count: number }[];
      }) => ({
        id: c.id,
        agentId: c.agent_id,
        sessionId: c.session_id,
        messageCount: c.messages?.[0]?.count ?? 0,
        createdAt: c.created_at,
      }),
    );
    return { available: true, rows };
  } catch {
    return { available: true, rows: [] };
  }
}

export async function getRecentFeedback(
  limit = 50,
): Promise<{ available: boolean; rows: FeedbackEntry[] }> {
  const supabase = createSupabaseAdminClient();
  if (!supabase) return { available: false, rows: [] };
  try {
    const { data, error } = await supabase
      .from("feedback")
      .select("id, agent_id, rating, comment, created_at")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error || !data) return { available: true, rows: [] };
    const rows: FeedbackEntry[] = data.map(
      (f: {
        id: string;
        agent_id: string;
        rating: string;
        comment: string | null;
        created_at: string;
      }) => ({
        id: f.id,
        agentId: f.agent_id,
        rating: f.rating,
        comment: f.comment,
        createdAt: f.created_at,
      }),
    );
    return { available: true, rows };
  } catch {
    return { available: true, rows: [] };
  }
}
