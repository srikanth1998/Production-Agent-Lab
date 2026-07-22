import {
  ArrowRightLeft,
  FileInput,
  FileOutput,
  HelpCircle,
  Info,
} from "lucide-react";
import type { PublicAgent } from "@/types/agent";
import { Card, CardContent } from "@/components/ui/card";

function InfoBlock({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Info;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="flex items-center gap-1.5 text-sm font-semibold">
        <Icon className="h-4 w-4 text-primary" />
        {title}
      </h3>
      <div className="mt-2 text-sm text-muted-foreground">{children}</div>
    </div>
  );
}

/** Left panel: what the agent does, use cases, suggested questions, I/O. */
export function AgentInfoPanel({ agent }: { agent: PublicAgent }) {
  return (
    <Card>
      <CardContent className="space-y-6 p-5">
        <InfoBlock icon={Info} title="What this agent does">
          <p className="leading-relaxed">{agent.fullDescription}</p>
        </InfoBlock>

        {agent.capabilities.length > 0 && (
          <InfoBlock icon={ArrowRightLeft} title="What it reviews">
            <ul className="space-y-1.5">
              {agent.capabilities.map((c) => (
                <li key={c} className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  {c}
                </li>
              ))}
            </ul>
          </InfoBlock>
        )}

        {agent.suggestedPrompts.length > 0 && (
          <InfoBlock icon={HelpCircle} title="Suggested questions">
            <ul className="space-y-1.5">
              {agent.suggestedPrompts.map((p) => (
                <li key={p} className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-muted-foreground/50" />
                  {p}
                </li>
              ))}
            </ul>
          </InfoBlock>
        )}

        <div className="grid gap-4 border-t pt-5 sm:grid-cols-2">
          <InfoBlock icon={FileInput} title="Required input">
            {agent.inputDescription}
          </InfoBlock>
          <InfoBlock icon={FileOutput} title="Expected output">
            {agent.outputDescription}
          </InfoBlock>
        </div>
      </CardContent>
    </Card>
  );
}
