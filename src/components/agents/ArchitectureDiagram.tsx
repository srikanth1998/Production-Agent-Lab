import { ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Renders a vertical architecture flow from a list of steps. Used both for the
 * agent's runtime data flow and its "how it works" sequence.
 */
export function ArchitectureDiagram({
  steps,
  className,
}: {
  steps: string[];
  className?: string;
}) {
  if (steps.length === 0) return null;
  return (
    <div className={cn("flex flex-col items-center", className)}>
      {steps.map((step, i) => (
        <div key={i} className="flex w-full max-w-sm flex-col items-center">
          <div className="w-full rounded-lg border bg-card px-4 py-3 text-center text-sm font-medium shadow-sm">
            {step}
          </div>
          {i < steps.length - 1 && (
            <ArrowDown
              className="my-1.5 h-4 w-4 text-muted-foreground"
              aria-hidden="true"
            />
          )}
        </div>
      ))}
    </div>
  );
}

/** Compact numbered "how it works" list. */
export function StepList({ steps }: { steps: string[] }) {
  return (
    <ol className="space-y-3">
      {steps.map((step, i) => (
        <li key={i} className="flex gap-3">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
            {i + 1}
          </span>
          <span className="pt-0.5 text-sm text-muted-foreground">{step}</span>
        </li>
      ))}
    </ol>
  );
}
