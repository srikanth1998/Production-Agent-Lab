import type { AgentProvider } from "@/lib/ai/types";
import type { AgentProviderKey } from "@/types/agent";
import { MockProvider } from "@/lib/ai/providers/mock";
import { OpenAIProvider } from "@/lib/ai/providers/openai";
import { AzureOpenAIProvider } from "@/lib/ai/providers/azure-openai";
import { BedrockProvider } from "@/lib/ai/providers/bedrock";
import { DatabricksProvider } from "@/lib/ai/providers/databricks";

/**
 * Provider registry. Instances are cheap and stateless, so we memoize one per
 * key. Callers resolve a provider by key and depend only on the AgentProvider
 * interface.
 */
const providers: Record<AgentProviderKey, AgentProvider> = {
  mock: new MockProvider(),
  openai: new OpenAIProvider(),
  "azure-openai": new AzureOpenAIProvider(),
  bedrock: new BedrockProvider(),
  databricks: new DatabricksProvider(),
};

export function getProvider(key: AgentProviderKey): AgentProvider {
  return providers[key] ?? providers.mock;
}
