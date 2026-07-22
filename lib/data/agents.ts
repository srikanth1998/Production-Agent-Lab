import "server-only";

import type { AgentConfig } from "@/types/agent";
import { isSupabaseConfigured } from "@/lib/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SAMPLE_AGENTS } from "@/lib/data/sample-agents";
import {
  AGENT_SELECT,
  mapAgentRow,
  type AgentRowWithRelations,
} from "@/lib/data/mappers";

/**
 * Agent data access.
 *
 * Source of truth resolution:
 *  - When Supabase is configured, agents are read from the database.
 *  - Otherwise (and on any read error), the built-in sample registry is used.
 *
 * This keeps the platform fully functional with zero configuration while making
 * the database the authoritative source as soon as it is connected.
 */

async function fetchAgentsFromDb(): Promise<AgentConfig[] | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("agents")
      .select(AGENT_SELECT)
      .order("created_at", { ascending: false });
    if (error || !data) return null;
    return (data as AgentRowWithRelations[]).map(mapAgentRow);
  } catch {
    return null;
  }
}

/** All agents (published + unpublished). Admin-facing. */
export async function getAllAgents(): Promise<AgentConfig[]> {
  const fromDb = await fetchAgentsFromDb();
  return fromDb ?? SAMPLE_AGENTS;
}

/** Published agents only. Public-facing. */
export async function getPublishedAgents(): Promise<AgentConfig[]> {
  const all = await getAllAgents();
  return all.filter((a) => a.published);
}

export async function getFeaturedAgents(limit = 6): Promise<AgentConfig[]> {
  const published = await getPublishedAgents();
  return published.filter((a) => a.featured).slice(0, limit);
}

export async function getRecentAgents(limit = 4): Promise<AgentConfig[]> {
  const published = await getPublishedAgents();
  return [...published]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, limit);
}

/** Look up a single agent by slug. Returns published + unpublished (for admin). */
export async function getAgentBySlug(
  slug: string,
): Promise<AgentConfig | null> {
  const all = await getAllAgents();
  return all.find((a) => a.slug === slug) ?? null;
}

/** Public lookup — only returns the agent if it is published. */
export async function getPublishedAgentBySlug(
  slug: string,
): Promise<AgentConfig | null> {
  const agent = await getAgentBySlug(slug);
  return agent?.published ? agent : null;
}

/** Distinct categories present across published agents (for filter UI). */
export async function getAgentCategories(): Promise<string[]> {
  const published = await getPublishedAgents();
  return [...new Set(published.map((a) => a.category))].sort();
}

/** Distinct technology tags across published agents (for filter UI). */
export async function getAgentTags(): Promise<string[]> {
  const published = await getPublishedAgents();
  return [...new Set(published.flatMap((a) => a.tags))].sort();
}
