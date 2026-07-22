import { cn } from "@/lib/utils";
import type { AgentStatus } from "@/types/agent";

const STATUS_META: Record<
  AgentStatus,
  { label: string; dot: string; text: string; bg: string }
> = {
  online: {
    label: "Online",
    dot: "bg-success",
    text: "text-success",
    bg: "bg-success-muted",
  },
  demo: {
    label: "Demo",
    dot: "bg-info",
    text: "text-info",
    bg: "bg-info-muted",
  },
  beta: {
    label: "Beta",
    dot: "bg-warning",
    text: "text-warning",
    bg: "bg-warning-muted",
  },
  "coming-soon": {
    label: "Coming Soon",
    dot: "bg-muted-foreground",
    text: "text-muted-foreground",
    bg: "bg-muted",
  },
};

export function StatusBadge({
  status,
  className,
}: {
  status: AgentStatus;
  className?: string;
}) {
  const meta = STATUS_META[status];
  const animate = status === "online" || status === "demo";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        meta.bg,
        meta.text,
        className,
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          meta.dot,
          animate && "animate-pulse-dot",
        )}
      />
      {meta.label}
    </span>
  );
}
