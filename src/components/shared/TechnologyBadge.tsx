import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function TechnologyBadge({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  return (
    <Badge variant="muted" className={cn("font-normal", className)}>
      {label}
    </Badge>
  );
}

export function TechnologyBadgeList({
  tags,
  max,
  className,
}: {
  tags: string[];
  max?: number;
  className?: string;
}) {
  const shown = max ? tags.slice(0, max) : tags;
  const remaining = max ? tags.length - shown.length : 0;
  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {shown.map((tag) => (
        <TechnologyBadge key={tag} label={tag} />
      ))}
      {remaining > 0 && (
        <Badge variant="muted" className="font-normal">
          +{remaining}
        </Badge>
      )}
    </div>
  );
}
