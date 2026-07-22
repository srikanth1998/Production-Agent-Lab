/**
 * Deterministic mock response engine.
 *
 * Produces realistic, agent-specific structured responses driven by simple
 * keyword detection. This lets the entire interface — chat, structured cards,
 * feedback, analytics — be exercised end to end before any real LLM is wired
 * in. Each generator returns the same StructuredAgentResponse shape the live
 * providers are expected to produce.
 */

import type { AgentConfig } from "@/types/agent";
import type {
  RiskLevel,
  StructuredAgentResponse,
} from "@/types/chat";

interface MockContext {
  agent: AgentConfig;
  message: string;
  lower: string;
}

function has(lower: string, ...keywords: string[]): boolean {
  return keywords.some((k) => lower.includes(k));
}

/** Determine an operation risk profile from the user's scenario text. */
function detectRisk(lower: string): {
  level: RiskLevel;
  operationType: string;
} {
  if (
    has(
      lower,
      "delete",
      "drop",
      "refund",
      "payment",
      "charge",
      "wire",
      "transfer",
      "deploy",
      "terminate",
      "production db",
      "database update",
      "update database",
    )
  ) {
    return { level: "high", operationType: "Write / state-changing operation" };
  }
  if (has(lower, "update", "create", "insert", "write", "modify", "ticket", "email", "notify")) {
    return { level: "medium", operationType: "Write operation" };
  }
  if (has(lower, "read", "get", "list", "search", "query", "lookup", "fetch")) {
    return { level: "low", operationType: "Read-only operation" };
  }
  return { level: "medium", operationType: "Mixed operation" };
}

/* -------------------------------------------------------------------------- */
/*  Category generators                                                        */
/* -------------------------------------------------------------------------- */

function apiSafetyResponse(ctx: MockContext): StructuredAgentResponse {
  const { level, operationType } = detectRisk(ctx.lower);
  const isHigh = level === "high";
  const isWrite = level !== "low";

  return {
    headline: "API Safety Review",
    sections: [
      {
        kind: "summary",
        body: `I evaluated the described operation as a ${operationType.toLowerCase()}. Below are the production controls an AI agent should have in place before it is allowed to invoke this action, along with the highest-priority gaps to close first.`,
      },
      {
        kind: "risk",
        level,
        operationType,
        body: isHigh
          ? "This operation changes durable state and is effectively irreversible. It must never be executed directly from a model decision without deterministic backend validation and, for the highest-impact variants, human approval."
          : isWrite
            ? "This operation mutates state. It requires validation, authorization, and auditability before an agent can call it autonomously."
            : "This is a read path. Primary concerns are authorization scoping, data minimization, and preventing sensitive data from leaking into model context.",
      },
      {
        kind: "checklist",
        title: "Required controls",
        items: [
          { label: "Authentication", present: false, note: "Verify caller identity on every tool invocation." },
          { label: "Role-based authorization", present: false, note: "Scope the agent to the minimum permissions it needs." },
          { label: "Input validation", present: false, note: "Validate against a strict schema server-side, not in the prompt." },
          { label: "Idempotency key", present: isWrite ? false : null, note: isWrite ? "Prevent duplicate execution on retries." : "Not required for reads." },
          { label: "Audit logging", present: false, note: "Log actor, inputs, decision, and outcome." },
          { label: "Human approval", present: isHigh ? false : null, note: isHigh ? "Require an approver for irreversible actions." : "Optional for lower-risk actions." },
          { label: "Rate limiting", present: false, note: "Bound blast radius from a mis-behaving loop." },
        ],
      },
      {
        kind: "findings",
        title: "Key findings",
        items: [
          {
            title: "Model output is treated as an instruction, not a proposal",
            detail:
              "Let the LLM propose the action and its arguments, but require a deterministic backend to re-validate every field before execution. The model must never be the last line of defense.",
            severity: isHigh ? "high" : "medium",
          },
          {
            title: isWrite ? "Retries can double-execute" : "Over-broad read scope",
            detail: isWrite
              ? "Without an idempotency key, a network retry or agent loop can execute the same write twice. Require a client-supplied idempotency token enforced at the data layer."
              : "Reads frequently return more than the agent needs. Project only required fields and apply row-level security so the agent cannot page through unrelated records.",
            severity: isWrite ? "high" : "medium",
          },
          {
            title: "No blast-radius limit",
            detail:
              "Add per-agent and per-session quotas so a runaway plan cannot fan out into thousands of calls.",
            severity: "medium",
          },
        ],
      },
      {
        kind: "recommendation",
        title: "Architecture recommendation",
        body: "Allow the LLM to propose the action, but require deterministic backend validation, authorization, and (for high-risk operations) an explicit human approval step before execution. Keep the tool contract narrow: one operation, one strict schema, one owner.",
      },
      {
        kind: "steps",
        title: "Production checklist",
        items: [
          "Define a strict JSON schema for the tool and reject anything that does not conform.",
          "Enforce authentication and least-privilege authorization at the tool boundary.",
          isWrite
            ? "Require an idempotency key and make the write safe to retry."
            : "Project minimal fields and apply row-level security to the read.",
          "Emit an audit event with actor, inputs, decision, and result.",
          isHigh ? "Gate execution behind human approval for irreversible actions." : "Add rate limits and per-session quotas.",
          "Add an evaluation set of adversarial prompts that attempt to abuse the tool.",
        ],
      },
    ],
  };
}

