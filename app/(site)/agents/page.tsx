import type { Metadata } from "next";
import { toPublicAgent } from "@/types/agent";
import {
  getAgentCategories,
  getAgentTags,
  getPublishedAgents,
} from "@/lib/data/agents";
import { AgentDirectory } from "@/components/agents/AgentDirectory";

export const metadata: Metadata = {
  title: "Agent Directory",
  description:
    "Browse production-focused AI agents across security, RAG, cloud architecture, observability, data engineering, and multi-agent systems. Search, filter, and try each agent live.",
  alternates: { canonical: "/agents" },
};

export default async function AgentsPage() {
  const [agents, categories, tags] = await Promise.all([
    getPublishedAgents(),
    getAgentCategories(),
    getAgentTags(),
  ]);

  const publicAgents = agents.map(toPublicAgent);

  return (
    <div>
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
        <AgentDirectory
          agents={publicAgents}
          categories={categories}
          tags={tags}
        />
      </section>
    </div>
  );
}
