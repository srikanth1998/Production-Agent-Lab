import * as React from "react";
import { AlertCircle, RotateCcw, Send, Sparkles } from "lucide-react";
import type { PublicAgent } from "@/types/agent";
import type { ChatMessage as ChatMessageType } from "@/types/chat";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ChatMessage, ChatThinking } from "@/components/chat/ChatMessage";
import { SuggestedPrompts } from "@/components/chat/SuggestedPrompts";
import { DATA_DISCLAIMER, safetyLimits } from "@/lib/config";
import { shortId, cn } from "@/lib/utils";
import { sanitizeMessage } from "@/lib/security/sanitize";
import { runAgent, AgentRunnerError } from "@/lib/ai/agent-runner";
import { recordExchange } from "@/lib/analytics/track";

type ChatError =
  | { type: "rate-limit"; message: string }
  | { type: "server"; message: string }
  | null;

export function AgentChat({ agent }: { agent: PublicAgent }) {
  const [messages, setMessages] = React.useState<ChatMessageType[]>([]);
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<ChatError>(null);
  const [conversationId, setConversationId] = React.useState<string>();

  const scrollRef = React.useRef<HTMLDivElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const comingSoon = agent.status === "coming-soon";

  React.useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading]);

  async function send(text: string) {
    const trimmed = sanitizeMessage(text);
    if (!trimmed || loading || comingSoon) return;
    if (messages.length >= safetyLimits.maxConversationMessages) {
      setError({
        type: "rate-limit",
        message: "This conversation has reached its message limit. Start a new one to continue.",
      });
      return;
    }

    setError(null);
    const userMessage: ChatMessageType = {
      id: shortId("msg"),
      role: "user",
      content: trimmed,
      createdAt: new Date().toISOString(),
    };
    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    const activeConversationId = conversationId ?? shortId("conv");
    setConversationId(activeConversationId);

    try {
      const result = await runAgent({ agent, message: trimmed, history });

      const assistantMessage: ChatMessageType = {
        id: shortId("msg"),
        role: "assistant",
        content: result.text,
        structuredResponse: result.structuredResponse,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMessage]);

      // Best-effort persistence — never blocks the UI.
      void recordExchange({
        agentId: agent.id,
        conversationId: activeConversationId,
        sessionId: activeConversationId,
        userMessage: trimmed,
        assistantText: result.text,
        structuredResponse: result.structuredResponse,
        meta: result.meta,
      });
    } catch (e) {
      setError({
        type: e instanceof AgentRunnerError ? "server" : "server",
        message: "Something went wrong sending your message. Please try again.",
      });
    } finally {
      setLoading(false);
      textareaRef.current?.focus();
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    send(input);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  }

  function reset() {
    setMessages([]);
    setConversationId(undefined);
    setError(null);
    setInput("");
  }

  const isEmpty = messages.length === 0;
  const remaining = safetyLimits.maxMessageLength - input.length;

  return (
    <div className="flex h-full min-h-[540px] flex-col overflow-hidden rounded-xl border bg-card shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b bg-muted/30 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Sparkles className="h-4 w-4" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold">{agent.name}</p>
            <p className="text-xs text-muted-foreground">Interactive demo</p>
          </div>
        </div>
        {messages.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={reset}
            className="text-muted-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New conversation
          </Button>
        )}
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 space-y-4 overflow-y-auto px-4 py-5"
        aria-live="polite"
      >
        {isEmpty ? (
          <div className="flex h-full flex-col justify-center">
            <div className="mx-auto max-w-md text-center">
              <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Sparkles className="h-5 w-5" />
              </span>
              <p className="mt-4 text-sm text-muted-foreground">
                {agent.welcomeMessage}
              </p>
            </div>
            {!comingSoon && (
              <div className="mx-auto mt-6 w-full max-w-lg">
                <p className="mb-2 text-center text-xs font-medium text-muted-foreground">
                  Try a suggested prompt
                </p>
                <SuggestedPrompts
                  prompts={agent.suggestedPrompts}
                  onSelect={send}
                />
              </div>
            )}
          </div>
        ) : (
          messages.map((message) => (
            <ChatMessage
              key={message.id}
              message={message}
              agentId={agent.id}
              conversationId={conversationId}
            />
          ))
        )}

        {loading && <ChatThinking />}

        {error && (
          <div
            role="alert"
            className={cn(
              "flex items-start gap-2 rounded-lg border p-3 text-sm",
              error.type === "rate-limit"
                ? "border-warning/30 bg-warning-muted/40 text-warning"
                : "border-danger/30 bg-danger-muted/40 text-danger",
            )}
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="text-foreground/90">{error.message}</span>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t bg-background px-4 py-3">
        {comingSoon ? (
          <p className="py-2 text-center text-sm text-muted-foreground">
            This agent is coming soon. Check back shortly to try it live.
          </p>
        ) : (
          <>
            {messages.length > 0 && (
              <div className="mb-2.5">
                <SuggestedPrompts
                  prompts={agent.suggestedPrompts}
                  onSelect={send}
                  variant="scroll"
                  disabled={loading}
                />
              </div>
            )}
            <form onSubmit={onSubmit} className="flex items-end gap-2">
              <div className="flex-1">
                <label htmlFor="chat-input" className="sr-only">
                  Message {agent.name}
                </label>
                <Textarea
                  id="chat-input"
                  ref={textareaRef}
                  value={input}
                  onChange={(e) =>
                    setInput(
                      e.target.value.slice(0, safetyLimits.maxMessageLength),
                    )
                  }
                  onKeyDown={onKeyDown}
                  placeholder="Describe your API, architecture, or engineering scenario…"
                  rows={2}
                  className="max-h-40 min-h-[52px] resize-none"
                  disabled={loading}
                />
              </div>
              <Button
                type="submit"
                size="icon"
                disabled={loading || !input.trim()}
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
            <div className="mt-2 flex items-center justify-between gap-3">
              <p className="text-[11px] leading-tight text-muted-foreground">
                {DATA_DISCLAIMER}
              </p>
              {input.length > safetyLimits.maxMessageLength * 0.8 && (
                <span className="shrink-0 text-[11px] text-muted-foreground">
                  {remaining}
                </span>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
