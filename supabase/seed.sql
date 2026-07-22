-- =============================================================================
-- Production Agent Lab — seed data
-- Mirrors lib/data/sample-agents.ts so a fresh Supabase project matches the
-- built-in demo. Safe to re-run: existing slugs are updated.
-- =============================================================================

-- agents ----------------------------------------------------------------------
insert into public.agents
  (slug, name, short_description, full_description, category, status, icon,
   featured, system_prompt, welcome_message, input_description,
   output_description, best_suited_for, capabilities, architecture_steps,
   provider, model_name, version, published)
values
  ('api-safety-reviewer', 'API Safety Reviewer',
   'Reviews API actions exposed to AI agents and identifies missing security, validation, reliability, and approval controls.',
   'The API Safety Reviewer evaluates an API operation you plan to expose to an AI agent and reports the production controls required before that action can be executed autonomously.',
   'Security', 'demo', 'shield-check', true,
   'You are the API Safety Reviewer, a senior application-security engineer. Assess API operations an AI agent may call and enumerate required production controls. Return a structured risk assessment.',
   'Describe the API operation, tool, or backend action you want to expose to an AI agent, and I''ll assess the production controls it needs before it can run safely.',
   'A description of an API operation, tool, or backend action.',
   'A structured risk assessment with a required-controls checklist, findings, and a production checklist.',
   'Backend and platform engineers exposing tools to AI agents.',
   array['Classifies operations as read vs. state-changing','Produces a required-controls checklist','Flags irreversible actions needing approval','Recommends a validation architecture'],
   array['User submits an API operation','Agent classifies the operation','Agent evaluates required controls','Agent identifies missing controls','Agent returns a structured assessment'],
   'mock', 'mock-structured-v1', '0.1.0', true),

  ('rag-architecture-reviewer', 'RAG Architecture Reviewer',
   'Reviews RAG pipelines and identifies retrieval, grounding, chunking, evaluation, and hallucination risks.',
   'The RAG Architecture Reviewer inspects a retrieval-augmented generation pipeline and surfaces the failure modes that most often degrade quality in production.',
   'RAG', 'demo', 'database', true,
   'You are the RAG Architecture Reviewer. Identify retrieval, grounding, chunking, evaluation, and hallucination risks. Return a structured review.',
   'Describe your RAG pipeline — data sources, chunking, retrieval, and how answers are generated — and I''ll identify the retrieval, grounding, and evaluation risks.',
   'A description of a RAG pipeline.',
   'A structured review with pipeline coverage, findings, and next steps.',
   'AI engineers building and operating RAG systems.',
   array['Assesses retrieval strategy','Reviews chunking and metadata','Flags ungrounded answer paths','Recommends an evaluation harness'],
   array['User describes the RAG pipeline','Agent maps failure modes','Agent evaluates retrieval and grounding','Agent checks evaluation strategy','Agent returns prioritized findings'],
   'mock', 'mock-structured-v1', '0.1.0', true),

  ('azure-agent-advisor', 'Azure Agent Advisor',
   'Recommends Azure services and architecture patterns for building production AI agent systems.',
   'The Azure Agent Advisor recommends a production reference architecture on Azure for a described agent workload.',
   'Azure', 'demo', 'cloud', true,
   'You are the Azure Agent Advisor. Recommend a production Azure architecture for an agent workload. Keep credentials server-side.',
   'Describe the AI agent you want to build on Azure, and I''ll recommend a production architecture.',
   'A description of the agent workload for Azure.',
   'Recommended Azure services, design considerations, and next steps.',
   'Cloud and AI engineers building agents on Azure.',
   array['Maps a workload to Azure services','Separates orchestration, tools, retrieval','Recommends Key Vault for secrets','Includes Application Insights observability'],
   array['User describes the Azure workload','Agent selects services','Agent defines boundaries','Agent adds observability','Agent returns architecture'],
   'mock', 'mock-structured-v1', '0.1.0', true),

  ('aws-agent-advisor', 'AWS Agent Advisor',
   'Recommends AWS services and architecture patterns for production AI agents.',
   'The AWS Agent Advisor recommends a production reference architecture on AWS for a described agent workload.',
   'AWS', 'demo', 'cloud', false,
   'You are the AWS Agent Advisor. Recommend a production AWS architecture for an agent workload. Keep credentials server-side.',
   'Describe the AI agent you want to build on AWS, and I''ll recommend a production architecture.',
   'A description of the agent workload for AWS.',
   'Recommended AWS services, design considerations, and next steps.',
   'Cloud and AI engineers building agents on AWS.',
   array['Maps a workload to AWS services','Recommends Step Functions orchestration','Isolates tools per Lambda','Adds X-Ray and CloudWatch'],
   array['User describes the AWS workload','Agent selects services','Agent defines boundaries','Agent adds observability','Agent returns architecture'],
   'mock', 'mock-structured-v1', '0.1.0', true),

  ('agent-observability-checker', 'Agent Observability Checker',
   'Reviews an agent monitoring strategy and identifies missing logs, traces, metrics, evaluations, and alerts.',
   'The Agent Observability Checker assesses how well you can see inside a production agent across five signals.',
   'Observability', 'demo', 'activity', false,
   'You are the Agent Observability Checker. Assess coverage across logs, traces, metrics, evaluation, and alerting. Return a structured review.',
   'Describe how you currently monitor your agent — logs, traces, metrics, evals, alerts — and I''ll identify the gaps.',
   'A description of your agent''s current observability.',
   'An observability coverage checklist, findings, and next steps.',
   'Platform and AI engineers operating agents in production.',
   array['Checks coverage across five signals','Recommends a correlation id per run','Highlights unmeasured quality','Surfaces token-cost gaps'],
   array['User describes monitoring','Agent checks coverage','Agent identifies blind spots','Agent recommends evaluations','Agent returns findings'],
   'mock', 'mock-structured-v1', '0.1.0', true),

  ('databricks-data-agent', 'Databricks Data Agent',
   'Reviews how an AI agent can securely interact with Databricks data, models, jobs, and governance services.',
   'The Databricks Data Agent reviews how an AI agent accesses data, models, and jobs on Databricks, centered on Unity Catalog governance.',
   'Databricks', 'demo', 'layers', false,
   'You are the Databricks Data Agent reviewer. Assess governance and access controls. Never allow unrestricted warehouse access.',
   'Describe how your agent reads or writes data on Databricks, and I''ll review the governance and access controls.',
   'A description of how the agent interacts with Databricks.',
   'A governance and access-control checklist, findings, and next steps.',
   'Data and AI engineers building agents on Databricks.',
   array['Reviews Unity Catalog governance','Recommends least-privilege principals','Flags unbounded query cost','Checks Model Serving auth'],
   array['User describes Databricks access','Agent reviews governance','Agent checks query cost and auth','Agent identifies over-broad access','Agent returns a checklist'],
   'mock', 'mock-structured-v1', '0.1.0', true)
