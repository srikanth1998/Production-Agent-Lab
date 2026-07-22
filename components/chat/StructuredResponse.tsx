import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Info,
  ListChecks,
  Lightbulb,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import type {
  ChecklistItem,
  Finding,
  ResponseSection,
  RiskLevel,
  StructuredAgentResponse,
} from "@/types/chat";
import { cn } from "@/lib/utils";

const RISK_META: Record<
  RiskLevel,
  { label: string; badge: string; ring: string; icon: typeof ShieldAlert }
> = {
  low: {
    label: "Low",
    badge: "bg-success-muted text-success",
    ring: "border-success/30",
    icon: CheckCircle2,
  },
  medium: {
    label: "Medium",
    badge: "bg-warning-muted text-warning",
    ring: "border-warning/30",
    icon: AlertTriangle,
  },
  high: {
    label: "High",
    badge: "bg-danger-muted text-danger",
    ring: "border-danger/30",
    icon: ShieldAlert,
  },
  critical: {
    label: "Critical",
    badge: "bg-danger-muted text-danger",
    ring: "border-danger/40",
    icon: ShieldAlert,
  },
  info: {
    label: "Info",
    badge: "bg-info-muted text-info",
    ring: "border-info/30",
    icon: Info,
  },
};

const SEVERITY_META: Record<
  Finding["severity"],
  { dot: string; text: string; label: string }
> = {
  high: { dot: "bg-danger", text: "text-danger", label: "High" },
  medium: { dot: "bg-warning", text: "text-warning", label: "Medium" },
  low: { dot: "bg-success", text: "text-success", label: "Low" },
  info: { dot: "bg-info", text: "text-info", label: "Info" },
};

function SectionCard({
  title,
  icon: Icon,
  children,
  className,
}: {
  title?: string;
  icon?: typeof Info;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-lg border bg-background p-4", className)}>
      {title && (
        <h4 className="mb-2.5 flex items-center gap-1.5 text-sm font-semibold">
          {Icon && <Icon className="h-4 w-4 text-primary" />}
          {title}
        </h4>
      )}
      {children}
    </div>
  );
}

function RiskSection({
  level,
  operationType,
  body,
  title,
}: Extract<ResponseSection, { kind: "risk" }>) {
  const meta = RISK_META[level];
  const Icon = meta.icon;
  return (
    <div className={cn("rounded-lg border bg-background p-4", meta.ring)}>
      <div className="flex items-center justify-between gap-3">
        <h4 className="flex items-center gap-1.5 text-sm font-semibold">
          <Icon className="h-4 w-4" />
          {title ?? "Risk assessment"}
        </h4>
        <span
          className={cn(
            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
            meta.badge,
          )}
        >
          {meta.label} risk
        </span>
      </div>
      {operationType && (
        <p className="mt-2 text-xs text-muted-foreground">
          Operation: <span className="font-medium text-foreground">{operationType}</span>
        </p>
      )}
      {body && <p className="mt-2 text-sm text-muted-foreground">{body}</p>}
    </div>
  );
}

function ChecklistRow({ item }: { item: ChecklistItem }) {
  const Icon =
    item.present === true ? CheckCircle2 : item.present === false ? XCircle : Circle;
  const color =
    item.present === true
      ? "text-success"
      : item.present === false
        ? "text-danger"
        : "text-muted-foreground";
  return (
    <li className="flex items-start gap-2.5 py-1.5">
      <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", color)} />
      <div className="min-w-0">
        <span className="text-sm font-medium">{item.label}</span>
        {item.note && (
          <span className="ml-1 text-sm text-muted-foreground">— {item.note}</span>
        )}
      </div>
    </li>
  );
}

function FindingRow({ finding }: { finding: Finding }) {
  const meta = SEVERITY_META[finding.severity];
  return (
    <li className="rounded-md border bg-card/50 p-3">
      <div className="flex items-center gap-2">
        <span className={cn("h-2 w-2 rounded-full", meta.dot)} />
        <span className="text-sm font-medium">{finding.title}</span>
        <span className={cn("ml-auto text-xs font-medium", meta.text)}>
          {meta.label}
        </span>
      </div>
      <p className="mt-1.5 text-sm text-muted-foreground">{finding.detail}</p>
    </li>
  );
}

function Section({ section }: { section: ResponseSection }) {
  switch (section.kind) {
    case "summary":
      return (
        <SectionCard title={section.title} icon={section.title ? Info : undefined}>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {section.body}
          </p>
        </SectionCard>
      );
    case "risk":
      return <RiskSection {...section} />;
    case "checklist":
      return (
        <SectionCard title={section.title ?? "Checklist"} icon={ListChecks}>
          <ul className="divide-y divide-border/60">
            {section.items.map((item, i) => (
              <ChecklistRow key={i} item={item} />
            ))}
          </ul>
        </SectionCard>
      );
    case "findings":
      return (
        <SectionCard title={section.title ?? "Findings"} icon={AlertTriangle}>
          <ul className="space-y-2">
            {section.items.map((f, i) => (
              <FindingRow key={i} finding={f} />
            ))}
          </ul>
        </SectionCard>
      );
    case "recommendation":
      return (
        <div className="rounded-lg border border-info/30 bg-info-muted/40 p-4">
          <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-info">
            <Lightbulb className="h-4 w-4" />
            {section.title ?? "Recommendation"}
          </h4>
          <p className="text-sm leading-relaxed text-foreground/90">
            {section.body}
          </p>
        </div>
      );
    case "steps":
      return (
        <SectionCard title={section.title} icon={ListChecks}>
          <ol className="space-y-2">
            {section.items.map((item, i) => (
              <li key={i} className="flex gap-3 text-sm">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {i + 1}
                </span>
                <span className="text-muted-foreground">{item}</span>
              </li>
            ))}
          </ol>
        </SectionCard>
      );
    case "bullets":
      return (
        <SectionCard title={section.title}>
          <ul className="space-y-1.5">
            {section.items.map((item, i) => (
              <li key={i} className="flex gap-2 text-sm text-muted-foreground">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                {item}
              </li>
            ))}
          </ul>
        </SectionCard>
      );
    default:
      return null;
  }
}

export function StructuredResponse({
  response,
}: {
  response: StructuredAgentResponse;
}) {
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold">{response.headline}</p>
      {response.sections.map((section, i) => (
        <Section key={i} section={section} />
      ))}
    </div>
  );
}
