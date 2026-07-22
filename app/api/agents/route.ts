import { NextResponse } from "next/server";
import { toPublicAgent } from "@/types/agent";
import { getPublishedAgents } from "@/lib/data/agents";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Public, read-only listing of published agents. Returns the public projection
 * only — system prompts are never included.
 */
export async function GET() {
  const agents = await getPublishedAgents();
  return NextResponse.json({
    agents: agents.map(toPublicAgent),
    count: agents.length,
  });
}
