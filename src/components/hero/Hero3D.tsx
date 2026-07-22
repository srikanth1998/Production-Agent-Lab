import * as React from "react";

/**
 * Client-only wrapper for the 3D scene.
 *
 * - Lazily imported via React.lazy so the Three.js bundle is code-split and
 *   only loads when the hero renders.
 * - Shows a lightweight static SVG constellation as the Suspense fallback,
 *   which also serves low-power devices well.
 * - Wrapped in an error boundary so a WebGL failure degrades to the static
 *   graphic instead of breaking the hero.
 */
const AgentNetworkScene = React.lazy(
  () => import("@/components/hero/AgentNetworkScene"),
);

export function StaticConstellation() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <svg
        viewBox="0 0 400 400"
        className="h-full max-h-[420px] w-full max-w-[420px] opacity-90"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="hub-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.1" />
          </radialGradient>
        </defs>
        {[
          [200, 60],
          [320, 120],
          [340, 250],
          [250, 330],
          [130, 330],
          [60, 250],
          [70, 120],
          [150, 90],
        ].map(([x, y], i) => (
          <line
            key={i}
            x1="200"
            y1="200"
            x2={x}
            y2={y}
            stroke="#3b82f6"
            strokeOpacity="0.25"
            strokeWidth="1"
          />
        ))}
        {[
          [320, 120, "#60a5fa"],
          [340, 250, "#34d399"],
          [250, 330, "#fbbf24"],
          [130, 330, "#60a5fa"],
          [60, 250, "#34d399"],
          [70, 120, "#fbbf24"],
          [200, 60, "#60a5fa"],
          [150, 90, "#34d399"],
        ].map(([x, y, c], i) => (
          <circle key={i} cx={x as number} cy={y as number} r="6" fill={c as string} />
        ))}
        <circle cx="200" cy="200" r="42" fill="url(#hub-glow)" />
        <circle cx="200" cy="200" r="14" fill="#3b82f6" />
      </svg>
    </div>
  );
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };
  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return <StaticConstellation />;
    return this.props.children;
  }
}

export function Hero3D() {
  return (
    <div className="relative h-[340px] w-full sm:h-[420px] lg:h-[480px]">
      <SceneErrorBoundary>
        <React.Suspense fallback={<StaticConstellation />}>
          <AgentNetworkScene />
        </React.Suspense>
      </SceneErrorBoundary>
    </div>
  );
}
