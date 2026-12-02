"use client";

import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Bounds, Grid, Html, Line, OrbitControls, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { TEMPLATES, TONE_HEX, type DiagramNode, type DiagramTemplate, type NodeTone } from "@/lib/content/diagrams";
import type { DiagramKind } from "@/lib/content/types";

const INK = "#1d1b18";
const PAPER = "#f4ebe0";

function useTone(tone: NodeTone, active: boolean) {
  return useMemo(() => {
    const base = new THREE.Color(TONE_HEX[tone]);
    if (active) return base;
    return base.clone().lerp(new THREE.Color(PAPER), 0.55);
  }, [tone, active]);
}

function NodeMesh({
  node,
  active,
  label,
}: {
  node: DiagramNode;
  active: boolean;
  label?: string;
}) {
  const group = useRef<THREE.Group>(null);
  const color = useTone(node.tone, active);
  const [sx, sy, sz] = node.size ?? (node.shape === "db" ? [1.5, 1.1, 1.5] : [1.5, 0.95, 1.0]);

  useFrame((state, delta) => {
    if (!group.current) return;
    const target = active ? 1.06 : 1;
    const s = THREE.MathUtils.damp(group.current.scale.x, target, 8, delta);
    group.current.scale.setScalar(s);
    if (active) {
      group.current.position.y = node.pos[1] + Math.sin(state.clock.elapsedTime * 1.6 + node.pos[0]) * 0.035;
    } else {
      group.current.position.y = THREE.MathUtils.damp(group.current.position.y, node.pos[1], 8, delta);
    }
  });

  const common = {
    castShadow: true,
    receiveShadow: true,
  } as const;

  return (
    <group ref={group} position={node.pos}>
      {node.shape === "sphere" ? (
        <mesh {...common}>
          <sphereGeometry args={[0.62, 32, 32]} />
          <meshStandardMaterial color={color} roughness={0.42} metalness={0.05} />
        </mesh>
      ) : node.shape === "cylinder" ? (
        <mesh {...common}>
          <cylinderGeometry args={[0.72, 0.72, sy, 40]} />
          <meshStandardMaterial color={color} roughness={0.5} />
        </mesh>
      ) : node.shape === "db" ? (
        <group>
          <mesh {...common} position={[0, -0.12, 0]}>
            <cylinderGeometry args={[0.78, 0.78, sy * 0.72, 40]} />
            <meshStandardMaterial color={color} roughness={0.45} />
          </mesh>
          <mesh {...common} position={[0, sy * 0.3, 0]}>
            <cylinderGeometry args={[0.78, 0.78, 0.16, 40]} />
            <meshStandardMaterial color={color} roughness={0.35} />
          </mesh>
          <mesh position={[0, sy * 0.3 + 0.085, 0]}>
            <cylinderGeometry args={[0.6, 0.6, 0.02, 40]} />
            <meshStandardMaterial color={INK} transparent opacity={0.18} />
          </mesh>
        </group>
      ) : (
        <RoundedBox {...common} args={[sx, sy, sz]} radius={0.14} smoothness={4}>
          <meshStandardMaterial color={color} roughness={0.48} metalness={0.03} />
        </RoundedBox>
      )}

      {active && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -sy / 2 - 0.012, 0]}>
          <ringGeometry args={[0.85, 1.0, 48]} />
          <meshBasicMaterial color={INK} transparent opacity={0.16} side={THREE.DoubleSide} />
        </mesh>
      )}

      <Html
        center
        position={[0, sy / 2 + (node.shape === "db" ? 0.34 : 0.42), 0]}
        zIndexRange={[20, 0]}
        style={{ pointerEvents: "none", userSelect: "none" }}
      >
        <div
          style={{
            fontFamily: "var(--font-jetbrains), ui-monospace, monospace",
            fontSize: 10.5,
            lineHeight: 1.25,
            whiteSpace: "nowrap",
            padding: "2px 6px",
            borderRadius: 5,
            border: `1px solid ${active ? INK : "rgba(29,27,24,0.25)"}`,
            background: active ? "#f9f2e8" : "rgba(249,242,232,0.72)",
            color: INK,
            fontWeight: active ? 700 : 500,
            boxShadow: active ? "1px 1.5px 0 rgba(29,27,24,0.9)" : "none",
            transform: "translateY(-2px)",
          }}
        >
          {label ?? node.label}
          {node.sub && (
            <span style={{ display: "block", fontSize: 8.5, opacity: 0.62, fontWeight: 500 }}>
              {node.sub}
            </span>
          )}
        </div>
      </Html>
    </group>
  );
}

