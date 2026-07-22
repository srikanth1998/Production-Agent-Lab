import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import type { PublicAgent } from "@/types/agent";
import { Badge } from "@/components/ui/badge";
import { AgentIconTile } from "@/components/shared/AgentIcon";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { TechnologyBadgeList } from "@/components/shared/TechnologyBadge";
import { ShareMenu } from "@/components/agents/ShareMenu";

export function AgentHeader({
  agent,
  agentUrl,
}: {
  agent: PublicAgent;
  agentUrl: string;
}) {
  return (
    <div>
      <Link
        to="/agents"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Agents
      </Link>

      <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <AgentIconTile name={agent.icon} size="lg" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                {agent.name}
              </h1>
              <StatusBadge status={agent.status} />
            </div>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              {agent.shortDescription}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge variant="info">{agent.category}</Badge>
              <TechnologyBadgeList tags={agent.tags} />
            </div>
          </div>
        </div>

        <div className="shrink-0">
          <ShareMenu
            agentName={agent.name}
            agentUrl={agentUrl}
            linkedinPostUrl={agent.linkedinUrl || undefined}
          />
        </div>
      </div>
    </div>
  );
}
