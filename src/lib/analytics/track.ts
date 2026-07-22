import { getSupabaseClient } from "@/lib/supabase/client";
import type { AgentResponseMeta, StructuredAgentResponse } from "@/types/chat";

/**
 * Conversation + feedback persistence, run directly from the browser.
 *
 * Anonymous visitors are granted narrow INSERT-only access to `conversations`,
 * `messages`, and `feedback` (see supabase/migrations/0003_public_insert.sql)
 * — they cannot read, update, or delete rows, only append. All functions are
 * best-effort and never throw: if Supabase is not configured, or a write
 * fails, tracking silently no-ops so the chat experience is never blocked.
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
  const supabase = getSupabaseClient();
  if (!supabase) return;

  try {
    await supabase.from("conversations").upsert(
      {
        id: args.conversationId,
        agent_id: args.agentId,
        session_id: args.sessionId,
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
  const supabase = getSupabaseClient();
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
