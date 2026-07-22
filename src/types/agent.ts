/**
 * Core agent domain types.
 *
 * An agent is described entirely by configuration so the individual agent page
 * can render dynamically from a slug — no hand-built page per agent.
 */

export type AgentStatus = "online" | "demo" | "beta" | "coming-soon";

export type AgentProviderKey =
  | "mock"
  | "openai"
  | "azure-openai"
  | "bedrock"
  | "databricks";

/** Canonical categories used for filtering the directory. */
export const AGENT_CATEGORIES = [
  "AWS",
  "Azure",
  "Databricks",
  "APIs",
  "RAG",
  "Security",
  "Observability",
  "Data Engineering",
  "Agent Architecture",
  "Multi-Agent Systems",
  "Cost Optimization",
  "Evaluation",
] as const;

export type AgentCategory = (typeof AGENT_CATEGORIES)[number];

export interface AgentConfig {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  tags: string[];
  status: AgentStatus;
  /** Lucide icon name (see components/shared/AgentIcon). */
  icon: string;
  featured: boolean;
  /** Server-only. Never sent to the browser. */
  systemPrompt: string;
  welcomeMessage: string;
  suggestedPrompts: string[];
  inputDescription: string;
  outputDescription: string;
  useCases: UseCase[];
  capabilities: string[];
  limitations: string[];
  architectureSteps: string[];
  bestSuitedFor: string;
  provider: AgentProviderKey;
  modelName?: string;
  version: string;
  published: boolean;
  /** Optional related LinkedIn post URL surfaced in the share menu. */
  linkedinUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UseCase {
  title: string;
  description: string;
}

/**
 * Public-safe projection of an agent. The `systemPrompt` is stripped so it is
 * never exposed to the browser or serialized into client props.
 */
export type PublicAgent = Omit<AgentConfig, "systemPrompt">;

export function toPublicAgent(agent: AgentConfig): PublicAgent {
  // Intentionally omit systemPrompt — it must never reach the client.
  const { systemPrompt: _systemPrompt, ...publicFields } = agent;
  return publicFields;
}
