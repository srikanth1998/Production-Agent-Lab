import * as React from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { getAllAgents } from "@/lib/data/agents";
import { Button } from "@/components/ui/button";
import {
  AgentsTable,
  type AdminAgentRow,
} from "@/components/admin/AgentsTable";
import { Skeleton } from "@/components/ui/skeleton";

function toRow(agents: Awaited<ReturnType<typeof getAllAgents>>): AdminAgentRow[] {
  return agents.map((a) => ({
    id: a.id,
    slug: a.slug,
    name: a.name,
    icon: a.icon,
    status: a.status,
    category: a.category,
    provider: a.provider,
    featured: a.featured,
    published: a.published,
  }));
}

export default function AdminAgentsListPage() {
  const [loading, setLoading] = React.useState(true);
  const [rows, setRows] = React.useState<AdminAgentRow[]>([]);

  const load = React.useCallback(() => {
    getAllAgents().then((agents) => {
      setRows(toRow(agents));
      setLoading(false);
    });
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Agents</h1>
          <p className="mt-1 text-muted-foreground">
            {rows.length} agent{rows.length === 1 ? "" : "s"} • toggle publish and
            featured, or edit configuration.
          </p>
        </div>
        <Button asChild>
          <Link to="/admin/agents/new">
            <Plus className="h-4 w-4" />
            New agent
          </Link>
        </Button>
      </div>

      {loading ? (
        <Skeleton className="h-96 w-full" />
      ) : (
        <AgentsTable agents={rows} onChanged={load} />
      )}
    </div>
  );
}
