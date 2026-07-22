/**
 * Chat + structured response types shared between the chat UI, the API route,
 * and the provider layer.
 */

export type ChatRole = "user" | "assistant" | "system";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  /** Plain-text content (used for user messages and simple assistant text). */
  content: string;
  /** Optional structured payload rendered as cards/checklists/badges. */
  structuredResponse?: StructuredAgentResponse;
  createdAt: string;
}

export type RiskLevel = "low" | "medium" | "high" | "critical" | "info";

export interface ChecklistItem {
  label: string;
  /** `true` = present/passing, `false` = missing/failing, `null` = advisory. */
  present: boolean | null;
  note?: string;
}

export type FindingSeverity = "low" | "medium" | "high" | "info";

export interface Finding {
  title: string;
  detail: string;
  severity: FindingSeverity;
}

/**
 * A section of a structured agent response. Sections are rendered as visually
 * separated cards so responses never appear as one large paragraph.
 */
export type ResponseSection =
  | { kind: "summary"; title?: string; body: string }
  | { kind: "risk"; title?: string; level: RiskLevel; operationType?: string; body?: string }
  | { kind: "findings"; title?: string; items: Finding[] }
  | { kind: "checklist"; title?: string; items: ChecklistItem[] }
  | { kind: "recommendation"; title?: string; body: string }
  | { kind: "steps"; title?: string; items: string[] }
  | { kind: "bullets"; title?: string; items: string[] };

export interface StructuredAgentResponse {
  headline: string;
  sections: ResponseSection[];
}

/** Payload returned by any provider's runAgent. */
export interface AgentResponse {
  /** Human-readable fallback text (used for copy + non-structured providers). */
  text: string;
  structuredResponse?: StructuredAgentResponse;
  meta: AgentResponseMeta;
}

export interface AgentResponseMeta {
  provider: string;
  model?: string;
  mode: "mock" | "live";
  latencyMs: number;
  tokenUsage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
}

export interface ChatRequestBody {
  slug: string;
  message: string;
  conversationId?: string;
  history?: Pick<ChatMessage, "role" | "content">[];
}

export interface ChatApiResponse {
  conversationId: string;
  message: ChatMessage;
  meta: AgentResponseMeta;
}

export type FeedbackRating = "up" | "down";

export interface FeedbackRequestBody {
  agentSlug: string;
  conversationId?: string;
  messageId?: string;
  rating: FeedbackRating;
  comment?: string;
}
