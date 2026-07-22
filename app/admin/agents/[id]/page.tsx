import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAllAgents } from "@/lib/data/agents";
import type { AgentConfig } from "@/types/agent";
import type { AgentFormValues } from "@/lib/validation/schemas";
import { AgentForm } from "@/components/admin/AgentForm";

function toFormValues(agent: AgentConfig): AgentFormValues {
  return {
    slug: agent.slug,
    name: agent.name,
    shortDescription: agent.shortDescription,
    fullDescription: agent.fullDescription,
    category: agent.category,
    status: agent.status,
    icon: agent.icon,
    featured: agent.featured,
    systemPrompt: agent.systemPrompt,
    welcomeMessage: agent.welcomeMessage,
    inputDescription: agent.inputDescription,
    outputDescription: agent.outputDescription,
    bestSuitedFor: agent.bestSuitedFor,
    provider: agent.provider,
    modelName: agent.modelName ?? "",
    version: agent.version,
    published: agent.published,
    linkedinUrl: agent.linkedinUrl ?? "",
    tags: agent.tags,
    suggestedPrompts: agent.suggestedPrompts,
    capabilities: agent.capabilities,
    limitations: agent.limitations,
    architectureSteps: agent.architectureSteps,
  };
}

export default async function EditAgentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const agents = await getAllAgents();
  const agent = agents.find((a) => a.id === id);
  if (!agent) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/admin/agents"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to agents
        </Link>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">
          Edit {agent.name}
        </h1>
        <p className="mt-1 text-muted-foreground">
          Update configuration. Changes apply to the agent&rsquo;s public page.
        </p>
      </div>

      <AgentForm initial={toFormValues(agent)} agentId={agent.id} />
    </div>
  );
}
