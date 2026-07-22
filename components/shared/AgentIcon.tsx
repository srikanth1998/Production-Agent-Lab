import {
  Activity,
  Boxes,
  Cloud,
  Cpu,
  Database,
  GitBranch,
  Layers,
  Network,
  ShieldCheck,
  Workflow,
  Bot,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Maps an agent's `icon` config string to a Lucide icon. Deliberately abstract,
 * technical iconography — no cartoon robots.
 */
const ICONS: Record<string, LucideIcon> = {
  "shield-check": ShieldCheck,
  database: Database,
  cloud: Cloud,
  activity: Activity,
  layers: Layers,
  network: Network,
  workflow: Workflow,
  cpu: Cpu,
  boxes: Boxes,
  "git-branch": GitBranch,
  bot: Bot,
};

export function resolveAgentIcon(name: string): LucideIcon {
  return ICONS[name] ?? Boxes;
}

export function AgentIcon({
  name,
  className,
  size = 22,
}: {
  name: string;
  className?: string;
  size?: number;
}) {
  const Icon = resolveAgentIcon(name);
  return <Icon size={size} className={className} aria-hidden="true" />;
}

/** Icon inside a rounded, tinted tile — used on agent cards and headers. */
export function AgentIconTile({
  name,
  className,
  size = "md",
}: {
  name: string;
  className?: string;
  size?: "md" | "lg";
}) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/10 text-primary",
        size === "lg" ? "h-14 w-14" : "h-11 w-11",
        className,
      )}
    >
      <AgentIcon name={name} size={size === "lg" ? 28 : 22} />
    </div>
  );
}
