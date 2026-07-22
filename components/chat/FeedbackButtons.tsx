"use client";

import * as React from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { FeedbackRating } from "@/types/chat";

/**
 * Thumbs up/down feedback for an assistant message. Posts to /api/feedback and
 * is intentionally fire-and-forget with optimistic UI — a failed analytics
 * write should never disrupt the conversation.
 */
export function FeedbackButtons({
  agentSlug,
  conversationId,
  messageId,
}: {
  agentSlug: string;
  conversationId?: string;
  messageId?: string;
}) {
  const [rating, setRating] = React.useState<FeedbackRating | null>(null);

  async function submit(next: FeedbackRating) {
    const value = rating === next ? null : next;
    setRating(value);
    if (!value) return;
    try {
      await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agentSlug,
          conversationId,
          messageId,
          rating: value,
        }),
      });
    } catch {
      // Best-effort; UI already reflects the choice.
    }
  }

  return (
    <div className="flex items-center gap-1" aria-label="Rate this response">
      <button
        type="button"
        onClick={() => submit("up")}
        aria-pressed={rating === "up"}
        aria-label="Helpful"
        className={cn(
          "rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
          rating === "up" && "bg-success-muted text-success hover:text-success",
        )}
      >
        <ThumbsUp className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={() => submit("down")}
        aria-pressed={rating === "down"}
        aria-label="Not helpful"
        className={cn(
          "rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
          rating === "down" && "bg-danger-muted text-danger hover:text-danger",
        )}
      >
        <ThumbsDown className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
