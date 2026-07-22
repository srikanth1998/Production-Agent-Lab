import { getSupabaseClient } from "@/lib/supabase/client";
import type { AgentFormValues } from "@/lib/validation/schemas";

/**
 * Admin agent mutations, run directly from the browser via the Supabase
 * client. This is safe because Row Level Security only allows these writes
 * for an authenticated session (see supabase/migrations/0002_rls.sql) — the
 * anon key alone cannot mutate agents.
 */

export type MutationResult =
  | { ok: true; id: string }
  | { ok: false; reason: "not-configured" | "error"; message: string };

function rowFromForm(values: AgentFormValues) {
  return {
    slug: values.slug,
    name: values.name,
    short_description: values.shortDescription,
    full_description: values.fullDescription,
    category: values.category,
    status: values.status,
    icon: values.icon,
    featured: values.featured,
    system_prompt: values.systemPrompt,
    welcome_message: values.welcomeMessage,
    input_description: values.inputDescription,
    output_description: values.outputDescription,
    best_suited_for: values.bestSuitedFor || null,
    capabilities: values.capabilities,
    architecture_steps: values.architectureSteps,
    provider: values.provider,
    model_name: values.modelName || null,
    version: values.version,
    published: values.published,
    linkedin_url: values.linkedinUrl || null,
  };
}

async function replaceChildren(
  supabase: NonNullable<ReturnType<typeof getSupabaseClient>>,
  agentId: string,
  values: AgentFormValues,
) {
  await Promise.all([
    supabase.from("agent_tags").delete().eq("agent_id", agentId),
    supabase.from("suggested_prompts").delete().eq("agent_id", agentId),
    supabase.from("agent_limitations").delete().eq("agent_id", agentId),
  ]);

  const inserts: Promise<unknown>[] = [];
  if (values.tags.length) {
    inserts.push(
      Promise.resolve(
        supabase
          .from("agent_tags")
          .insert(values.tags.map((tag) => ({ agent_id: agentId, tag }))),
      ),
    );
  }
  if (values.suggestedPrompts.length) {
    inserts.push(
      Promise.resolve(
        supabase.from("suggested_prompts").insert(
          values.suggestedPrompts.map((prompt, i) => ({
            agent_id: agentId,
            prompt,
            sort_order: i,
          })),
        ),
      ),
    );
  }
  if (values.limitations.length) {
    inserts.push(
      Promise.resolve(
        supabase.from("agent_limitations").insert(
          values.limitations.map((limitation, i) => ({
            agent_id: agentId,
            limitation,
            sort_order: i,
          })),
        ),
      ),
    );
  }
  await Promise.all(inserts);
}

const NOT_CONFIGURED: MutationResult = {
  ok: false,
  reason: "not-configured",
  message: "Connect Supabase to create and persist agents.",
};

export async function createAgent(
  values: AgentFormValues,
): Promise<MutationResult> {
  const supabase = getSupabaseClient();
  if (!supabase) return NOT_CONFIGURED;
  try {
    const { data, error } = await supabase
      .from("agents")
      .insert(rowFromForm(values))
      .select("id")
      .single();
    if (error || !data) {
      return { ok: false, reason: "error", message: error?.message ?? "Insert failed." };
    }
    await replaceChildren(supabase, data.id, values);
    return { ok: true, id: data.id };
  } catch (e) {
    return { ok: false, reason: "error", message: (e as Error).message };
  }
}

export async function updateAgent(
  id: string,
  values: AgentFormValues,
): Promise<MutationResult> {
  const supabase = getSupabaseClient();
  if (!supabase) return NOT_CONFIGURED;
  try {
    const { error } = await supabase
      .from("agents")
      .update(rowFromForm(values))
      .eq("id", id);
    if (error) return { ok: false, reason: "error", message: error.message };
    await replaceChildren(supabase, id, values);
    return { ok: true, id };
  } catch (e) {
    return { ok: false, reason: "error", message: (e as Error).message };
  }
}

export async function setAgentFlags(
  id: string,
  flags: { published?: boolean; featured?: boolean },
): Promise<MutationResult> {
  const supabase = getSupabaseClient();
  if (!supabase) return NOT_CONFIGURED;
  try {
    const { error } = await supabase.from("agents").update(flags).eq("id", id);
    if (error) return { ok: false, reason: "error", message: error.message };
    return { ok: true, id };
  } catch (e) {
    return { ok: false, reason: "error", message: (e as Error).message };
  }
}

export async function deleteAgent(id: string): Promise<MutationResult> {
  const supabase = getSupabaseClient();
  if (!supabase) return NOT_CONFIGURED;
  try {
    const { error } = await supabase.from("agents").delete().eq("id", id);
    if (error) return { ok: false, reason: "error", message: error.message };
    return { ok: true, id };
  } catch (e) {
    return { ok: false, reason: "error", message: (e as Error).message };
  }
}
