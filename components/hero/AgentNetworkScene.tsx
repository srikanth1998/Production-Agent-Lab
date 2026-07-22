"use client";

import * as React from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Line, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import {
  HUB_NODE,
  NETWORK_EDGES,
  NETWORK_NODES,
  SATELLITE_NODES,
  TONE_COLORS,
  type NetworkNode,
} from "@/components/hero/agent-network-data";

/**
 * Interactive 3D agent orchestration network.
 *
 * A central orchestrator node connected to domain nodes (RAG, Security, AWS,
 * Azure, Databricks, APIs, Observability, …). Data "packets" travel along the
 * hub→node links to convey live orchestration. The scene is intentionally calm
 * and technical — no cartoon robots, no neon.
 */

function Node({ node, reducedMotion }: { node: NetworkNode; reducedMotion: boolean }) {
  const ref = React.useRef<THREE.Mesh>(null);
  const color = TONE_COLORS[node.tone];
  const isHub = node.tone === "hub";

  useFrame((state) => {
    if (reducedMotion || !ref.current) return;
    // Gentle individual bob so nodes feel alive without being busy.
    const t = state.clock.elapsedTime;
    const seed = node.position[0] + node.position[2];
    ref.current.position.y =
      node.position[1] + Math.sin(t * 0.8 + seed) * 0.05;
  });

  return (
    <group>
      <mesh ref={ref} position={node.position}>
        {isHub ? (
          <icosahedronGeometry args={[node.scale, 1]} />
        ) : (
          <sphereGeometry args={[node.scale, 24, 24]} />
        )}
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isHub ? 0.6 : 0.4}
          roughness={0.35}
          metalness={0.1}
        />
      </mesh>
      {/* Soft halo ring around each node for depth. */}
      <mesh position={node.position}>
        <sphereGeometry args={[node.scale * 1.7, 16, 16]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={isHub ? 0.12 : 0.08}
        />
      </mesh>
    </group>
  );
}

function Edges() {
  return (
    <>
      {NETWORK_EDGES.map(([a, b], i) => (
        <Line
          key={i}
          points={[a.position, b.position]}
          color="#3b82f6"
          transparent
          opacity={0.22}
          lineWidth={1}
        />
      ))}
    </>
  );
}

interface Packet {
  target: THREE.Vector3;
  offset: number;
  speed: number;
}

function Packets({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = React.useRef<THREE.Group>(null);
  const packets = React.useMemo<Packet[]>(
    () =>
      SATELLITE_NODES.map((n, i) => ({
        target: new THREE.Vector3(...n.position),
        offset: (i / SATELLITE_NODES.length) * 1,
        speed: 0.18 + (i % 4) * 0.04,
      })),
    [],
  );
  const hub = React.useMemo(() => new THREE.Vector3(...HUB_NODE.position), []);

  useFrame((state) => {
    if (reducedMotion || !groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.children.forEach((child, i) => {
      const p = packets[i];
      // Ping-pong along the hub→node edge to look like request/response flow.
      const cycle = (t * p.speed + p.offset) % 1;
      const eased = cycle < 0.5 ? cycle * 2 : (1 - cycle) * 2;
      child.position.lerpVectors(hub, p.target, eased);
    });
  });

  if (reducedMotion) return null;

  return (
    <group ref={groupRef}>
      {packets.map((_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshBasicMaterial color="#93c5fd" />
        </mesh>
      ))}
    </group>
  );
}

function Scene({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = React.useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (reducedMotion || !groupRef.current) return;
    // Slow, steady rotation of the whole constellation.
    groupRef.current.rotation.y += delta * 0.12;
    groupRef.current.rotation.x =
      Math.sin(state.clock.elapsedTime * 0.15) * 0.08;
  });

  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight position={[6, 6, 6]} intensity={40} color="#93c5fd" />
      <pointLight position={[-6, -4, -6]} intensity={20} color="#3b82f6" />
      <group ref={groupRef}>
        <Edges />
        {NETWORK_NODES.map((node) => (
          <Node key={node.id} node={node} reducedMotion={reducedMotion} />
        ))}
        <Packets reducedMotion={reducedMotion} />
      </group>
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate={false}
        rotateSpeed={0.5}
        makeDefault
      />
    </>
  );
}

export default function AgentNetworkScene() {
  const [reducedMotion, setReducedMotion] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return (
    <Canvas
      camera={{ position: [0, 0.5, 8.5], fov: 42 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      aria-hidden="true"
    >
      <Scene reducedMotion={reducedMotion} />
    </Canvas>
  );
}
