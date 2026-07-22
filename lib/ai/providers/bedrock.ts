import type { AgentProvider, RunAgentInput } from "@/lib/ai/types";
import { ProviderNotConfiguredError } from "@/lib/ai/types";
import type { AgentResponse } from "@/types/chat";
import { wrapTextAsStructured } from "@/lib/ai/providers/shared";

/**
 * AWS Bedrock provider — placeholder.
 *
 * Left as a structured stub so the provider registry is complete and the wiring
 * is obvious. To enable: add `@aws-sdk/client-bedrock-runtime`, construct a
 * BedrockRuntimeClient, and call InvokeModel/Converse with the messages from
 * buildChatMessages(input). Credentials must stay server-side (env / IAM role).
 */
export class BedrockProvider implements AgentProvider {
  readonly key = "bedrock";

  async runAgent(input: RunAgentInput): Promise<AgentResponse> {
    const configured =
      process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY;
    if (!configured) throw new ProviderNotConfiguredError("bedrock");

    // Intentionally not implemented in phase one. Surface a clear message rather
    // than silently returning empty output.
    void input;
    const text =
      "The AWS Bedrock provider is scaffolded but not implemented in phase one. Add @aws-sdk/client-bedrock-runtime and complete BedrockProvider.runAgent to enable live Bedrock responses.";
    return {
      text,
      structuredResponse: wrapTextAsStructured("Bedrock provider (scaffold)", text),
      meta: {
        provider: this.key,
        model: process.env.BEDROCK_MODEL_ID,
        mode: "live",
        latencyMs: 0,
      },
    };
  }
}
