import type { AgentProvider, RunAgentInput } from "@/lib/ai/types";
import { ProviderNotConfiguredError } from "@/lib/ai/types";
import type { AgentResponse } from "@/types/chat";
import {
  buildChatMessages,
  fetchWithTimeout,
  wrapTextAsStructured,
} from "@/lib/ai/providers/shared";

/**
 * Databricks Model Serving provider.
 *
 * Databricks serving endpoints expose an OpenAI-compatible chat completions API,
 * so this uses the same request shape. Enabled when the host, token, and serving
 * endpoint are configured. Credentials stay server-side.
 */
export class DatabricksProvider implements AgentProvider {
  readonly key = "databricks";

  async runAgent(input: RunAgentInput): Promise<AgentResponse> {
    const host = process.env.DATABRICKS_HOST?.replace(/\/$/, "");
    const token = process.env.DATABRICKS_TOKEN;
    const endpoint = process.env.DATABRICKS_SERVING_ENDPOINT;

    if (!host || !token || !endpoint) {
      throw new ProviderNotConfiguredError("databricks");
    }

    const start = Date.now();
    const url = `${host}/serving-endpoints/${endpoint}/invocations`;

    const res = await fetchWithTimeout(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        messages: buildChatMessages(input),
        temperature: 0.2,
      }),
    });

    if (!res.ok) {
      throw new Error(`Databricks request failed with status ${res.status}`);
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
      usage?: { total_tokens?: number };
    };
    const text = data.choices?.[0]?.message?.content?.trim() || "";

    return {
      text,
      structuredResponse: wrapTextAsStructured(`${input.agent.name} — Response`, text),
      meta: {
        provider: this.key,
        model: endpoint,
        mode: "live",
        latencyMs: Date.now() - start,
        tokenUsage: { totalTokens: data.usage?.total_tokens },
      },
    };
  }
}