function ragResponse(ctx: MockContext): StructuredAgentResponse {
  const mentionsEval = has(ctx.lower, "eval", "accuracy", "quality", "hallucinat");
  const mentionsChunk = has(ctx.lower, "chunk", "split", "token", "embedding");

  return {
    headline: "RAG Architecture Review",
    sections: [
      {
        kind: "summary",
        body: "I reviewed the retrieval pipeline for the failure modes that most commonly degrade RAG systems in production: weak retrieval, poor grounding, chunking that destroys context, and the absence of evaluation. Priorities are ordered by impact on answer quality.",
      },
      {
        kind: "risk",
        level: "medium",
        operationType: "Retrieval-augmented generation pipeline",
        body: "The dominant production risk in RAG is confident, ungrounded answers. Grounding enforcement and an evaluation harness matter more than model choice.",
      },
      {
        kind: "checklist",
        title: "Pipeline coverage",
        items: [
          { label: "Query rewriting / expansion", present: false, note: "Improve recall for underspecified questions." },
          { label: "Hybrid retrieval (vector + keyword)", present: false, note: "Pure vector search misses exact-match terms." },
          { label: "Reranking", present: false, note: "Reorder candidates before they hit the context window." },
          { label: "Grounding / citation enforcement", present: false, note: "Require the answer to cite retrieved chunks." },
          { label: "Chunking strategy", present: mentionsChunk ? false : null, note: "Chunk on semantic boundaries with overlap." },
          { label: "Evaluation harness", present: mentionsEval ? false : null, note: "Measure faithfulness and context relevance." },
        ],
      },
      {
        kind: "findings",
        title: "Retrieval & grounding findings",
        items: [
          {
            title: "Hallucination risk without grounding enforcement",
            detail:
              "If the model is free to answer without citing retrieved context, it will fill gaps with plausible fabrication. Constrain the answer to retrieved evidence and return an explicit 'not found' path.",
            severity: "high",
          },
          {
            title: "Chunking likely fragments meaning",
            detail:
              "Fixed-size character chunks split tables, code, and clauses mid-thought. Chunk on structural boundaries, add overlap, and attach source metadata to every chunk.",
            severity: "medium",
          },
          {
            title: "No retrieval quality signal",
            detail:
              "Without measuring context relevance and answer faithfulness you cannot tell whether a change helped. Add an offline eval set with labeled questions.",
            severity: mentionsEval ? "high" : "medium",
          },
        ],
      },
      {
        kind: "recommendation",
        title: "Recommendation",
        body: "Adopt hybrid retrieval with a reranker, enforce citation-grounded answers with an explicit abstain path, and stand up a small faithfulness/relevance eval set before tuning anything else.",
      },
      {
        kind: "steps",
        title: "Recommended next steps",
        items: [
          "Instrument retrieval to log query, retrieved chunk ids, and scores.",
          "Add a reranking stage and measure context relevance before vs. after.",
          "Enforce grounded answers with citations and an abstain response.",
          "Build a 30–50 question eval set and track faithfulness over time.",
        ],
      },
    ],
  };
}

