import * as React from "react";
import { toPublicAgent, type PublicAgent } from "@/types/agent";
import {
  getAgentCategories,
  getAgentTags,
  getPublishedAgents,
} from "@/lib/data/agents";
import { AgentDirectory } from "@/components/agents/AgentDirectory";
import { Seo } from "@/components/shared/Seo";
import { AgentGridSkeleton } from "@/components/shared/states";
import { Skeleton } from "@/components/ui/skeleton";

export default function AgentsPage() {
  const [loading, setLoading] = React.useState(true);
  const [agents, setAgents] = React.useState<PublicAgent[]>([]);
  const [categories, setCategories] = React.useState<string[]>([]);
  const [tags, setTags] = React.useState<string[]>([]);

  React.useEffect(() => {
    let cancelled = false;
    Promise.all([
      getPublishedAgents(),
      getAgentCategories(),
      getAgentTags(),
    ]).then(([allAgents, allCategories, allTags]) => {
      if (cancelled) return;
      setAgents(allAgents.map(toPublicAgent));
      setCategories(allCategories);
      setTags(allTags);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <Seo
        title="Agent Directory"
        description="Browse production-focused AI agents across security, RAG, cloud architecture, observability, data engineering, and multi-agent systems. Search, filter, and try each agent live."
        path="/agents"
      />

      {/* Page header */}
      <section className="border-b bg-muted/30">
        <div className="container py-12 sm:py-16">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Agent Directory
          </h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Explore interactive, production-focused AI agents. Each one is a
            reusable, configuration-driven demo — try it, read its architecture,
            and understand the controls it recommends.
          </p>
        </div>
      </section>

      <section className="container py-10 sm:py-12">
        {loading ? (
          <div>
            <Skeleton className="h-10 w-full" />
            <div className="mt-8">
              <AgentGridSkeleton count={6} />
            </div>
          </div>
        ) : (
          <AgentDirectory agents={agents} categories={categories} tags={tags} />
        )}
      </section>
    </div>
  );
}
