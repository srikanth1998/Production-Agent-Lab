import type { AgentProvider, RunAgentInput } from "@/lib/ai/types";
import { ProviderNotConfiguredError } from "@/lib/ai/types";
import type { AgentResponse } from "@/types/chat";
import {
  buildChatMessages,
  fetchWithTimeout,
  wrapTextAsStructured,
} from "@/lib/ai/providers/shared";

/**
 * Azure OpenAI provider (REST). Enabled when AGENT_MODE=live and the Azure
 * endpoint + key + deployment are configured.
 */
export class AzureOpenAIProvider implements AgentProvider {
  readonly key = "azure-openai";

  async runAgent(input: RunAgentInput): Promise<AgentResponse> {
    const apiKey = process.env.AZURE_OPENAI_API_KEY;
    const endpoint = process.env.AZURE_OPENAI_ENDPOINT?.replace(/\/$/, "");
    const deployment = process.env.AZURE_OPENAI_DEPLOYMENT;
    const apiVersion =
      process.env.AZURE_OPENAI_API_VERSION || "2024-08-01-preview";

    if (!apiKey || !endpoint || !deployment) {
      throw new ProviderNotConfiguredError("azure-openai");
    }

    const start = Date.now();
    const url = `${endpoint}/openai/deployments/${deployment}/chat/completions?api-version=${apiVersion}`;

    const res = await fetchWithTimeout(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify({
        messages: buildChatMessages(input),
        temperature: 0.2,
      }),
    });

    if (!res.ok) {
      throw new Error(`Azure OpenAI request failed with status ${res.status}`);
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
        model: deployment,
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
