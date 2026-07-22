import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { AgentResponseMeta, StructuredAgentResponse } from "@/types/chat";

/**
 * Observability + conversation tracking.
 *
 * All functions are best-effort and never throw into the request path: if
 * Supabase is not configured, or a write fails, tracking silently no-ops so the
 * chat experience is never blocked by analytics. This is the single place that
 * persists conversations, messages, and feedback.
 */

interface RecordExchangeArgs {
  agentId: string;
  conversationId: string;
  sessionId: string;
  userMessage: string;
  assistantText: string;
  structuredResponse?: StructuredAgentResponse;
  meta: AgentResponseMeta;
}

export async function recordExchange(args: RecordExchangeArgs): Promise<void> {
  const supabase = createSupabaseAdminClient();
  if (!supabase) return;

  try {
    // Upsert the conversation, then append the user + assistant messages.
    await supabase.from("conversations").upsert(
      {
        id: args.conversationId,
        agent_id: args.agentId,
        session_id: args.sessionId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );

    await supabase.from("messages").insert([
      {
        conversation_id: args.conversationId,
        role: "user",
        content: args.userMessage,
      },
      {
        conversation_id: args.conversationId,
        role: "assistant",
        content: args.assistantText,
        structured_response: args.structuredResponse ?? null,
        token_usage: args.meta.tokenUsage ?? null,
        latency_ms: args.meta.latencyMs,
      },
    ]);
  } catch {
    // Best-effort: never surface analytics failures to the visitor.
  }
}

interface RecordFeedbackArgs {
  agentId: string;
  conversationId?: string;
  messageId?: string;
  rating: "up" | "down";
  comment?: string;
}

export async function recordFeedback(
  args: RecordFeedbackArgs,
): Promise<boolean> {
  const supabase = createSupabaseAdminClient();
  if (!supabase) return false;
  try {
    const { error } = await supabase.from("feedback").insert({
      agent_id: args.agentId,
      conversation_id: args.conversationId ?? null,
      message_id: args.messageId ?? null,
      rating: args.rating,
      comment: args.comment ?? null,
    });
    return !error;
  } catch {
    return false;
  }
}

export interface UsageStats {
  totalConversations: number;
  totalMessages: number;
  totalFeedback: number;
  positiveFeedback: number;
  available: boolean;
}

/** Aggregate usage stats for the admin analytics view. */
export async function getUsageStats(): Promise<UsageStats> {
  const supabase = createSupabaseAdminClient();
  const empty: UsageStats = {
    totalConversations: 0,
    totalMessages: 0,
    totalFeedback: 0,
    positiveFeedback: 0,
    available: false,
  };
  if (!supabase) return empty;

  try {
    const [conversations, messages, feedback, positive] = await Promise.all([
      supabase
        .from("conversations")
        .select("id", { count: "exact", head: true }),
      supabase.from("messages").select("id", { count: "exact", head: true }),
      supabase.from("feedback").select("id", { count: "exact", head: true }),
      supabase
        .from("feedback")
        .select("id", { count: "exact", head: true })
        .eq("rating", "up"),
    ]);

    return {
      totalConversations: conversations.count ?? 0,
      totalMessages: messages.count ?? 0,
      totalFeedback: feedback.count ?? 0,
      positiveFeedback: positive.count ?? 0,
      available: true,
    };
  } catch {
    return empty;
  }
}
