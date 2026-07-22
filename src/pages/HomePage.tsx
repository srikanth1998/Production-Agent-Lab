import * as React from "react";
import { Link } from "react-router-dom";
import {
  Boxes,
  Cloud,
  Database,
  GitBranch,
  ShieldCheck,
  Workflow,
} from "lucide-react";
import { toPublicAgent, type PublicAgent } from "@/types/agent";
import { getFeaturedAgents, getRecentAgents } from "@/lib/data/agents";
import { getRecentLearningPosts } from "@/lib/data/posts";
import type { LearningPost } from "@/types/post";
import { HeroSection } from "@/components/hero/HeroSection";
import { AgentGrid } from "@/components/agents/AgentGrid";
import { LearningPostCard } from "@/components/posts/LearningPostCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Button } from "@/components/ui/button";
import { Seo } from "@/components/shared/Seo";
import { AgentGridSkeleton } from "@/components/shared/states";

const DOMAINS = [
  { icon: ShieldCheck, label: "Agent Security" },
  { icon: Database, label: "RAG Systems" },
  { icon: Cloud, label: "Cloud Architecture" },
  { icon: Workflow, label: "Agentic Workflows" },
  { icon: GitBranch, label: "Observability" },
  { icon: Boxes, label: "Multi-Agent Systems" },
];

export default function HomePage() {
  const [loading, setLoading] = React.useState(true);
  const [featured, setFeatured] = React.useState<PublicAgent[]>([]);
  const [recent, setRecent] = React.useState<PublicAgent[]>([]);
  const [posts, setPosts] = React.useState<LearningPost[]>([]);

  React.useEffect(() => {
    let cancelled = false;
    Promise.all([
      getFeaturedAgents(6),
      getRecentAgents(3),
      getRecentLearningPosts(3),
    ]).then(([featuredAgents, recentAgents, recentPosts]) => {
      if (cancelled) return;
      setFeatured(featuredAgents.map(toPublicAgent));
      setRecent(recentAgents.map(toPublicAgent));
      setPosts(recentPosts);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <Seo path="/" />
      <HeroSection />

      {/* Domain strip */}
      <section className="border-b bg-muted/30">
        <div className="container flex flex-wrap items-center justify-center gap-x-8 gap-y-4 py-6">
          {DOMAINS.map((d) => (
            <div
              key={d.label}
              className="inline-flex items-center gap-2 text-sm text-muted-foreground"
            >
              <d.icon className="h-4 w-4 text-primary" />
              {d.label}
            </div>
          ))}
        </div>
      </section>

      {/* Featured agents */}
      <section className="container py-16 sm:py-20">
        <SectionHeading
          eyebrow="Featured"
          title="Interactive agents you can try now"
          description="Each agent explains its purpose, architecture, inputs, outputs, and limitations — then lets you run it against your own scenario."
          action={{ label: "View all agents", href: "/agents" }}
        />
        <div className="mt-10">
          {loading ? <AgentGridSkeleton count={6} /> : <AgentGrid agents={featured} />}
        </div>
      </section>

      {/* Recently added */}
      {!loading && recent.length > 0 && (
        <section className="border-y bg-muted/30">
          <div className="container py-16 sm:py-20">
            <SectionHeading
              eyebrow="Recently added"
              title="New to the lab"
              action={{ label: "Browse directory", href: "/agents" }}
            />
            <div className="mt-10">
              <AgentGrid agents={recent} />
            </div>
          </div>
        </section>
      )}

      {/* Learning posts */}
      {!loading && posts.length > 0 && (
        <section className="container py-16 sm:py-20">
          <SectionHeading
            eyebrow="Learning series"
            title="From the LinkedIn learning posts"
            description="Every post pairs a written breakdown with a live agent you can try."
            action={{ label: "All posts", href: "/posts" }}
          />
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {posts.map((post) => (
              <LearningPostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      )}

      {/* About */}
      <section className="border-t bg-navy text-navy-foreground">
        <div className="container grid gap-8 py-16 sm:py-20 lg:grid-cols-[1.5fr_1fr] lg:items-center">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-primary">About</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              A public engineering workspace for production AI agents
            </h2>
            <p className="mt-4 text-navy-foreground/75">
              Production Agent Lab is a public engineering workspace for building
              and demonstrating production-focused AI agents across cloud, data,
              and enterprise systems. The platform is reusable by design — new
              agents are added from configuration, each getting its own
              shareable page, architecture write-up, and interactive demo.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button
                asChild
                variant="outline"
                className="border-navy-foreground/20 bg-transparent text-navy-foreground hover:bg-navy-foreground/10 hover:text-navy-foreground"
              >
                <Link to="/about">Learn more</Link>
              </Button>
              <Button asChild>
                <Link to="/agents">Explore agents</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
