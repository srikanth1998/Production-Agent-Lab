/**
 * Tool registry for future agent tool-calling.
 *
 * Design goals (enforced by the types + registry, not just documentation):
 *  - Public agents can only call tools on their explicit allowlist.
 *  - Every tool input is validated with a Zod schema before execution.
 *  - Sensitive / state-changing tools are flagged and can require approval.
 *  - Credentials live on the server; tools never receive raw secrets from the
 *    client, and no tool is exposed to the browser.
 *
 * Phase one ships only read-only, advisory tools so public demo agents cannot
 * perform high-impact actions.
 */

import { z } from "zod";

export type ToolRiskLevel = "low" | "medium" | "high";

export interface AgentTool<TInput = unknown, TOutput = unknown> {
  name: string;
  description: string;
  inputSchema: z.ZodType<TInput>;
  riskLevel: ToolRiskLevel;
  requiresApproval: boolean;
  execute: (input: TInput) => Promise<TOutput>;
}

const registry = new Map<string, AgentTool>();

export function registerTool<TInput, TOutput>(
  tool: AgentTool<TInput, TOutput>,
): void {
  if (registry.has(tool.name)) {
    throw new Error(`Tool "${tool.name}" is already registered.`);
  }
  registry.set(tool.name, tool as AgentTool);
}

export function getTool(name: string): AgentTool | undefined {
  return registry.get(name);
}

export function listTools(): AgentTool[] {
  return [...registry.values()];
}

export class ToolNotAllowedError extends Error {}
export class ToolApprovalRequiredError extends Error {}

/**
 * Execute a tool with allowlist + validation + approval enforcement. This is the
 * only supported path to run a tool; it must never be bypassed.
 */
export async function executeTool(options: {
  name: string;
  input: unknown;
  /** Tools this specific agent is permitted to call. */
  allowlist: string[];
  /** Whether an approval has already been granted for a sensitive action. */
  approvalGranted?: boolean;
}): Promise<unknown> {
  const { name, input, allowlist, approvalGranted } = options;

  if (!allowlist.includes(name)) {
    throw new ToolNotAllowedError(
      `Tool "${name}" is not on this agent's allowlist.`,
    );
  }

  const tool = registry.get(name);
  if (!tool) throw new Error(`Unknown tool "${name}".`);

  if (tool.requiresApproval && !approvalGranted) {
    throw new ToolApprovalRequiredError(
      `Tool "${name}" requires human approval before execution.`,
    );
  }

  // Validate input against the tool's schema — never trust model-generated args.
  const parsed = tool.inputSchema.parse(input);
  return tool.execute(parsed);
}

/* -------------------------------------------------------------------------- */
/*  Phase-one example tool: read-only, advisory, no side effects.             */
/* -------------------------------------------------------------------------- */

registerTool({
  name: "echo_scenario",
  description:
    "Advisory-only reference tool. Returns a normalized echo of the scenario for demonstration; performs no external action.",
  inputSchema: z.object({ scenario: z.string().max(4000) }),
  riskLevel: "low",
  requiresApproval: false,
  execute: async ({ scenario }) => ({
    normalized: scenario.trim(),
    note: "Advisory demo tool — no side effects were performed.",
  }),
});
