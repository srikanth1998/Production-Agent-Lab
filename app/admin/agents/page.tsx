import Link from "next/link";
import { Plus } from "lucide-react";
import { getAllAgents } from "@/lib/data/agents";
import { Button } from "@/components/ui/button";
import {
  AgentsTable,
  type AdminAgentRow,
} from "@/components/admin/AgentsTable";

export default async function AdminAgentsPage() {
  const agents = await getAllAgents();
  const rows: AdminAgentRow[] = agents.map((a) => ({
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
          <Link href="/admin/agents/new">
            <Plus className="h-4 w-4" />
            New agent
          </Link>
        </Button>
      </div>

      <AgentsTable agents={rows} />
    </div>
  );
}
