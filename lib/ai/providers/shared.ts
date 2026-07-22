import type { RunAgentInput } from "@/lib/ai/types";
import type { StructuredAgentResponse } from "@/types/chat";
import { safetyLimits } from "@/lib/config";

export interface ProviderChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

/**
 * Build the provider-agnostic message array from an agent's server-side system
 * prompt, trimmed conversation history, and the new user message. Shared by all
 * live providers so prompt assembly is consistent.
 */
export function buildChatMessages(input: RunAgentInput): ProviderChatMessage[] {
  const { agent, conversationHistory, message } = input;
  const history = conversationHistory
    .slice(-safetyLimits.maxConversationMessages)
    .map((m) => ({
      role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
      content: m.content,
    }));

  return [
    { role: "system", content: agent.systemPrompt },
    ...history,
    { role: "user", content: message },
  ];
}

/**
 * Wrap a plain-text model completion into the structured response shape the UI
 * renders. Live providers can later return richer structured JSON; until then
 * text is surfaced in a single summary card so the interface stays consistent.
 */
export function wrapTextAsStructured(
  headline: string,
  text: string,
): StructuredAgentResponse {
  return {
    headline,
    sections: [{ kind: "summary", body: text }],
  };
}

/** fetch with an AbortController timeout so a slow provider cannot hang a request. */
export async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = safetyLimits.requestTimeoutMs,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}
