import { NextResponse } from "next/server";
import { feedbackRequestSchema } from "@/lib/validation/schemas";
import {
  checkRateLimit,
  clientIdentifier,
} from "@/lib/security/rate-limit";
import { getPublishedAgentBySlug } from "@/lib/data/agents";
import { recordFeedback } from "@/lib/analytics/track";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const identifier = clientIdentifier(request.headers);
  const limit = checkRateLimit(`feedback:${identifier}`, { max: 30 });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many requests." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = feedbackRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const agent = await getPublishedAgentBySlug(parsed.data.agentSlug);
  if (!agent) {
    return NextResponse.json({ error: "Agent not found." }, { status: 404 });
  }

  // Best-effort persistence. `persisted` is false when Supabase is not
  // configured — the UI treats feedback as accepted either way.
  const persisted = await recordFeedback({
    agentId: agent.id,
    conversationId: parsed.data.conversationId,
    messageId: parsed.data.messageId,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
  });

  return NextResponse.json({ ok: true, persisted });
}
