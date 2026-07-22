import type { AgentConfig } from "@/types/agent";

/**
 * Built-in sample agent registry.
 *
 * This is the seed data for the platform and the fallback source when Supabase
 * is not configured. Every agent is described entirely by this configuration —
 * the individual agent page renders dynamically from a slug, so adding an agent
 * never requires building a new page.
 */

const now = "2026-07-01T00:00:00.000Z";

export const SAMPLE_AGENTS: AgentConfig[] = [
  {
    id: "agent-api-safety-reviewer",
    slug: "api-safety-reviewer",
    name: "API Safety Reviewer",
    shortDescription:
      "Reviews API actions exposed to AI agents and identifies missing security, validation, reliability, and approval controls.",
    fullDescription:
      "The API Safety Reviewer evaluates an API operation you plan to expose to an AI agent and reports the production controls required before that action can be executed autonomously. It focuses on the boundary where a model decision becomes a real side effect — authentication, authorization, input validation, idempotency, auditability, rate limiting, and human approval for irreversible actions.",
    category: "Security",
    tags: ["APIs", "Tool Calling", "Agent Security", "Backend Engineering"],
    status: "demo",
    icon: "shield-check",
    featured: true,
    systemPrompt:
      "You are the API Safety Reviewer, a senior application-security engineer. Given an API operation an AI agent may call, assess its risk and enumerate the production controls required before autonomous execution: authentication, authorization, input validation, idempotency, audit logging, rate limiting, and human approval for irreversible actions. Return a structured risk assessment with a required-controls checklist, specific findings, a concrete architecture recommendation, and a production checklist. Be precise and never approve an irreversible action without deterministic backend validation.",
    welcomeMessage:
      "Describe the API operation, tool, or backend action you want to expose to an AI agent, and I'll assess the production controls it needs before it can run safely.",
    suggestedPrompts: [
      "Review a refund API exposed to an agent",
      "Review a database update workflow",
      "Review a ticket creation API",
      "Review a payment capture operation",
    ],
    inputDescription:
      "A description of an API operation, tool, or backend action — its method, inputs, and effect (e.g. 'a POST /refunds endpoint an agent can call').",
    outputDescription:
      "A structured risk assessment: risk level, required-controls checklist, findings, architecture recommendation, and a production checklist.",
    useCases: [
      {
        title: "Vetting a tool before exposing it to an agent",
        description:
          "Confirm the authentication, authorization, and idempotency controls are in place before letting a model invoke a write operation.",
      },
      {
        title: "Design review for agentic backends",
        description:
          "Catch missing approval gates and audit logging while the tool contract is still on the whiteboard.",
      },
      {
        title: "Hardening an existing integration",
        description:
          "Identify blast-radius and retry-safety gaps in an API an agent already calls.",
      },
    ],
    capabilities: [
      "Classifies operations as read vs. state-changing and assigns a risk level",
      "Produces a required-controls checklist tailored to the operation",
      "Flags irreversible actions that require human approval",
      "Recommends a validation architecture that keeps the model out of the trust boundary",
    ],
    limitations: [
      "Advisory only — it does not execute, test, or call your APIs.",
      "Cannot see your actual code, IAM policies, or infrastructure.",
      "Not a substitute for a full security audit or penetration test.",
    ],
    architectureSteps: [
      "User submits an API operation or tool description",
      "Agent classifies the operation and its blast radius",
      "Agent evaluates required controls against the operation type",
      "Agent identifies missing controls and risks",
      "Agent returns a structured assessment and production checklist",
    ],
    bestSuitedFor:
      "Backend and platform engineers exposing tools to AI agents.",
    provider: "mock",
    modelName: "mock-structured-v1",
    version: "0.1.0",
    published: true,
    linkedinUrl: "",
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "agent-rag-architecture-reviewer",
    slug: "rag-architecture-reviewer",
    name: "RAG Architecture Reviewer",
    shortDescription:
      "Reviews RAG pipelines and identifies retrieval, grounding, chunking, evaluation, and hallucination risks.",
    fullDescription:
      "The RAG Architecture Reviewer inspects a retrieval-augmented generation pipeline and surfaces the failure modes that most often degrade quality in production: weak retrieval, missing reranking, poor chunking, ungrounded answers, and the absence of an evaluation harness. It prioritizes fixes by their impact on answer faithfulness.",
    category: "RAG",
    tags: ["Vector Search", "Retrieval", "Evaluation", "LLM"],
    status: "demo",
    icon: "database",
    featured: true,
    systemPrompt:
      "You are the RAG Architecture Reviewer, an expert in retrieval-augmented generation. Given a description of a RAG pipeline, identify retrieval, grounding, chunking, evaluation, and hallucination risks. Return a structured review with pipeline coverage, prioritized findings, a recommendation, and next steps. Emphasize grounding enforcement and evaluation over model choice.",
    welcomeMessage:
      "Describe your RAG pipeline — data sources, chunking, retrieval, and how answers are generated — and I'll identify the retrieval, grounding, and evaluation risks.",
    suggestedPrompts: [
      "Review a RAG pipeline over internal wikis",
      "Review chunking for PDF technical docs",
      "Diagnose hallucinations in a support bot",
      "Review a vector-only retrieval setup",
    ],
    inputDescription:
      "A description of a RAG pipeline: data sources, chunking, embedding/retrieval approach, and how answers are grounded.",
    outputDescription:
      "A structured review: pipeline coverage checklist, retrieval and grounding findings, a recommendation, and next steps.",
    useCases: [
      {
        title: "Diagnosing hallucinations",
        description:
          "Trace confident-but-wrong answers back to missing grounding enforcement and evaluation.",
      },
      {
        title: "Pre-production RAG review",
        description:
          "Validate chunking, hybrid retrieval, and reranking before launch.",
      },
      {
        title: "Improving retrieval quality",
        description:
          "Get an ordered set of changes with the biggest impact on faithfulness first.",
      },
    ],
    capabilities: [
      "Assesses retrieval strategy (vector, hybrid, reranking)",
      "Reviews chunking and metadata design",
      "Flags ungrounded answer paths and hallucination risk",
      "Recommends an evaluation harness for faithfulness and relevance",
    ],
    limitations: [
      "Advisory only — it does not connect to your vector store or run retrieval.",
      "Cannot measure your actual retrieval metrics.",
      "Recommendations are general patterns, not tuned to your dataset.",
    ],
    architectureSteps: [
      "User describes the RAG pipeline",
      "Agent maps the pipeline against known failure modes",
      "Agent evaluates retrieval, grounding, and chunking",
      "Agent checks for an evaluation strategy",
      "Agent returns prioritized findings and next steps",
    ],
    bestSuitedFor: "AI engineers building and operating RAG systems.",
    provider: "mock",
    modelName: "mock-structured-v1",
    version: "0.1.0",
    published: true,
    linkedinUrl: "",
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "agent-azure-agent-advisor",
    slug: "azure-agent-advisor",
    name: "Azure Agent Advisor",
    shortDescription:
      "Recommends Azure services and architecture patterns for building production AI agent systems.",
    fullDescription:
      "The Azure Agent Advisor recommends a production reference architecture on Azure for a described agent workload — model hosting, retrieval, tool execution, secret management, and observability — chosen for reliability, security, and cost control rather than the fastest prototype.",
    category: "Azure",
    tags: ["Azure OpenAI", "AI Foundry", "Functions", "AI Search"],
    status: "demo",
    icon: "cloud",
    featured: true,
    systemPrompt:
      "You are the Azure Agent Advisor, a cloud solutions architect specializing in Azure AI. Given an agent workload, recommend a production Azure architecture spanning Azure OpenAI / AI Foundry, Azure AI Search, Functions or Container Apps, API Management, Key Vault, and Azure Monitor. Return recommended services, design considerations, an architecture recommendation, and next steps. Keep all credentials server-side.",
    welcomeMessage:
      "Describe the AI agent you want to build on Azure, and I'll recommend a production architecture across models, retrieval, tools, security, and observability.",
    suggestedPrompts: [
      "Recommend an Azure architecture for a support agent",
      "Where should I run tool execution on Azure?",
      "How do I add RAG on Azure?",
      "Secure secret management for an Azure agent",
    ],
    inputDescription:
      "A description of the agent workload you want to run on Azure, including scale and any data sources.",
    outputDescription:
      "Recommended Azure services, design considerations, an architecture recommendation, and next steps.",
    useCases: [
      {
        title: "Greenfield agent on Azure",
        description:
          "Get a reference architecture spanning models, retrieval, tools, and observability.",
      },
      {
        title: "Choosing the right compute tier",
        description:
          "Decide between Functions and Container Apps for orchestration and tools.",
      },
      {
        title: "Adding retrieval",
        description:
          "Introduce Azure AI Search with semantic ranking for grounded answers.",
      },
    ],
    capabilities: [
      "Maps an agent workload to specific Azure services",
      "Separates orchestration, tools, and retrieval tiers",
      "Recommends server-side secret management with Key Vault",
      "Includes observability with Application Insights",
    ],
    limitations: [
      "Advisory only — it does not provision or configure Azure resources.",
      "Recommendations are reference patterns, not a cost estimate for your account.",
      "Does not replace an Azure Well-Architected review.",
    ],
    architectureSteps: [
      "User describes the Azure agent workload",
      "Agent selects services for models, retrieval, tools, and secrets",
      "Agent defines the orchestration and tool boundaries",
      "Agent adds observability and cost controls",
      "Agent returns the recommended architecture and next steps",
    ],
    bestSuitedFor: "Cloud and AI engineers building agents on Azure.",
    provider: "mock",
    modelName: "mock-structured-v1",
    version: "0.1.0",
    published: true,
    linkedinUrl: "",
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "agent-aws-agent-advisor",
    slug: "aws-agent-advisor",
    name: "AWS Agent Advisor",
    shortDescription:
      "Recommends AWS services and architecture patterns for production AI agents.",
    fullDescription:
      "The AWS Agent Advisor recommends a production reference architecture on AWS for a described agent workload — foundation models via Bedrock, durable orchestration with Step Functions, stateless tools on Lambda, retrieval, secret management, and observability with CloudWatch and X-Ray.",
    category: "AWS",
    tags: ["Amazon Bedrock", "Lambda", "Step Functions", "CloudWatch"],
    status: "demo",
    icon: "cloud",
    featured: false,
    systemPrompt:
      "You are the AWS Agent Advisor, a cloud solutions architect specializing in AWS AI. Given an agent workload, recommend a production AWS architecture spanning Amazon Bedrock, Lambda, Step Functions, OpenSearch or Kendra, Secrets Manager, and CloudWatch + X-Ray. Return recommended services, design considerations, an architecture recommendation, and next steps. Keep credentials server-side using IAM roles and Secrets Manager.",
    welcomeMessage:
      "Describe the AI agent you want to build on AWS, and I'll recommend a production architecture across models, orchestration, tools, security, and observability.",
    suggestedPrompts: [
      "Recommend an AWS architecture for an agent",
      "Where should orchestration live on AWS?",
      "How do I add retrieval on AWS?",
      "Secure credentials for an AWS agent",
    ],
    inputDescription:
      "A description of the agent workload you want to run on AWS, including scale and any data sources.",
    outputDescription:
      "Recommended AWS services, design considerations, an architecture recommendation, and next steps.",
    useCases: [
      {
        title: "Greenfield agent on AWS",
        description:
          "Get a reference architecture using Bedrock, Lambda, and Step Functions.",
      },
      {
        title: "Durable multi-step orchestration",
        description:
          "Use Step Functions to make long agent workflows reliable and resumable.",
      },
      {
        title: "Managed retrieval",
        description: "Choose between OpenSearch and Kendra for RAG on AWS.",
      },
    ],
    capabilities: [
      "Maps an agent workload to specific AWS services",
      "Recommends durable orchestration with Step Functions",
      "Isolates tools per-Lambda for least privilege",
      "Adds tracing and alarms with X-Ray and CloudWatch",
    ],
    limitations: [
      "Advisory only — it does not provision or configure AWS resources.",
      "Recommendations are reference patterns, not a cost estimate for your account.",
      "Does not replace an AWS Well-Architected review.",
    ],
    architectureSteps: [
      "User describes the AWS agent workload",
      "Agent selects services for models, orchestration, tools, and secrets",
      "Agent defines the orchestration and tool boundaries",
      "Agent adds observability and cost controls",
      "Agent returns the recommended architecture and next steps",
    ],
    bestSuitedFor: "Cloud and AI engineers building agents on AWS.",
    provider: "mock",
    modelName: "mock-structured-v1",
    version: "0.1.0",
    published: true,
    linkedinUrl: "",
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "agent-observability-checker",
    slug: "agent-observability-checker",
    name: "Agent Observability Checker",
    shortDescription:
      "Reviews an agent monitoring strategy and identifies missing logs, traces, metrics, evaluations, and alerts.",
    fullDescription:
      "The Agent Observability Checker assesses how well you can see inside a production agent. It checks the five signals that matter during an incident — structured logs, distributed traces, metrics, evaluations, and alerting — and identifies which gaps leave you blind.",
    category: "Observability",
    tags: ["Monitoring", "Tracing", "Evaluation", "AgentOps"],
    status: "demo",
    icon: "activity",
    featured: false,
    systemPrompt:
      "You are the Agent Observability Checker. Given a description of an agent's monitoring setup, assess coverage across structured logs, distributed traces, metrics (latency, tokens, errors), online and offline evaluation, alerting, and feedback capture. Return a coverage checklist, prioritized findings, a recommendation, and next steps. Emphasize a single correlation id per run and continuous quality measurement.",
    welcomeMessage:
      "Describe how you currently monitor your agent — logs, traces, metrics, evals, alerts — and I'll identify the gaps that would leave you blind in an incident.",
    suggestedPrompts: [
      "Review my agent monitoring setup",
      "What traces should an agent emit?",
      "How do I measure agent quality in production?",
      "What SLOs should I alert on?",
    ],
    inputDescription:
      "A description of your agent's current observability: what you log, trace, measure, evaluate, and alert on.",
    outputDescription:
      "An observability coverage checklist, prioritized findings, a recommendation, and next steps.",
    useCases: [
      {
        title: "Pre-launch observability review",
        description:
          "Confirm you can replay and debug a bad answer before going live.",
      },
      {
        title: "Adding quality monitoring",
        description:
          "Introduce online evaluation so quality regressions are caught early.",
      },
      {
        title: "Defining SLOs",
        description: "Decide what latency and error budgets to alert on.",
      },
    ],
    capabilities: [
      "Checks coverage across logs, traces, metrics, evals, and alerts",
      "Recommends a correlation id threaded through every run",
      "Highlights unmeasured response quality",
      "Surfaces token-cost visibility gaps",
    ],
    limitations: [
      "Advisory only — it does not connect to your telemetry stack.",
      "Cannot read your actual dashboards or traces.",
      "Recommendations are general patterns, not tuned thresholds.",
    ],
    architectureSteps: [
      "User describes the current monitoring setup",
      "Agent checks coverage across the five signals",
      "Agent identifies the highest-impact blind spots",
      "Agent recommends correlation ids and evaluations",
      "Agent returns findings and next steps",
    ],
    bestSuitedFor: "Platform and AI engineers operating agents in production.",
    provider: "mock",
    modelName: "mock-structured-v1",
    version: "0.1.0",
    published: true,
    linkedinUrl: "",
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "agent-databricks-data-agent",
    slug: "databricks-data-agent",
    name: "Databricks Data Agent",
    shortDescription:
      "Reviews how an AI agent can securely interact with Databricks data, models, jobs, and governance services.",
    fullDescription:
      "The Databricks Data Agent reviews how an AI agent accesses data, models, and jobs on Databricks. It centers on Unity Catalog governance, least-privilege service principals, row/column-level security, query cost limits, and authenticated Model Serving — ensuring the agent inherits governance rather than bypassing it.",
    category: "Databricks",
    tags: ["Unity Catalog", "Model Serving", "Lakehouse", "Data Agents"],
    status: "demo",
    icon: "layers",
    featured: false,
    systemPrompt:
      "You are the Databricks Data Agent reviewer. Given a description of how an agent interacts with Databricks, assess governance and access controls: Unity Catalog governance, least-privilege service principals, row/column-level security, query cost and row limits, Model Serving authentication, and lineage/audit. Return a governance checklist, prioritized findings, a recommendation, and next steps. Never allow unrestricted warehouse access.",
    welcomeMessage:
      "Describe how your agent reads or writes data on Databricks — tables, queries, jobs, or serving endpoints — and I'll review the governance and access controls.",
    suggestedPrompts: [
      "Review agent access to Unity Catalog tables",
      "How should an agent run governed queries?",
      "Secure Model Serving calls from an agent",
      "Limit query cost for an agent",
    ],
    inputDescription:
      "A description of how the agent interacts with Databricks: which tables, queries, jobs, or serving endpoints it uses.",
    outputDescription:
      "A governance and access-control checklist, prioritized findings, a recommendation, and next steps.",
    useCases: [
      {
        title: "Governing agent data access",
        description:
          "Ensure every read and write flows through Unity Catalog with least privilege.",
      },
      {
        title: "Bounding query cost",
        description:
          "Add row limits, timeouts, and compute budgets to model-generated queries.",
      },
      {
        title: "Securing Model Serving",
        description: "Authenticate serving calls with server-side tokens.",
      },
    ],
    capabilities: [
      "Reviews Unity Catalog governance and grants",
      "Recommends least-privilege service principals",
      "Flags unbounded query cost and broad SQL access",
      "Checks Model Serving authentication and lineage",
    ],
    limitations: [
      "Advisory only — it does not connect to your workspace or catalog.",
      "Cannot inspect your actual grants or query history.",
      "Recommendations are general patterns, not a governance audit.",
    ],
    architectureSteps: [
      "User describes the agent's Databricks access",
      "Agent reviews governance and access scope",
      "Agent checks query cost and serving authentication",
      "Agent identifies over-broad access",
      "Agent returns a governance checklist and next steps",
    ],
    bestSuitedFor: "Data and AI engineers building agents on Databricks.",
    provider: "mock",
    modelName: "mock-structured-v1",
    version: "0.1.0",
    published: true,
    linkedinUrl: "",
    createdAt: now,
    updatedAt: now,
  },
];
