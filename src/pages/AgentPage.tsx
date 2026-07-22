import * as React from "react";
import { Link, useParams } from "react-router-dom";
import type { AgentConfig, PublicAgent } from "@/types/agent";
import { toPublicAgent } from "@/types/agent";
import { getPublishedAgentBySlug } from "@/lib/data/agents";
import { siteConfig } from "@/lib/config";
import { AgentHeader } from "@/components/agents/AgentHeader";
import { AgentInfoPanel } from "@/components/agents/AgentInfoPanel";
import { AgentDetailsPanel } from "@/components/agents/AgentDetailsPanel";
import { AgentTabs } from "@/components/agents/AgentTabs";
import { AgentChat } from "@/components/chat/AgentChat";
import { Seo } from "@/components/shared/Seo";
import { EmptyState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SearchX } from "lucide-react";

export default function AgentPage() {
  const { slug = "" } = useParams<{ slug: string }>();
  const [loading, setLoading] = React.useState(true);
  const [agent, setAgent] = React.useState<AgentConfig | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getPublishedAgentBySlug(slug).then((result) => {
      if (cancelled) return;
      setAgent(result);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="container py-8 sm:py-10">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="mt-5 h-24 w-full" />
        <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-12">
          <Skeleton className="h-96 xl:col-span-3" />
          <Skeleton className="h-[540px] xl:col-span-6" />
          <Skeleton className="h-96 xl:col-span-3" />
        </div>
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="container py-16">
        <Seo title="Agent not found" path={`/agents/${slug}`} />
        <EmptyState
          icon={SearchX}
          title="Agent not found"
          description="This agent doesn't exist or isn't published yet."
          action={
            <Button asChild>
              <Link to="/agents">Browse agents</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const publicAgent: PublicAgent = toPublicAgent(agent);
  const agentUrl = `${siteConfig.url}/agents/${agent.slug}`;

  return (
    <div className="container py-8 sm:py-10">
      <Seo
        title={agent.name}
        description={agent.shortDescription}
        path={`/agents/${agent.slug}`}
      />

      <AgentHeader agent={publicAgent} agentUrl={agentUrl} />

      {/* Three-column layout on desktop; reflows on mobile with the compact
          details above the chat and the full description below. */}
      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="order-3 xl:order-1 xl:col-span-3">
          <div className="xl:sticky xl:top-20">
            <AgentInfoPanel agent={publicAgent} />
          </div>
        </div>

        <div className="order-2 xl:order-2 xl:col-span-6">
          <AgentChat agent={publicAgent} />
        </div>

        <div className="order-1 xl:order-3 xl:col-span-3">
          <div className="xl:sticky xl:top-20">
            <AgentDetailsPanel agent={publicAgent} />
          </div>
        </div>
      </div>

      {/* Information tabs below the chat */}
      <div className="mt-10">
        <AgentTabs agent={publicAgent} />
      </div>
    </div>
  );
}
