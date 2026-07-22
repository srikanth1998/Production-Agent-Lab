/**
 * Row shapes mirroring the Supabase schema (see supabase/migrations).
 * These are the persisted representations; the app maps them to/from the
 * richer AgentConfig domain type in lib/data.
 */

export interface AgentRow {
  id: string;
  slug: string;
  name: string;
  short_description: string;
  full_description: string;
  category: string;
  status: string;
  icon: string;
  featured: boolean;
  system_prompt: string;
  welcome_message: string;
  input_description: string;
  output_description: string;
  best_suited_for: string | null;
  capabilities: string[] | null;
  architecture_steps: string[] | null;
  provider: string;
  model_name: string | null;
  version: string;
  published: boolean;
  linkedin_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface AgentTagRow {
  id: string;
  agent_id: string;
  tag: string;
}

export interface SuggestedPromptRow {
  id: string;
  agent_id: string;
  prompt: string;
  sort_order: number;
}

export interface UseCaseRow {
  id: string;
  agent_id: string;
  title: string;
  description: string;
  sort_order: number;
}

export interface AgentLimitationRow {
  id: string;
  agent_id: string;
  limitation: string;
  sort_order: number;
}

export interface ConversationRow {
  id: string;
  agent_id: string;
  session_id: string;
  created_at: string;
  updated_at: string;
}

export interface MessageRow {
  id: string;
  conversation_id: string;
  role: string;
  content: string;
  structured_response: unknown | null;
  token_usage: unknown | null;
  latency_ms: number | null;
  created_at: string;
}

export interface FeedbackRow {
  id: string;
  agent_id: string;
  conversation_id: string | null;
  message_id: string | null;
  rating: string;
  comment: string | null;
  created_at: string;
}

export interface LearningPostRow {
  id: string;
  title: string;
  slug: string;
  summary: string;
  linkedin_url: string;
  agent_id: string | null;
  topic: string | null;
  tags: string[] | null;
  published_date: string;
  created_at: string;
  updated_at: string;
}
