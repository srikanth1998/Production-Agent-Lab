import { NextResponse } from "next/server";
import { chatRequestSchema } from "@/lib/validation/schemas";
import { sanitizeMessage } from "@/lib/security/sanitize";
import {
  checkRateLimit,
  clientIdentifier,
} from "@/lib/security/rate-limit";
import { getPublishedAgentBySlug } from "@/lib/data/agents";
import { runAgent } from "@/lib/ai/agent-runner";
import { recordExchange } from "@/lib/analytics/track";
import { shortId } from "@/lib/utils";
import type { ChatApiResponse, ChatMessage } from "@/types/chat";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  // 1. Rate limit per client.
  const identifier = clientIdentifier(request.headers);
  const limit = checkRateLimit(`chat:${identifier}`);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Rate limit reached. Try again in ${limit.resetInSeconds}s.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.resetInSeconds) },
      },
    );
  }

  // 2. Parse + validate.
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  // 3. Resolve the agent (published only).
  const agent = await getPublishedAgentBySlug(parsed.data.slug);
  if (!agent) {
    return NextResponse.json({ error: "Agent not found." }, { status: 404 });
  }
  if (agent.status === "coming-soon") {
    return NextResponse.json(
      { error: "This agent is not available yet." },
      { status: 409 },
    );
  }

  // 4. Sanitize + run.
  const message = sanitizeMessage(parsed.data.message);
  const conversationId = parsed.data.conversationId ?? shortId("conv");

  try {
    const result = await runAgent({
      agent,
      message,
      history: parsed.data.history ?? [],
    });

    const assistantMessage: ChatMessage = {
      id: shortId("msg"),
      role: "assistant",
      content: result.text,
      structuredResponse: result.structuredResponse,
      createdAt: new Date().toISOString(),
    };

    // 5. Persist the exchange (best-effort; never blocks the response).
    await recordExchange({
      agentId: agent.id,
      conversationId,
      sessionId: identifier,
      userMessage: message,
      assistantText: result.text,
      structuredResponse: result.structuredResponse,
      meta: result.meta,
    });

    const response: ChatApiResponse = {
      conversationId,
      message: assistantMessage,
      meta: result.meta,
    };
    return NextResponse.json(response);
  } catch (error) {
    // Never leak internal error details to the client.
    console.error("[chat] agent execution failed:", error);
    return NextResponse.json(
      { error: "The agent could not complete the request." },
      { status: 500 },
    );
  }
}
