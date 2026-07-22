"use client";

import { MessageSquarePlus } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Clickable suggested prompts. On mobile they scroll horizontally; on larger
 * screens they wrap. Used both in the empty chat state and above the input.
 */
export function SuggestedPrompts({
  prompts,
  onSelect,
  variant = "stack",
  disabled,
}: {
  prompts: string[];
  onSelect: (prompt: string) => void;
  variant?: "stack" | "scroll";
  disabled?: boolean;
}) {
  if (prompts.length === 0) return null;

  return (
    <div
      className={cn(
        variant === "scroll"
          ? "no-scrollbar flex gap-2 overflow-x-auto pb-1"
          : "flex flex-wrap gap-2",
      )}
    >
      {prompts.map((prompt) => (
        <button
          key={prompt}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(prompt)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg border bg-background px-3 py-2 text-left text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground disabled:pointer-events-none disabled:opacity-50",
            variant === "scroll" && "shrink-0 whitespace-nowrap",
          )}
        >
          <MessageSquarePlus className="h-3.5 w-3.5 shrink-0 text-primary" />
          {prompt}
        </button>
      ))}
    </div>
  );
}
