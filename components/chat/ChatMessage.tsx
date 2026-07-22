"use client";

import * as React from "react";
import { Check, Copy, Sparkles, User } from "lucide-react";
import type { ChatMessage as ChatMessageType } from "@/types/chat";
import { cn } from "@/lib/utils";
import { StructuredResponse } from "@/components/chat/StructuredResponse";
import { FeedbackButtons } from "@/components/chat/FeedbackButtons";

export function ChatMessage({
  message,
  agentSlug,
  conversationId,
}: {
  message: ChatMessageType;
  agentSlug: string;
  conversationId?: string;
}) {
  const isUser = message.role === "user";
  const [copied, setCopied] = React.useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  }

  if (isUser) {
    return (
      <div className="flex justify-end gap-3">
        <div className="max-w-[85%] rounded-xl rounded-tr-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground">
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
          <User className="h-4 w-4" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Sparkles className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="rounded-xl rounded-tl-sm border bg-card p-4">
          {message.structuredResponse ? (
            <StructuredResponse response={message.structuredResponse} />
          ) : (
            <p className="whitespace-pre-wrap break-words text-sm text-foreground/90">
              {message.content}
            </p>
          )}
        </div>
        <div className="mt-1.5 flex items-center gap-2 pl-1">
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1 rounded-md p-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label="Copy response"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" /> Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" /> Copy
              </>
            )}
          </button>
          <FeedbackButtons
            agentSlug={agentSlug}
            conversationId={conversationId}
            messageId={message.id}
          />
        </div>
      </div>
    </div>
  );
}

/** Animated "thinking" indicator shown while awaiting a response. */
export function ChatThinking() {
  return (
    <div className="flex gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Sparkles className="h-4 w-4" />
      </div>
      <div className="flex items-center gap-1.5 rounded-xl rounded-tl-sm border bg-card px-4 py-3.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={cn(
              "h-2 w-2 rounded-full bg-primary/60 animate-pulse-dot",
            )}
            style={{ animationDelay: `${i * 0.2}s` }}
          />
        ))}
      </div>
    </div>
  );
}
