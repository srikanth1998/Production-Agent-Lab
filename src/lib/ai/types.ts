import type { PublicAgent } from "@/types/agent";
import type { AgentResponse, ChatMessage } from "@/types/chat";

export interface RunAgentInput {
  /**
   * The public agent projection (no `systemPrompt`). Mock providers never need
   * it; live requests carry only `agent.slug` to the Edge Function, which
   * looks the system prompt up server-side — it never touches the browser.
   */
  agent: PublicAgent;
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