on conflict (slug) do update set
  name = excluded.name,
  short_description = excluded.short_description,
  updated_at = now();

-- child records ---------------------------------------------------------------
-- Tags
insert into public.agent_tags (agent_id, tag)
select a.id, t.tag from public.agents a
join (values
  ('api-safety-reviewer','APIs'),('api-safety-reviewer','Tool Calling'),
  ('api-safety-reviewer','Agent Security'),('api-safety-reviewer','Backend Engineering'),
  ('rag-architecture-reviewer','Vector Search'),('rag-architecture-reviewer','Retrieval'),
  ('rag-architecture-reviewer','Evaluation'),('rag-architecture-reviewer','LLM'),
  ('azure-agent-advisor','Azure OpenAI'),('azure-agent-advisor','AI Foundry'),
  ('azure-agent-advisor','Functions'),('azure-agent-advisor','AI Search'),
  ('aws-agent-advisor','Amazon Bedrock'),('aws-agent-advisor','Lambda'),
  ('aws-agent-advisor','Step Functions'),('aws-agent-advisor','CloudWatch'),
  ('agent-observability-checker','Monitoring'),('agent-observability-checker','Tracing'),
  ('agent-observability-checker','Evaluation'),('agent-observability-checker','AgentOps'),
  ('databricks-data-agent','Unity Catalog'),('databricks-data-agent','Model Serving'),
  ('databricks-data-agent','Lakehouse'),('databricks-data-agent','Data Agents')
) as t(slug, tag) on a.slug = t.slug
on conflict do nothing;

-- Suggested prompts
insert into public.suggested_prompts (agent_id, prompt, sort_order)
select a.id, p.prompt, p.ord from public.agents a
join (values
  ('api-safety-reviewer','Review a refund API exposed to an agent',0),
  ('api-safety-reviewer','Review a database update workflow',1),
  ('api-safety-reviewer','Review a ticket creation API',2),
  ('rag-architecture-reviewer','Review a RAG pipeline over internal wikis',0),
  ('rag-architecture-reviewer','Diagnose hallucinations in a support bot',1),
  ('azure-agent-advisor','Recommend an Azure architecture for a support agent',0),
  ('aws-agent-advisor','Recommend an AWS architecture for an agent',0),
  ('agent-observability-checker','Review my agent monitoring setup',0),
  ('databricks-data-agent','Review agent access to Unity Catalog tables',0)
) as p(slug, prompt, ord) on a.slug = p.slug
on conflict do nothing;

-- Learning posts --------------------------------------------------------------
insert into public.learning_posts (title, slug, summary, topic, tags, linkedin_url, agent_id, published_date)
select v.title, v.slug, v.summary, v.topic, v.tags, v.linkedin_url, a.id, v.published_date
from (values
  ('Production Controls for Agent API Calls','production-controls-for-agent-api-calls',
   'Six controls decide whether an AI agent can safely call an API.','Agent Security',
   array['Agent Security','APIs','Tool Calling'],'https://www.linkedin.com/',
   'api-safety-reviewer', date '2026-07-14'),
  ('Why Your RAG System Still Hallucinates','why-your-rag-system-still-hallucinates',
   'Most RAG hallucinations are a grounding problem, not a model problem.','RAG',
   array['RAG','Retrieval','Evaluation'],'https://www.linkedin.com/',
   'rag-architecture-reviewer', date '2026-07-10'),
  ('A Reference Architecture for Azure AI Agents','a-reference-architecture-for-azure-ai-agents',
   'How to assemble a production agent on Azure.','Azure',
   array['Azure','Cloud Architecture','Agents'],'https://www.linkedin.com/',
   'azure-agent-advisor', date '2026-07-06'),
  ('Five Signals Every Production Agent Needs','five-signals-every-production-agent-needs',
   'Logs, traces, metrics, evaluations, and alerts.','Observability',
   array['Observability','AgentOps','Evaluation'],'https://www.linkedin.com/',
   'agent-observability-checker', date '2026-07-02')
) as v(title, slug, summary, topic, tags, linkedin_url, agent_slug, published_date)
left join public.agents a on a.slug = v.agent_slug
on conflict (slug) do nothing;
