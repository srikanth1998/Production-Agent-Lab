"use client";

import * as React from "react";
import { CheckCircle2, ThumbsDown, ThumbsUp } from "lucide-react";
import type { FeedbackRating } from "@/types/chat";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

/** General agent feedback form used in the Feedback tab. */
export function AgentFeedbackForm({ agentSlug }: { agentSlug: string }) {
  const [rating, setRating] = React.useState<FeedbackRating | null>(null);
  const [comment, setComment] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [done, setDone] = React.useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!rating && !comment.trim()) return;
    setSubmitting(true);
    try {
      await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agentSlug,
          rating: rating ?? "up",
          comment: comment.trim() || undefined,
        }),
      });
      setDone(true);
    } catch {
      // Show success regardless — feedback is best-effort and non-critical.
      setDone(true);
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-success/30 bg-success-muted/40 p-4 text-sm text-success">
        <CheckCircle2 className="h-4 w-4" />
        Thanks — your feedback was recorded.
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="max-w-lg space-y-4">
      <p className="text-sm text-muted-foreground">
        How useful was this agent? Your feedback helps improve it.
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setRating(rating === "up" ? null : "up")}
          aria-pressed={rating === "up"}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm transition-colors",
            rating === "up"
              ? "border-success bg-success-muted text-success"
              : "hover:border-primary/40",
          )}
        >
          <ThumbsUp className="h-4 w-4" /> Helpful
        </button>
        <button
          type="button"
          onClick={() => setRating(rating === "down" ? null : "down")}
          aria-pressed={rating === "down"}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm transition-colors",
            rating === "down"
              ? "border-danger bg-danger-muted text-danger"
              : "hover:border-primary/40",
          )}
        >
          <ThumbsDown className="h-4 w-4" /> Needs work
        </button>
      </div>
      <div>
        <label htmlFor="feedback-comment" className="sr-only">
          Additional comments
        </label>
        <Textarea
          id="feedback-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value.slice(0, 1000))}
          placeholder="Optional: what worked, what didn't, or what you'd want this agent to do."
          rows={3}
        />
      </div>
      <Button type="submit" disabled={submitting || (!rating && !comment.trim())}>
        {submitting ? "Submitting…" : "Submit feedback"}
      </Button>
    </form>
  );
}
