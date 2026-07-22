/**
 * Deterministic node/edge layout for the 3D agent orchestration network.
 * Kept as plain data so the scene is stable across renders and easy to reason
 * about. Positions are computed on a Fibonacci sphere for even distribution.
 */

export interface NetworkNode {
  id: string;
  label: string;
  position: [number, number, number];
  /** Visual accent: primary hub, or a semantic status color. */
  tone: "hub" | "primary" | "success" | "warning";
  scale: number;
}

const SATELLITES: { label: string; tone: NetworkNode["tone"] }[] = [
  { label: "RAG", tone: "primary" },
  { label: "Security", tone: "warning" },
  { label: "Observability", tone: "success" },
  { label: "AWS", tone: "primary" },
  { label: "Azure", tone: "primary" },
  { label: "Databricks", tone: "primary" },
  { label: "APIs", tone: "primary" },
  { label: "Vector DB", tone: "success" },
  { label: "Tools", tone: "warning" },
  { label: "LLM", tone: "primary" },
  { label: "Data", tone: "success" },
  { label: "Eval", tone: "primary" },
];

const RADIUS = 3.15;

function fibonacciSphere(count: number, radius: number): [number, number, number][] {
  const points: [number, number, number][] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    points.push([
      Math.cos(theta) * r * radius,
      y * radius * 0.72,
      Math.sin(theta) * r * radius,
    ]);
  }
  return points;
}

const positions = fibonacciSphere(SATELLITES.length, RADIUS);

export const HUB_NODE: NetworkNode = {
  id: "orchestrator",
  label: "Agent Orchestrator",
  position: [0, 0, 0],
  tone: "hub",
  scale: 0.42,
};

export const SATELLITE_NODES: NetworkNode[] = SATELLITES.map((s, i) => ({
  id: `node-${i}`,
  label: s.label,
  position: positions[i],
  tone: s.tone,
  scale: 0.2,
}));

export const NETWORK_NODES: NetworkNode[] = [HUB_NODE, ...SATELLITE_NODES];

/** Hub → satellite edges (orchestration) plus a light satellite mesh. */
export const NETWORK_EDGES: [NetworkNode, NetworkNode][] = [
  ...SATELLITE_NODES.map(
    (n) => [HUB_NODE, n] as [NetworkNode, NetworkNode],
  ),
  // A few cross-links for a networked feel.
  [SATELLITE_NODES[0], SATELLITE_NODES[7]],
  [SATELLITE_NODES[3], SATELLITE_NODES[4]],
  [SATELLITE_NODES[4], SATELLITE_NODES[5]],
  [SATELLITE_NODES[1], SATELLITE_NODES[8]],
  [SATELLITE_NODES[2], SATELLITE_NODES[11]],
  [SATELLITE_NODES[9], SATELLITE_NODES[0]],
];

export const TONE_COLORS: Record<NetworkNode["tone"], string> = {
  hub: "#3b82f6",
  primary: "#60a5fa",
  success: "#34d399",
  warning: "#fbbf24",
};
