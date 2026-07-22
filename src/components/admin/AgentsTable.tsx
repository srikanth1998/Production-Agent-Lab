import * as React from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Pencil, Trash2 } from "lucide-react";
import type { AgentStatus } from "@/types/agent";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { AgentIcon } from "@/components/shared/AgentIcon";
import { deleteAgent, setAgentFlags } from "@/lib/data/admin-agents";

export interface AdminAgentRow {
  id: string;
  slug: string;
  name: string;
  icon: string;
  status: AgentStatus;
  category: string;
  provider: string;
  featured: boolean;
  published: boolean;
}

export function AgentsTable({
  agents,
  onChanged,
}: {
  agents: AdminAgentRow[];
  onChanged?: () => void;
}) {
  const [pending, setPending] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  // Optimistic local overrides keyed by id so toggles feel immediate.
  const [overrides, setOverrides] = React.useState<
    Record<string, Partial<Pick<AdminAgentRow, "published" | "featured">>>
  >({});
  const [removed, setRemoved] = React.useState<Set<string>>(new Set());

  function value<K extends "published" | "featured">(
    row: AdminAgentRow,
    key: K,
  ): boolean {
    return overrides[row.id]?.[key] ?? row[key];
  }

  async function toggle(row: AdminAgentRow, flag: "published" | "featured") {
    const next = !value(row, flag);
    setOverrides((o) => ({ ...o, [row.id]: { ...o[row.id], [flag]: next } }));
    setMessage(null);
    setPending(true);
    const result = await setAgentFlags(row.id, { [flag]: next });
    setPending(false);
    if (!result.ok) {
      // Roll back the optimistic change and surface the reason.
      setOverrides((o) => ({
        ...o,
        [row.id]: { ...o[row.id], [flag]: !next },
      }));
      setMessage(result.message);
    } else {
      onChanged?.();
    }
  }

  async function remove(row: AdminAgentRow) {
    if (!window.confirm(`Delete "${row.name}"? This cannot be undone.`)) return;
    setMessage(null);
    setPending(true);
    const result = await deleteAgent(row.id);
    setPending(false);
    if (!result.ok) {
      setMessage(result.message);
    } else {
      setRemoved((s) => new Set(s).add(row.id));
      onChanged?.();
    }
  }

  const visibleAgents = agents.filter((a) => !removed.has(a.id));

  return (
    <div className="space-y-3">
      {message && (
        <div className="rounded-lg border border-warning/30 bg-warning-muted/40 px-4 py-2.5 text-sm text-foreground/90">
          {message}
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-3 font-medium">Agent</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Provider</th>
              <th className="px-4 py-3 font-medium">Published</th>
              <th className="px-4 py-3 font-medium">Featured</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {visibleAgents.map((row) => (
              <tr key={row.id} className="hover:bg-muted/20">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <AgentIcon name={row.icon} size={18} />
                    </span>
                    <div className="min-w-0">
                      <p className="font-medium">{row.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        /{row.slug}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-col gap-1">
                    <StatusBadge status={row.status} />
                    <Badge variant="muted" className="w-fit font-normal">
                      {row.category}
                    </Badge>
                  </div>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {row.provider}
                </td>
                <td className="px-4 py-3">
                  <Switch
                    checked={value(row, "published")}
                    onCheckedChange={() => toggle(row, "published")}
                    disabled={pending}
                    aria-label={`Toggle published for ${row.name}`}
                  />
                </td>
                <td className="px-4 py-3">
                  <Switch
                    checked={value(row, "featured")}
                    onCheckedChange={() => toggle(row, "featured")}
                    disabled={pending}
                    aria-label={`Toggle featured for ${row.name}`}
                  />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Button asChild variant="ghost" size="icon" aria-label="Preview">
                      <Link to={`/agents/${row.slug}`} target="_blank">
                        <ExternalLink className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button asChild variant="ghost" size="icon" aria-label="Edit">
                      <Link to={`/admin/agents/${row.id}`}>
                        <Pencil className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Delete"
                      onClick={() => remove(row)}
                      disabled={pending}
                      className="text-danger hover:text-danger"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
