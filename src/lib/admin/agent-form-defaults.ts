import { AGENT_CATEGORIES } from "@/types/agent";
import type { AgentFormValues } from "@/lib/validation/schemas";

/** A blank agent form, used as the initial state when creating a new agent. */
export function emptyAgentForm(): AgentFormValues {
  return {
    slug: "",
    name: "",
    shortDescription: "",
    fullDescription: "",
    category: AGENT_CATEGORIES[0],
    status: "demo",
    icon: "boxes",
    featured: false,
    systemPrompt: "",
    welcomeMessage: "",
    inputDescription: "",
    outputDescription: "",
    bestSuitedFor: "",
    provider: "mock",
    modelName: "",
    version: "0.1.0",
    published: false,
    linkedinUrl: "",
    tags: [],
    suggestedPrompts: [],
    capabilities: [],
    limitations: [],
    architectureSteps: [],
  };
}
