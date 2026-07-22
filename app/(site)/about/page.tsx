import type { Metadata } from "next";
import Link from "next/link";
import {
  Boxes,
  Layers,
  Lock,
  Plug,
  ShieldCheck,
  Workflow,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: "About",
  description:
    "Production Agent Lab is a public engineering workspace for building and demonstrating production-focused AI agents across cloud, data, and enterprise systems.",
  alternates: { canonical: "/about" },
};

const PRINCIPLES = [
  {
    icon: Layers,
    title: "Reusable by configuration",
    body: "Every agent is defined by configuration and rendered by one dynamic page. Adding an agent never means building a new page.",
  },
  {
    icon: Plug,
    title: "Provider-agnostic",
    body: "A single provider interface abstracts OpenAI, Azure OpenAI, AWS Bedrock, and Databricks. The frontend never depends on a specific model backend.",
  },
  {
    icon: ShieldCheck,
    title: "Advisory and safe",
    body: "Public demo agents are advisory only. They never execute payments, delete records, deploy infrastructure, or touch production systems.",
  },
  {
    icon: Lock,
    title: "Secrets stay server-side",
    body: "API keys and system prompts never reach the browser. Tools run only from a per-agent allowlist with validated inputs.",
  },
  {
    icon: Workflow,
    title: "Structured, not chatty",
    body: "Responses come back as risk levels, checklists, findings, and recommendations — the way an engineer would actually review a system.",
  },
  {
    icon: Boxes,
    title: "Built to grow",
    body: "Conversations, feedback, and analytics are tracked from day one so new agents can be measured and improved continuously.",
  },
];

export default function AboutPage() {
  return (
    <div>
      <section className="border-b bg-navy text-navy-foreground">
        <div className="container py-16 sm:py-20">
          <p className="text-sm font-medium text-primary">About</p>
          <h1 className="mt-2 max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl">
            A public engineering workspace for production AI agents
          </h1>
          <p className="mt-4 max-w-2xl text-navy-foreground/75">
            Production Agent Lab is a public engineering workspace for building
            and demonstrating production-focused AI agents across cloud, data,
            and enterprise systems. It is designed for engineers evaluating how
            real agentic systems handle security, reliability, retrieval,
            observability, and cost — with interactive demos, not slideware.
          </p>
        </div>
      </section>

      <section className="container py-14 sm:py-16">
        <h2 className="text-2xl font-semibold tracking-tight">
          Principles behind the platform
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PRINCIPLES.map((p) => (
            <Card key={p.title}>
              <CardContent className="p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <p.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-semibold">{p.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{p.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-t bg-muted/30">
        <div className="container flex flex-col items-start gap-4 py-14 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold">
              Explore the agents
            </h2>
            <p className="mt-1 text-muted-foreground">
              Try an interactive agent or follow the learning series on LinkedIn.
            </p>
          </div>
          <div className="flex gap-3">
            <Button asChild>
              <Link href="/agents">Browse agents</Link>
            </Button>
            <Button asChild variant="outline">
              <a
                href={siteConfig.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                View LinkedIn
              </a>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
