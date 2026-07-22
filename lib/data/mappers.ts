import type { AgentConfig, AgentProviderKey, AgentStatus } from "@/types/agent";
import type { LearningPost } from "@/types/post";
import type { AgentRow, LearningPostRow } from "@/types/database";

/** A row joined with its child tables, as returned by the relational select. */
export interface AgentRowWithRelations extends AgentRow {
  agent_tags?: { tag: string }[] | null;
  suggested_prompts?: { prompt: string; sort_order: number }[] | null;
  use_cases?: { title: string; description: string; sort_order: number }[] | null;
  agent_limitations?: { limitation: string; sort_order: number }[] | null;
}

const VALID_STATUSES: AgentStatus[] = ["online", "demo", "beta", "coming-soon"];
const VALID_PROVIDERS: AgentProviderKey[] = [
  "mock",
  "openai",
  "azure-openai",
  "bedrock",
  "databricks",
];

function asStatus(value: string): AgentStatus {
  return VALID_STATUSES.includes(value as AgentStatus)
    ? (value as AgentStatus)
    : "demo";
}

function asProvider(value: string): AgentProviderKey {
  return VALID_PROVIDERS.includes(value as AgentProviderKey)
    ? (value as AgentProviderKey)
    : "mock";
}

/** Map a Supabase agent row (with relations) into the AgentConfig domain type. */
export function mapAgentRow(row: AgentRowWithRelations): AgentConfig {
  const sortByOrder = <T extends { sort_order: number }>(items?: T[] | null) =>
    [...(items ?? [])].sort((a, b) => a.sort_order - b.sort_order);

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortDescription: row.short_description,
    fullDescription: row.full_description,
    category: row.category,
    tags: (row.agent_tags ?? []).map((t) => t.tag),
    status: asStatus(row.status),
    icon: row.icon,
    featured: row.featured,
    systemPrompt: row.system_prompt,
    welcomeMessage: row.welcome_message,
    suggestedPrompts: sortByOrder(row.suggested_prompts).map((p) => p.prompt),
    inputDescription: row.input_description,
    outputDescription: row.output_description,
    useCases: sortByOrder(row.use_cases).map((u) => ({
      title: u.title,
      description: u.description,
    })),
    capabilities: row.capabilities ?? [],
    limitations: sortByOrder(row.agent_limitations).map((l) => l.limitation),
    architectureSteps: row.architecture_steps ?? [],
    bestSuitedFor: row.best_suited_for ?? "",
    provider: asProvider(row.provider),
    modelName: row.model_name ?? undefined,
    version: row.version,
    published: row.published,
    linkedinUrl: row.linkedin_url ?? "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapPostRow(
  row: LearningPostRow,
  agentSlugById: Map<string, string>,
): LearningPost {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    topic: row.topic ?? "",
    relatedAgentSlug: row.agent_id
      ? agentSlugById.get(row.agent_id)
      : undefined,
    linkedinUrl: row.linkedin_url,
    publishedDate: row.published_date,
    tags: row.tags ?? [],
  };
}

const AGENT_SELECT =
  "*, agent_tags(tag), suggested_prompts(prompt, sort_order), use_cases(title, description, sort_order), agent_limitations(limitation, sort_order)";

export { AGENT_SELECT };
