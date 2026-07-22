import { MessagesSquare } from "lucide-react";
import { getRecentConversations } from "@/lib/data/admin-reads";
import { getAllAgents } from "@/lib/data/agents";
import { EmptyState } from "@/components/shared/states";
import { formatDate } from "@/lib/utils";

export default async function AdminConversationsPage() {
  const [{ available, rows }, agents] = await Promise.all([
    getRecentConversations(),
    getAllAgents(),
  ]);
  const nameById = new Map(agents.map((a) => [a.id, a.name]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Conversations</h1>
        <p className="mt-1 text-muted-foreground">
          Recorded chat sessions across all agents.
        </p>
      </div>

      {!available ? (
        <EmptyState
          icon={MessagesSquare}
          title="Conversation tracking is off"
          description="Connect Supabase to record and review conversations. Until then, chats run without being stored."
        />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={MessagesSquare}
          title="No conversations yet"
          description="Conversations will appear here once visitors start using the agents."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-3 font-medium">Agent</th>
                <th className="px-4 py-3 font-medium">Session</th>
                <th className="px-4 py-3 font-medium">Messages</th>
                <th className="px-4 py-3 font-medium">Started</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((c) => (
                <tr key={c.id} className="hover:bg-muted/20">
                  <td className="px-4 py-3 font-medium">
                    {nameById.get(c.agentId) ?? c.agentId}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                    {c.sessionId.slice(0, 16)}
                  </td>
                  <td className="px-4 py-3">{c.messageCount}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDate(c.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
