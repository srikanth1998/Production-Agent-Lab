import "server-only";

import type { LearningPost } from "@/types/post";
import { isSupabaseConfigured } from "@/lib/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SAMPLE_POSTS } from "@/lib/data/sample-posts";
import { SAMPLE_AGENTS } from "@/lib/data/sample-agents";
import { mapPostRow } from "@/lib/data/mappers";
import type { LearningPostRow } from "@/types/database";

async function fetchPostsFromDb(): Promise<LearningPost[] | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;

    const [postsRes, agentsRes] = await Promise.all([
      supabase
        .from("learning_posts")
        .select("*")
        .order("published_date", { ascending: false }),
      supabase.from("agents").select("id, slug"),
    ]);

    if (postsRes.error || !postsRes.data) return null;

    const agentSlugById = new Map<string, string>(
      (agentsRes.data ?? []).map((a: { id: string; slug: string }) => [
        a.id,
        a.slug,
      ]),
    );

    return (postsRes.data as LearningPostRow[]).map((row) =>
      mapPostRow(row, agentSlugById),
    );
  } catch {
    return null;
  }
}

export async function getLearningPosts(): Promise<LearningPost[]> {
  const fromDb = await fetchPostsFromDb();
  if (fromDb) return fromDb;
  return [...SAMPLE_POSTS].sort(
    (a, b) =>
      new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime(),
  );
}

export async function getRecentLearningPosts(
  limit = 3,
): Promise<LearningPost[]> {
  const posts = await getLearningPosts();
  return posts.slice(0, limit);
}

export async function getLearningPostBySlug(
  slug: string,
): Promise<LearningPost | null> {
  const posts = await getLearningPosts();
  return posts.find((p) => p.slug === slug) ?? null;
}

/** Resolve the related agent's display name for a post, if available. */
export function getRelatedAgentName(slug?: string): string | null {
  if (!slug) return null;
  return SAMPLE_AGENTS.find((a) => a.slug === slug)?.name ?? null;
}
