import type { AgentProvider, RunAgentInput } from "@/lib/ai/types";
import { ProviderNotConfiguredError } from "@/lib/ai/types";
import type { AgentResponse } from "@/types/chat";
import {
  buildChatMessages,
  fetchWithTimeout,
  wrapTextAsStructured,
} from "@/lib/ai/providers/shared";

/**
 * OpenAI provider (REST). Enabled when AGENT_MODE=live and OPENAI_API_KEY is
 * set. Uses fetch to avoid a heavy SDK dependency; swap for the official SDK
 * or structured-output tool calling as agents mature.
 */
export class OpenAIProvider implements AgentProvider {
  readonly key = "openai";

  async runAgent(input: RunAgentInput): Promise<AgentResponse> {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new ProviderNotConfiguredError("openai");

    const model =
      input.agent.modelName || process.env.OPENAI_MODEL || "gpt-4o-mini";
    const start = Date.now();

    const res = await fetchWithTimeout("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: buildChatMessages(input),
        temperature: 0.2,
      }),
    });

    if (!res.ok) {
      throw new Error(`OpenAI request failed with status ${res.status}`);
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
      usage?: {
        prompt_tokens?: number;
        completion_tokens?: number;
        total_tokens?: number;
      };
    };
    const text = data.choices?.[0]?.message?.content?.trim() || "";

    return {
      text,
      structuredResponse: wrapTextAsStructured(`${input.agent.name} — Response`, text),
      meta: {
        provider: this.key,
        model,
        mode: "live",
        latencyMs: Date.now() - start,
        tokenUsage: {
          promptTokens: data.usage?.prompt_tokens,
          completionTokens: data.usage?.completion_tokens,
          totalTokens: data.usage?.total_tokens,
        },
      },
    };
  }
}