function cloudAdvisorResponse(
  ctx: MockContext,
  cloud: "Azure" | "AWS",
): StructuredAgentResponse {
  const azure = cloud === "Azure";
  const services = azure
    ? [
        "Azure OpenAI / Azure AI Foundry — model hosting and agent orchestration",
        "Azure AI Search — hybrid vector + keyword retrieval for RAG",
        "Azure Functions / Container Apps — stateless tool execution",
        "Azure API Management — throttling, auth, and a safe tool gateway",
        "Azure Key Vault — server-side secret storage for provider keys",
        "Azure Monitor + Application Insights — tracing, metrics, and alerts",
      ]
    : [
        "Amazon Bedrock — managed foundation models and Agents for Bedrock",
        "AWS Lambda — stateless tool execution",
        "Step Functions — durable multi-step agent orchestration",
        "Amazon OpenSearch / Kendra — retrieval for RAG",
        "Secrets Manager — server-side credential storage",
        "CloudWatch + X-Ray — logs, metrics, traces, and alarms",
      ];

  return {
    headline: `${cloud} Agent Architecture Recommendation`,
    sections: [
      {
        kind: "summary",
        body: `Here is a reference ${cloud} architecture for the described agent workload, chosen for production reliability, security, and cost control rather than the fastest possible prototype.`,
      },
      {
        kind: "bullets",
        title: `Recommended ${cloud} services`,
        items: services,
      },
      {
        kind: "risk",
        level: "info",
        operationType: `${cloud} reference architecture`,
        body: `Keep all model and tool credentials server-side (Key Vault / Secrets Manager). The agent orchestrator, not the browser, calls the model and tools.`,
      },
      {
        kind: "findings",
        title: "Design considerations",
        items: [
          {
            title: "Separate orchestration from tools",
            detail: azure
              ? "Run the orchestrator in Container Apps and expose tools through API Management so you can throttle, authenticate, and audit every call independently."
              : "Use Step Functions for orchestration and put each tool behind its own Lambda so failures and permissions are isolated.",
            severity: "info",
          },
          {
            title: "Retrieval is a first-class service",
            detail: azure
              ? "Use Azure AI Search with semantic ranking rather than embedding blobs in application code."
              : "Use OpenSearch (or Kendra for managed) as a dedicated retrieval tier with its own scaling.",
            severity: "info",
          },
          {
            title: "Plan for cost early",
            detail:
              "Token spend dominates. Cache retrieval results, cap context size, and route simple requests to smaller models.",
            severity: "medium",
          },
        ],
      },
      {
        kind: "recommendation",
        title: "Architecture recommendation",
        body: azure
          ? "Front the agent with API Management, orchestrate in Container Apps, retrieve with Azure AI Search, execute tools in Functions, store secrets in Key Vault, and observe with Application Insights."
          : "Orchestrate with Step Functions, serve models via Bedrock, execute tools in Lambda, retrieve with OpenSearch, store secrets in Secrets Manager, and observe with CloudWatch + X-Ray.",
      },
      {
        kind: "steps",
        title: "Recommended next steps",
        items: [
          "Draw the data-flow boundary between orchestrator, tools, and retrieval.",
          "Move every credential to the managed secret store.",
          "Add a tool gateway with authentication and rate limiting.",
          "Wire tracing and a cost dashboard before scaling traffic.",
        ],
      },
    ],
  };
}

