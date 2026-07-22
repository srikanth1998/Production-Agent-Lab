import type { PublicAgent } from "@/types/agent";
import { AgentCard } from "@/components/agents/AgentCard";
import { EmptyState } from "@/components/shared/states";
import { SearchX } from "lucide-react";
import { cn } from "@/lib/utils";

export function AgentGrid({
  agents,
  className,
  emptyTitle = "No agents found",
  emptyDescription = "Try adjusting your search or filters.",
}: {
  agents: PublicAgent[];
  className?: string;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  if (agents.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3",
        className,
      )}
    >
      {agents.map((agent) => (
        <AgentCard key={agent.id} agent={agent} />
      ))}
    </div>
  );
}
