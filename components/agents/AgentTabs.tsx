"use client";

import {
  GitBranch,
  Layers,
  ListChecks,
  MessageSquare,
  ShieldAlert,
} from "lucide-react";
import type { PublicAgent } from "@/types/agent";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArchitectureDiagram,
  StepList,
} from "@/components/agents/ArchitectureDiagram";
import { AgentFeedbackForm } from "@/components/agents/AgentFeedbackForm";

/** Runtime data-flow steps shown in the Architecture tab. */
const RUNTIME_FLOW = [
  "User",
  "Next.js Interface",
  "Backend API Route",
  "Agent Orchestrator",
  "LLM Provider",
  "Approved Tools",
  "Structured Response",
];

export function AgentTabs({ agent }: { agent: PublicAgent }) {
  return (
    <Tabs defaultValue="how" className="w-full">
      <TabsList>
        <TabsTrigger value="how">
          <ListChecks className="h-4 w-4" />
          How It Works
        </TabsTrigger>
        <TabsTrigger value="architecture">
          <GitBranch className="h-4 w-4" />
          Architecture
        </TabsTrigger>
        <TabsTrigger value="use-cases">
          <Layers className="h-4 w-4" />
          Use Cases
        </TabsTrigger>
        <TabsTrigger value="limitations">
          <ShieldAlert className="h-4 w-4" />
          Limitations
        </TabsTrigger>
        <TabsTrigger value="feedback">
          <MessageSquare className="h-4 w-4" />
          Feedback
        </TabsTrigger>
      </TabsList>

      <TabsContent value="how">
        <Card>
          <CardContent className="p-6">
            <h3 className="mb-4 text-base font-semibold">
              How {agent.name} works
            </h3>
            <StepList steps={agent.architectureSteps} />
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="architecture">
        <Card>
          <CardContent className="p-6">
            <h3 className="mb-1 text-base font-semibold">Runtime architecture</h3>
            <p className="mb-6 text-sm text-muted-foreground">
              Requests flow through a server-side orchestrator. Credentials and
              the system prompt never reach the browser, and tools run only from
              a per-agent allowlist.
            </p>
            <ArchitectureDiagram steps={RUNTIME_FLOW} />
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="use-cases">
        <div className="grid gap-4 sm:grid-cols-2">
          {agent.useCases.map((useCase) => (
            <Card key={useCase.title}>
              <CardContent className="p-5">
                <h4 className="text-sm font-semibold">{useCase.title}</h4>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {useCase.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </TabsContent>

      <TabsContent value="limitations">
        <Card>
          <CardContent className="p-6">
            <h3 className="mb-4 text-base font-semibold">
              What this agent cannot do
            </h3>
            <ul className="space-y-3">
              {agent.limitations.map((l) => (
                <li key={l} className="flex gap-3 text-sm">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                  <span className="text-muted-foreground">{l}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="feedback">
        <Card>
          <CardContent className="p-6">
            <h3 className="mb-4 text-base font-semibold">Share feedback</h3>
            <AgentFeedbackForm agentSlug={agent.slug} />
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
