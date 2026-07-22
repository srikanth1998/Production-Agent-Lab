import type { LearningPost } from "@/types/post";

/**
 * Seed learning posts for the LinkedIn learning series. Each post links to a
 * live agent so a reader can move from the write-up to the running demo.
 */
export const SAMPLE_POSTS: LearningPost[] = [
  {
    id: "post-api-controls",
    slug: "production-controls-for-agent-api-calls",
    title: "Production Controls for Agent API Calls",
    summary:
      "Before you let an AI agent call an API, six controls decide whether it is safe: authentication, authorization, validation, idempotency, audit logging, and human approval for irreversible actions. This post walks through each and why the model must never be the last line of defense.",
    topic: "Agent Security",
    relatedAgentSlug: "api-safety-reviewer",
    linkedinUrl: "https://www.linkedin.com/",
    publishedDate: "2026-07-14",
    tags: ["Agent Security", "APIs", "Tool Calling"],
  },
  {
    id: "post-rag-grounding",
    slug: "why-your-rag-system-still-hallucinates",
    title: "Why Your RAG System Still Hallucinates",
    summary:
      "Most RAG hallucinations are not a model problem — they are a grounding problem. This post covers hybrid retrieval, reranking, citation-grounded answers, and the small evaluation set that finally makes quality measurable.",
    topic: "RAG",
    relatedAgentSlug: "rag-architecture-reviewer",
    linkedinUrl: "https://www.linkedin.com/",
    publishedDate: "2026-07-10",
    tags: ["RAG", "Retrieval", "Evaluation"],
  },
  {
    id: "post-azure-reference",
    slug: "a-reference-architecture-for-azure-ai-agents",
    title: "A Reference Architecture for Azure AI Agents",
    summary:
      "How to assemble a production agent on Azure: Azure OpenAI for models, AI Search for retrieval, Container Apps for orchestration, API Management as a tool gateway, Key Vault for secrets, and Application Insights for observability.",
    topic: "Azure",
    relatedAgentSlug: "azure-agent-advisor",
    linkedinUrl: "https://www.linkedin.com/",
    publishedDate: "2026-07-06",
    tags: ["Azure", "Cloud Architecture", "Agents"],
  },
  {
    id: "post-observability",
    slug: "five-signals-every-production-agent-needs",
    title: "Five Signals Every Production Agent Needs",
    summary:
      "Logs, traces, metrics, evaluations, and alerts — the five signals that decide whether you can debug an agent at 2am. This post explains what each should capture and why one correlation id per run changes everything.",
    topic: "Observability",
    relatedAgentSlug: "agent-observability-checker",
    linkedinUrl: "https://www.linkedin.com/",
    publishedDate: "2026-07-02",
    tags: ["Observability", "AgentOps", "Evaluation"],
  },
];
