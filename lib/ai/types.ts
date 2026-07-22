import type { AgentConfig } from "@/types/agent";
import type { AgentResponse, ChatMessage } from "@/types/chat";

export interface RunAgentInput {
  agent: AgentConfig;
  message: string;
  conversationHistory: Pick<ChatMessage, "role" | "content">[];
}

/**
 * Every model provider implements this single interface. The chat pipeline and
 * agent-runner depend only on `AgentProvider`, never on a concrete SDK, so the
 * provider can be swapped via configuration without touching the app.
 */
export interface AgentProvider {
  readonly key: string;
  runAgent(input: RunAgentInput): Promise<AgentResponse>;
}

/** Raised when a live provider is selected but not configured. */
export class ProviderNotConfiguredError extends Error {
  constructor(provider: string) {
    super(
      `The "${provider}" provider is not configured. Set the required environment variables or run with AGENT_MODE=mock.`,
    );
    this.name = "ProviderNotConfiguredError";
  }
}
