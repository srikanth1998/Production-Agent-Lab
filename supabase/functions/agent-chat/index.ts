// Supabase Edge Function: agent-chat
//
// Runs live (non-mock) agent requests. This is the ONLY place real LLM
// provider credentials exist — they are read from Supabase Function secrets
// (Deno.env), never from the browser bundle. The client sends only the
// agent's slug, the message, and recent history; this function looks up the
// agent's system prompt and provider from the database itself, so the system
// prompt never has to be transmitted from (or exposed to) the browser.
//
// Deploy: supabase functions deploy agent-chat
// Secrets: supabase secrets set OPENAI_API_KEY=... (etc. — see README)

import { createClient } from "jsr:@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";

const MAX_MESSAGE_LENGTH = 4000;
const MAX_HISTORY_MESSAGES = 40;
const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW_MS = 60_000;

// Best-effort, per-instance rate limit. Edge Function instances are ephemeral,
// so this bounds abusive bursts within a warm instance rather than acting as a
// durable global limiter.
const buckets = new Map<string, number[]>();
function checkRateLimit(id: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const timestamps = (buckets.get(id) ?? []).filter((t) => t > windowStart);
  if (timestamps.length >= RATE_LIMIT_MAX) {
    buckets.set(id, timestamps);
    return false;
  }
  timestamps.push(now);
  buckets.set(id, timestamps);
  return true;
}

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

interface RequestBody {
  agentSlug: string;
  message: string;
  history?: Pick<ChatMessage, "role" | "content">[];
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function buildMessages(
  systemPrompt: string,
  history: Pick<ChatMessage, "role" | "content">[],
  message: string,
): ChatMessage[] {
  const trimmedHistory = history.slice(-MAX_HISTORY_MESSAGES).map((m) => ({
    role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
    content: m.content,
  }));
  return [
    { role: "system", content: systemPrompt },
    ...trimmedHistory,
    { role: "user", content: message },
  ];
}

async function callOpenAI(messages: ChatMessage[], model?: string) {
  const apiKey = Deno.env.get("OPENAI_API_KEY");
  if (!apiKey) throw new Error("openai-not-configured");
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model || Deno.env.get("OPENAI_MODEL") || "gpt-4o-mini",
      messages,
      temperature: 0.2,
    }),
  });
  if (!res.ok) throw new Error(`openai-error-${res.status}`);
  const data = await res.json();
  return {
    text: data.choices?.[0]?.message?.content?.trim() || "",
    model: model || Deno.env.get("OPENAI_MODEL") || "gpt-4o-mini",
    tokenUsage: {
      promptTokens: data.usage?.prompt_tokens,
      completionTokens: data.usage?.completion_tokens,
      totalTokens: data.usage?.total_tokens,
    },
  };
}

async function callAzureOpenAI(messages: ChatMessage[]) {
  const apiKey = Deno.env.get("AZURE_OPENAI_API_KEY");
  const endpoint = Deno.env.get("AZURE_OPENAI_ENDPOINT")?.replace(/\/$/, "");
  const deployment = Deno.env.get("AZURE_OPENAI_DEPLOYMENT");
  const apiVersion = Deno.env.get("AZURE_OPENAI_API_VERSION") || "2024-08-01-preview";
  if (!apiKey || !endpoint || !deployment) throw new Error("azure-openai-not-configured");

  const url = `${endpoint}/openai/deployments/${deployment}/chat/completions?api-version=${apiVersion}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "api-key": apiKey },
    body: JSON.stringify({ messages, temperature: 0.2 }),
  });
  if (!res.ok) throw new Error(`azure-openai-error-${res.status}`);
  const data = await res.json();
  return {
    text: data.choices?.[0]?.message?.content?.trim() || "",
    model: deployment,
    tokenUsage: {
      promptTokens: data.usage?.prompt_tokens,
      completionTokens: data.usage?.completion_tokens,
      totalTokens: data.usage?.total_tokens,
    },
  };
}

async function callDatabricks(messages: ChatMessage[]) {
  const host = Deno.env.get("DATABRICKS_HOST")?.replace(/\/$/, "");
  const token = Deno.env.get("DATABRICKS_TOKEN");
  const endpoint = Deno.env.get("DATABRICKS_SERVING_ENDPOINT");
  if (!host || !token || !endpoint) throw new Error("databricks-not-configured");

  const res = await fetch(`${host}/serving-endpoints/${endpoint}/invocations`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ messages, temperature: 0.2 }),
  });
  if (!res.ok) throw new Error(`databricks-error-${res.status}`);
  const data = await res.json();
  return {
    text: data.choices?.[0]?.message?.content?.trim() || "",
    model: endpoint,
    tokenUsage: { totalTokens: data.usage?.total_tokens },
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const clientId =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "anonymous";

  if (!checkRateLimit(clientId)) {
    return jsonResponse({ error: "Rate limit reached. Please try again shortly." }, 429);
  }

  let body: RequestBody;
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON body." }, 400);
  }

  const agentSlug = String(body.agentSlug || "");
  const message = String(body.message || "").trim().slice(0, MAX_MESSAGE_LENGTH);
  const history = Array.isArray(body.history) ? body.history : [];

  if (!/^[a-z0-9-]+$/.test(agentSlug) || !message) {
    return jsonResponse({ error: "Invalid request." }, 400);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(supabaseUrl, serviceRoleKey);

  const { data: agent, error: agentError } = await supabase
    .from("agents")
    .select("id, system_prompt, provider, model_name, published")
    .eq("slug", agentSlug)
    .single();

  if (agentError || !agent || !agent.published) {
    return jsonResponse({ error: "Agent not found." }, 404);
  }

  const start = Date.now();
  const messages = buildMessages(agent.system_prompt, history, message);

  try {
    let result: { text: string; model?: string; tokenUsage?: Record<string, number | undefined> };

    switch (agent.provider) {
      case "openai":
        result = await callOpenAI(messages, agent.model_name);
        break;
      case "azure-openai":
        result = await callAzureOpenAI(messages);
        break;
      case "databricks":
        result = await callDatabricks(messages);
        break;
      case "bedrock":
        return jsonResponse({
          text: "AWS Bedrock is scaffolded but not implemented in this Edge Function yet. Add SigV4-signed InvokeModel calls to supabase/functions/agent-chat to enable it.",
          structuredResponse: {
            headline: "Bedrock provider (scaffold)",
            sections: [
              {
                kind: "summary",
                body: "AWS Bedrock is scaffolded but not implemented in this Edge Function yet.",
              },
            ],
          },
          meta: { provider: "bedrock", mode: "live", latencyMs: 0 },
        });
      default:
        return jsonResponse({ error: "This agent has no live provider configured." }, 409);
    }

    return jsonResponse({
      text: result.text,
      structuredResponse: {
        headline: "Response",
        sections: [{ kind: "summary", body: result.text }],
      },
      meta: {
        provider: agent.provider,
        model: result.model,
        mode: "live",
        latencyMs: Date.now() - start,
        tokenUsage: result.tokenUsage,
      },
    });
  } catch (error) {
    console.error("[agent-chat] provider call failed:", error);
    return jsonResponse(
      { error: "The agent could not complete the request." },
      502,
    );
  }
});