function Packet({ from, to, offset }: { from: THREE.Vector3; to: THREE.Vector3; offset: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = (state.clock.elapsedTime * 0.45 + offset) % 1;
    ref.current.position.lerpVectors(from, to, t);
    ref.current.position.y += Math.sin(t * Math.PI) * 0.25;
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.075, 12, 12]} />
      <meshBasicMaterial color={INK} />
    </mesh>
  );
}

function Edge({
  from,
  to,
  dashed,
  live,
  index,
}: {
  from: THREE.Vector3;
  to: THREE.Vector3;
  dashed?: boolean;
  live: boolean;
  index: number;
}) {
  const mid = useMemo(() => from.clone().lerp(to, 0.5).add(new THREE.Vector3(0, 0.12, 0)), [from, to]);
  const curve = useMemo(() => new THREE.QuadraticBezierCurve3(from, mid, to), [from, mid, to]);
  const points = useMemo(() => curve.getPoints(24), [curve]);
  return (
    <group>
      <Line
        points={points}
        color={live ? INK : "rgba(29,27,24,0.28)"}
        lineWidth={live ? 1.6 : 1}
        dashed={dashed}
        dashSize={0.16}
        gapSize={0.12}
      />
      {live && !dashed && <Packet from={from} to={to} offset={index * 0.17} />}
    </group>
  );
}

function SceneContent({
  kind,
  active = [],
  labels,
  template,
}: {
  kind: DiagramKind;
  active?: string[];
  labels?: Record<string, string>;
  template?: DiagramTemplate;
}) {
  const tpl = template ?? TEMPLATES[kind];
  const posById = useMemo(() => {
    const m = new Map<string, THREE.Vector3>();
    tpl.nodes.forEach((n) => m.set(n.id, new THREE.Vector3(...n.pos).add(new THREE.Vector3(0, 0.1, 0))));
    return m;
  }, [tpl]);
  const activeSet = useMemo(() => new Set(active), [active]);
  const live = (id: string) => activeSet.size === 0 || activeSet.has(id);

  return (
    <>
      <color attach="background" args={[PAPER]} />
      <ambientLight intensity={0.85} />
      <directionalLight
        position={[6, 10, 6]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
      />
      <directionalLight position={[-8, 4, -6]} intensity={0.35} color="#cfe3b2" />

      <Grid
        position={[0, -0.62, 0]}
        args={[24, 24]}
        cellSize={0.8}
        cellThickness={0.6}
        cellColor="#ddd3c5"
        sectionSize={4}
        sectionThickness={1}
        sectionColor="#c6bbac"
        fadeDistance={34}
        fadeStrength={1.4}
        infiniteGrid
      />

      <Bounds fit clip observe margin={1.35}>
        <group>
          {tpl.edges.map((e, i) => {
            const a = posById.get(e.from);
            const b = posById.get(e.to);
            if (!a || !b) return null;
            return (
              <Edge
                key={`${e.from}-${e.to}-${i}`}
                from={a}
                to={b}
                dashed={e.dashed}
                live={live(e.from) && live(e.to)}
                index={i}
              />
            );
          })}
          {tpl.nodes.map((n) => (
            <NodeMesh key={n.id} node={n} active={live(n.id)} label={labels?.[n.id]} />
          ))}
        </group>
      </Bounds>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.615, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <shadowMaterial transparent opacity={0.16} color="#503c23" />
      </mesh>
      <OrbitControls
        enablePan={false}
        enableZoom
        minZoom={35}
        maxZoom={110}
        minPolarAngle={0.55}
        maxPolarAngle={1.25}
        target={[0, 0, 0]}
      />
    </>
  );
}

export default function DiagramScene({
  kind,
  active,
  labels,
  className,
  template,
}: {
  kind: DiagramKind;
  active?: string[];
  labels?: Record<string, string>;
  className?: string;
  template?: DiagramTemplate;
}) {
  return (
    <div className={className} style={{ width: "100%", height: "100%", minHeight: 260 }}>
      <Canvas
        orthographic
        shadows
        dpr={[1, 2]}
        camera={{ position: [9, 8.5, 11], zoom: 62, near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: false }}
        fallback={
          <div style={{ padding: 20, fontSize: 12, color: "#6f6961" }}>
            3D view needs WebGL. The step text below carries the same information.
          </div>
        }
      >
        <Suspense fallback={null}>
          <SceneContent kind={kind} active={active} labels={labels} template={template} />
        </Suspense>
      </Canvas>
    </div>
  );
}