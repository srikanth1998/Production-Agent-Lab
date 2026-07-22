import type { AgentProvider, RunAgentInput } from "@/lib/ai/types";
import type { AgentResponse } from "@/types/chat";
import {
  generateMockResponse,
  structuredToText,
} from "@/lib/ai/mock/response-engine";

/**
 * The mock provider returns deterministic structured responses with no external
 * calls. It is the default provider and powers the entire phase-one experience.
 */
export class MockProvider implements AgentProvider {
  readonly key = "mock";

  async runAgent({ agent, message }: RunAgentInput): Promise<AgentResponse> {
    const start = Date.now();
    // Simulate a realistic "thinking" latency so loading states are visible.
    await new Promise((resolve) =>
      setTimeout(resolve, 550 + Math.floor(Math.random() * 500)),
    );

    const structured = generateMockResponse(agent, message);
    const text = structuredToText(structured);
    const latencyMs = Date.now() - start;

    // Rough token estimate purely for demonstrating the analytics surface.
    const estimatedTokens = Math.ceil((message.length + text.length) / 4);

    return {
      text,
      structuredResponse: structured,
      meta: {
        provider: this.key,
        model: agent.modelName ?? "mock-structured-v1",
        mode: "mock",
        latencyMs,
        tokenUsage: {
          promptTokens: Math.ceil(message.length / 4),
          completionTokens: Math.ceil(text.length / 4),
          totalTokens: estimatedTokens,
        },
      },
    };
  }
}
