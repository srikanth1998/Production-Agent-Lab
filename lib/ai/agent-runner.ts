/**
 * The agent runner is the single entry point the API layer uses to execute an
 * agent. It resolves the correct provider based on runtime mode + the agent's
 * configured provider, applies safety limits, and returns a normalized response.
 *
 * Keeping this decision here means the frontend and route handlers never care
 * which model backend answered.
 */

import type { AgentConfig } from "@/types/agent";
import type { AgentResponse, ChatMessage } from "@/types/chat";
import { agentRuntimeConfig } from "@/lib/config";
import { getProvider } from "@/lib/ai/providers";
import { ProviderNotConfiguredError } from "@/lib/ai/types";
import { MockProvider } from "@/lib/ai/providers/mock";

export interface RunAgentArgs {
  agent: AgentConfig;
  message: string;
  history: Pick<ChatMessage, "role" | "content">[];
}

export async function runAgent({
  agent,
  message,
  history,
}: RunAgentArgs): Promise<AgentResponse> {
  // In mock mode (default), always use the mock provider regardless of the
  // agent's configured provider so the demo never depends on external services.
  const useMock =
    agentRuntimeConfig.mode === "mock" || agent.provider === "mock";

  const provider = useMock ? new MockProvider() : getProvider(agent.provider);

  try {
    return await provider.runAgent({
      agent,
      message,
      conversationHistory: history,
    });
  } catch (error) {
    // If a live provider is not configured, degrade gracefully to mock so the
    // demo stays usable rather than surfacing an internal error to visitors.
    if (error instanceof ProviderNotConfiguredError) {
      return new MockProvider().runAgent({
        agent,
        message,
        conversationHistory: history,
      });
    }
    throw error;
  }
}