function observabilityResponse(_ctx: MockContext): StructuredAgentResponse {
  return {
    headline: "Agent Observability Review",
    sections: [
      {
        kind: "summary",
        body: "I assessed the monitoring strategy against the five signals a production agent needs: logs, traces, metrics, evaluations, and alerts. Gaps below are ordered by how blind they leave you during an incident.",
      },
      {
        kind: "checklist",
        title: "Observability coverage",
        items: [
          { label: "Structured logs", present: false, note: "Log every step with a correlation id." },
          { label: "Distributed traces", present: false, note: "Trace the full plan → tool → model path." },
          { label: "Metrics (latency, tokens, errors)", present: false, note: "Track p95 latency, token spend, and error rate per agent." },
          { label: "Online + offline evaluation", present: false, note: "Score response quality continuously, not just at ship time." },
          { label: "Alerting on SLOs", present: false, note: "Page on error-rate and latency budget burn." },
          { label: "Feedback capture", present: false, note: "Persist thumbs up/down tied to conversation and message." },
        ],
      },
      {
        kind: "findings",
        title: "Findings",
        items: [
          {
            title: "No end-to-end trace for a single run",
            detail:
              "When an answer is wrong you need to replay the exact plan, retrieved context, tool calls, and model output. Add a correlation id that threads through every hop.",
            severity: "high",
          },
          {
            title: "Quality is unmeasured in production",
            detail:
              "Latency dashboards will not tell you the agent started hallucinating after a prompt change. Add online evaluations and sample-based grading.",
            severity: "high",
          },
          {
            title: "Token cost is invisible",
            detail:
              "Track tokens per request and per agent so a regression in context size is caught before the bill arrives.",
            severity: "medium",
          },
        ],
      },
      {
        kind: "recommendation",
        title: "Recommendation",
        body: "Adopt one correlation id per run, emit structured logs + traces + metrics from the orchestrator, capture user feedback, and add online evaluations with SLO-based alerts.",
      },
      {
        kind: "steps",
        title: "Recommended next steps",
        items: [
          "Introduce a run/correlation id and thread it through every component.",
          "Emit traces spanning planning, retrieval, tool calls, and generation.",
          "Define SLOs for latency and error rate, then alert on budget burn.",
          "Stand up online evaluation and store feedback with message granularity.",
        ],
      },
    ],
  };
}

function databricksResponse(_ctx: MockContext): StructuredAgentResponse {
  return {
    headline: "Databricks Data Agent Review",
    sections: [
      {
        kind: "summary",
        body: "I reviewed how the agent interacts with Databricks data, models, jobs, and governance. The priority is ensuring every data access is governed by Unity Catalog and scoped to least privilege — the agent should inherit governance, not bypass it.",
      },
      {
        kind: "risk",
        level: "medium",
        operationType: "Governed data + model access",
        body: "The main risk is an agent with broad warehouse credentials running unbounded queries. Access must flow through Unity Catalog with row/column-level controls and a query budget.",
      },
      {
        kind: "checklist",
        title: "Governance & access controls",
        items: [
          { label: "Unity Catalog governance", present: false, note: "All reads/writes governed by catalog grants." },
          { label: "Least-privilege service principal", present: false, note: "Scope the agent to specific schemas and tables." },
          { label: "Row / column level security", present: false, note: "Mask sensitive columns from the agent." },
          { label: "Query cost / row limits", present: false, note: "Bound expensive scans and result sizes." },
          { label: "Model Serving auth", present: false, note: "Authenticate calls to serving endpoints." },
          { label: "Lineage & audit", present: false, note: "Capture lineage for every agent-driven job." },
        ],
      },
      {
        kind: "findings",
        title: "Findings",
        items: [
          {
            title: "Query surface is too broad",
            detail:
              "Rather than raw SQL, expose a small set of parameterized, governed queries or Genie spaces the agent can call. Never hand an agent unrestricted warehouse access.",
            severity: "high",
          },
          {
            title: "No cost ceiling on agent queries",
            detail:
              "A model-generated query can scan a lakehouse table fully. Enforce row limits, timeouts, and a per-session compute budget.",
            severity: "medium",
          },
          {
            title: "Serving endpoints need explicit auth",
            detail:
              "Model Serving calls should use a scoped token stored server-side, never embedded in agent-visible context.",
            severity: "medium",
          },
        ],
      },
      {
        kind: "recommendation",
        title: "Recommendation",
        body: "Front data access with governed, parameterized queries under Unity Catalog, run the agent as a least-privilege service principal, cap query cost, and authenticate Model Serving calls with server-side tokens.",
      },
      {
        kind: "steps",
        title: "Recommended next steps",
        items: [
          "Define the exact tables/schemas the agent may touch and grant only those.",
          "Replace raw SQL with a small set of governed, parameterized queries.",
          "Add row limits, timeouts, and a compute budget per session.",
          "Capture lineage and audit for every agent-initiated job.",
        ],
      },
    ],
  };
}

