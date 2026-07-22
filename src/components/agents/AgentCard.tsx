import { Link } from "react-router-dom";
import { ArrowRight, Star } from "lucide-react";
import type { PublicAgent } from "@/types/agent";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AgentIconTile } from "@/components/shared/AgentIcon";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { TechnologyBadgeList } from "@/components/shared/TechnologyBadge";
import { cn } from "@/lib/utils";

export function AgentCard({
  agent,
  className,
}: {
  agent: PublicAgent;
  className?: string;
}) {
  const comingSoon = agent.status === "coming-soon";

  return (
    <article
      className={cn(
        "group relative flex flex-col rounded-xl border bg-card p-5 shadow-sm transition-all hover:border-primary/40 hover:shadow-md",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <AgentIconTile name={agent.icon} />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="truncate font-semibold leading-tight">
                {agent.name}
              </h3>
              {agent.featured && (
                <Star
                  className="h-3.5 w-3.5 shrink-0 fill-warning text-warning"
                  aria-label="Featured"
                />
              )}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <Badge variant="info">{agent.category}</Badge>
              <StatusBadge status={agent.status} />
            </div>
          </div>
        </div>
      </div>

      <p className="mt-4 line-clamp-3 flex-1 text-sm text-muted-foreground">
        {agent.shortDescription}
      </p>

      <TechnologyBadgeList tags={agent.tags} max={4} className="mt-4" />

      <div className="mt-5 flex items-center gap-2">
        <Button asChild size="sm" className="flex-1" disabled={comingSoon}>
          <Link to={`/agents/${agent.slug}`} aria-disabled={comingSoon}>
            {comingSoon ? "Coming Soon" : "Try Agent"}
            {!comingSoon && <ArrowRight className="h-4 w-4" />}
          </Link>
        </Button>
        <Button asChild size="sm" variant="outline">
          <Link to={`/agents/${agent.slug}`}>Details</Link>
        </Button>
      </div>
    </article>
  );
}
