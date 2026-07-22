"use server";

import { revalidatePath } from "next/cache";
import { canMutate } from "@/lib/auth/admin";
import {
  agentFormSchema,
  type AgentFormValues,
} from "@/lib/validation/schemas";
import {
  createAgent,
  deleteAgent,
  setAgentFlags,
  updateAgent,
  type MutationResult,
} from "@/lib/data/admin-agents";

type ActionResult =
  | { ok: true; id?: string }
  | { ok: false; message: string };

async function guard(): Promise<ActionResult | null> {
  const allowed = await canMutate();
  if (!allowed) {
    return {
      ok: false,
      message:
        "Changes require an authenticated Supabase session. Connect Supabase and sign in to persist edits.",
    };
  }
  return null;
}

function toResult(result: MutationResult): ActionResult {
  return result.ok
    ? { ok: true, id: result.id }
    : { ok: false, message: result.message };
}

function revalidateAgents() {
  revalidatePath("/admin/agents");
  revalidatePath("/admin");
  revalidatePath("/agents");
  revalidatePath("/");
}

export async function saveAgentAction(
  input: AgentFormValues,
  id?: string,
): Promise<ActionResult> {
  const blocked = await guard();
  if (blocked) return blocked;

  const parsed = agentFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid agent data.",
    };
  }

  const result = id
    ? await updateAgent(id, parsed.data)
    : await createAgent(parsed.data);

  if (result.ok) revalidateAgents();
  return toResult(result);
}

export async function toggleAgentFlagAction(
  id: string,
  flag: "published" | "featured",
  value: boolean,
): Promise<ActionResult> {
  const blocked = await guard();
  if (blocked) return blocked;

  const result = await setAgentFlags(id, { [flag]: value });
  if (result.ok) revalidateAgents();
  return toResult(result);
}

export async function deleteAgentAction(id: string): Promise<ActionResult> {
  const blocked = await guard();
  if (blocked) return blocked;

  const result = await deleteAgent(id);
  if (result.ok) revalidateAgents();
  return toResult(result);
}
