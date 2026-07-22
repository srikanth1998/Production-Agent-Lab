import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { toPublicAgent } from "@/types/agent";
import { getPublishedAgentBySlug } from "@/lib/data/agents";
import { SAMPLE_AGENTS } from "@/lib/data/sample-agents";
import { siteConfig } from "@/lib/config";
import { AgentHeader } from "@/components/agents/AgentHeader";
import { AgentInfoPanel } from "@/components/agents/AgentInfoPanel";
import { AgentDetailsPanel } from "@/components/agents/AgentDetailsPanel";
import { AgentTabs } from "@/components/agents/AgentTabs";
import { AgentChat } from "@/components/chat/AgentChat";

// Pre-render known sample agents; allow new (DB-backed) slugs at request time.
export const dynamicParams = true;

export function generateStaticParams() {
  return SAMPLE_AGENTS.filter((a) => a.published).map((a) => ({
    slug: a.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const agent = await getPublishedAgentBySlug(slug);
  if (!agent) {
    return { title: "Agent not found" };
  }
  const url = `${siteConfig.url}/agents/${agent.slug}`;
  const title = agent.name;
  const description = agent.shortDescription;

  return {
    title,
    description,
    alternates: { canonical: `/agents/${agent.slug}` },
    openGraph: {
      title: `${title} | ${siteConfig.name}`,
      description,
      url,
      type: "website",
      // og:image is injected automatically from the colocated opengraph-image.tsx
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${siteConfig.name}`,
      description,
    },
  };
}

export default async function AgentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const agent = await getPublishedAgentBySlug(slug);
  if (!agent) notFound();

  const publicAgent = toPublicAgent(agent);
  const agentUrl = `${siteConfig.url}/agents/${agent.slug}`;

  return (
    <div className="container py-8 sm:py-10">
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
