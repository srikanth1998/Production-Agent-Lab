import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { AgentForm } from "@/components/admin/AgentForm";
import { emptyAgentForm } from "@/lib/admin/agent-form-defaults";

export default function AdminAgentNewPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to="/admin/agents"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to agents
        </Link>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">
          New agent
        </h1>
        <p className="mt-1 text-muted-foreground">
          Define the agent entirely from configuration. It will render on its own
          page automatically.
        </p>
      </div>

      <AgentForm initial={emptyAgentForm()} />
    </div>
  );
}
