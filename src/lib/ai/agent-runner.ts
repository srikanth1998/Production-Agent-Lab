/**
 * Client-side agent runner.
 *
 * In mock mode (default), the mock provider runs entirely in the browser — no
 * network call, no secrets involved. In live mode, the request is sent to the
 * `agent-chat` Supabase Edge Function, which holds the real provider
 * credentials server-side (Deno) and is the only place they ever exist.
 */

import type { PublicAgent } from "@/types/agent";
import type { AgentResponse, ChatMessage } from "@/types/chat";
import { agentRuntimeConfig } from "@/lib/config";
import { getSupabaseClient } from "@/lib/supabase/client";
import { MockProvider } from "@/lib/ai/providers/mock";

export interface RunAgentArgs {
  agent: PublicAgent;
  message: string;
  history: Pick<ChatMessage, "role" | "content">[];
}

export class AgentRunnerError extends Error {}

export async function runAgent({
  agent,
  message,
  history,
}: RunAgentArgs): Promise<AgentResponse> {
  const useMock =
    agentRuntimeConfig.mode === "mock" || agent.provider === "mock";

  if (useMock) {
    return new MockProvider().runAgent({
      agent,
      message,
      conversationHistory: history,
    });
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    // No edge function reachable without Supabase — degrade to mock rather
    // than fail the demo outright.
    return new MockProvider().runAgent({
      agent,
      message,
      conversationHistory: history,
    });
  }

  const { data, error } = await supabase.functions.invoke("agent-chat", {
    body: {
      agentSlug: agent.slug,
      message,
      history,
    },
  });

  if (error) {
    throw new AgentRunnerError(
      "The agent could not complete the request. Please try again.",
    );
  }

  return data as AgentResponse;
}