function genericResponse(ctx: MockContext): StructuredAgentResponse {
  return {
    headline: `${ctx.agent.name} — Review`,
    sections: [
      {
        kind: "summary",
        body: `This is a mock response from ${ctx.agent.name}. In mock mode the agent returns an illustrative, structured assessment so the interface can be tested end to end before a real model provider is connected.`,
      },
      {
        kind: "bullets",
        title: "What a live response will include",
        items: [
          "A concise summary of the scenario you described",
          "A risk assessment with an explicit level",
          "Specific findings and missing controls",
          "A concrete recommendation and next steps",
        ],
      },
      {
        kind: "recommendation",
        title: "Recommendation",
        body: "Set AGENT_MODE=live and configure a provider to replace this mock with a real model-generated assessment.",
      },
    ],
  };
}

/* -------------------------------------------------------------------------- */

const GENERATORS: Record<string, (ctx: MockContext) => StructuredAgentResponse> =
  {
    "api-safety-reviewer": apiSafetyResponse,
    "rag-architecture-reviewer": ragResponse,
    "azure-agent-advisor": (ctx) => cloudAdvisorResponse(ctx, "Azure"),
    "aws-agent-advisor": (ctx) => cloudAdvisorResponse(ctx, "AWS"),
    "agent-observability-checker": observabilityResponse,
    "databricks-data-agent": databricksResponse,
  };

/** Fall back to a category-based generator when the slug is unknown. */
function byCategory(ctx: MockContext): StructuredAgentResponse {
  switch (ctx.agent.category) {
    case "Security":
    case "APIs":
      return apiSafetyResponse(ctx);
    case "RAG":
      return ragResponse(ctx);
    case "Azure":
      return cloudAdvisorResponse(ctx, "Azure");
    case "AWS":
      return cloudAdvisorResponse(ctx, "AWS");
    case "Observability":
      return observabilityResponse(ctx);
    case "Databricks":
      return databricksResponse(ctx);
    default:
      return genericResponse(ctx);
  }
}

export function generateMockResponse(
  agent: AgentConfig,
  message: string,
): StructuredAgentResponse {
  const ctx: MockContext = { agent, message, lower: message.toLowerCase() };
  const generator = GENERATORS[agent.slug];
  return generator ? generator(ctx) : byCategory(ctx);
}

/** Flatten a structured response to plain text for copy + non-structured use. */
export function structuredToText(response: StructuredAgentResponse): string {
  const lines: string[] = [response.headline, ""];
  for (const section of response.sections) {
    switch (section.kind) {
      case "summary":
        lines.push(section.title ?? "Summary", section.body, "");
        break;
      case "risk":
        lines.push(
          section.title ?? "Risk assessment",
          `Operation: ${section.operationType ?? "n/a"}`,
          `Risk level: ${section.level.toUpperCase()}`,
          section.body ?? "",
          "",
        );
        break;
      case "findings":
        lines.push(section.title ?? "Findings");
        for (const f of section.items) {
          lines.push(`- [${f.severity.toUpperCase()}] ${f.title}: ${f.detail}`);
        }
        lines.push("");
        break;
      case "checklist":
        lines.push(section.title ?? "Checklist");
        for (const item of section.items) {
          const mark = item.present === true ? "✓" : item.present === false ? "✗" : "•";
          lines.push(`${mark} ${item.label}${item.note ? ` — ${item.note}` : ""}`);
        }
        lines.push("");
        break;
      case "recommendation":
        lines.push(section.title ?? "Recommendation", section.body, "");
        break;
      case "steps":
      case "bullets":
        lines.push(section.title ?? "");
        section.items.forEach((item, i) =>
          lines.push(section.kind === "steps" ? `${i + 1}. ${item}` : `- ${item}`),
        );
        lines.push("");
        break;
    }
  }
  return lines.join("\n").trim();
}
