import { ThumbsDown, ThumbsUp } from "lucide-react";
import { getRecentFeedback } from "@/lib/data/admin-reads";
import { getAllAgents } from "@/lib/data/agents";
import { EmptyState } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export default async function AdminFeedbackPage() {
  const [{ available, rows }, agents] = await Promise.all([
    getRecentFeedback(),
    getAllAgents(),
  ]);
  const nameById = new Map(agents.map((a) => [a.id, a.name]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Feedback</h1>
        <p className="mt-1 text-muted-foreground">
          Ratings and comments submitted for your agents.
        </p>
      </div>

      {!available ? (
        <EmptyState
          icon={ThumbsUp}
          title="Feedback capture is off"
          description="Connect Supabase to store thumbs-up/down ratings and comments from users."
        />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={ThumbsUp}
          title="No feedback yet"
          description="User feedback will appear here as it is submitted."
        />
      ) : (
        <div className="space-y-3">
          {rows.map((f) => (
            <div
              key={f.id}
              className="flex items-start gap-3 rounded-xl border bg-card p-4"
            >
              <span
                className={
                  f.rating === "up"
                    ? "flex h-9 w-9 items-center justify-center rounded-lg bg-success-muted text-success"
                    : "flex h-9 w-9 items-center justify-center rounded-lg bg-danger-muted text-danger"
                }
              >
                {f.rating === "up" ? (
                  <ThumbsUp className="h-4 w-4" />
                ) : (
                  <ThumbsDown className="h-4 w-4" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium">
                    {nameById.get(f.agentId) ?? f.agentId}
                  </span>
                  <Badge
                    variant={f.rating === "up" ? "success" : "danger"}
                    className="font-normal"
                  >
                    {f.rating === "up" ? "Helpful" : "Needs work"}
                  </Badge>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {formatDate(f.createdAt)}
                  </span>
                </div>
                {f.comment && (
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    {f.comment}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
