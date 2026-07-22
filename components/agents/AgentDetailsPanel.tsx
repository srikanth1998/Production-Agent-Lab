import { AlertTriangle } from "lucide-react";
import type { PublicAgent } from "@/types/agent";
import { Card, CardContent } from "@/components/ui/card";
import { TechnologyBadge } from "@/components/shared/TechnologyBadge";
import { formatDate } from "@/lib/utils";

const PROVIDER_LABELS: Record<string, string> = {
  mock: "Mock (demo)",
  openai: "OpenAI",
  "azure-openai": "Azure OpenAI",
  bedrock: "AWS Bedrock",
  databricks: "Databricks",
};

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-right text-sm font-medium">{value}</dd>
    </div>
  );
}

/** Right panel: structured agent metadata + usage limitations. */
export function AgentDetailsPanel({ agent }: { agent: PublicAgent }) {
  return (
    <div className="space-y-5">
      <Card>
        <CardContent className="p-5">
          <h3 className="text-sm font-semibold">Details</h3>
          <dl className="mt-2 divide-y divide-border/60">
            <DetailRow label="Category" value={agent.category} />
            {agent.bestSuitedFor && (
              <DetailRow label="Best suited for" value={agent.bestSuitedFor} />
            )}
            <DetailRow label="Input type" value="Natural language" />
            <DetailRow label="Output type" value="Structured review" />
            <DetailRow
              label="Model provider"
              value={PROVIDER_LABELS[agent.provider] ?? agent.provider}
            />
            {agent.modelName && (
              <DetailRow label="Model" value={agent.modelName} />
            )}
            <DetailRow label="Version" value={`v${agent.version}`} />
            <DetailRow
              label="Last updated"
              value={formatDate(agent.updatedAt)}
            />
          </dl>

          {agent.tags.length > 0 && (
            <div className="mt-4 border-t pt-4">
              <p className="mb-2 text-sm font-medium">Technologies</p>
              <div className="flex flex-wrap gap-1.5">
                {agent.tags.map((tag) => (
                  <TechnologyBadge key={tag} label={tag} />
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {agent.limitations.length > 0 && (
        <Card className="border-warning/30 bg-warning-muted/30">
          <CardContent className="p-5">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-warning">
              <AlertTriangle className="h-4 w-4" />
              Usage limitations
            </h3>
            <ul className="mt-3 space-y-2">
              {agent.limitations.map((l) => (
                <li
                  key={l}
                  className="flex gap-2 text-sm text-muted-foreground"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-warning" />
                  {l}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
