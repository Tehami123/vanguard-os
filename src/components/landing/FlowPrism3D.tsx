"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Edges } from "@react-three/drei";
import { CatmullRomCurve3, Color, MathUtils, Vector3, type Group, type Mesh, type MeshBasicMaterial } from "three";
import { Halo, ScrollRig, StudioLighting } from "./scenePrimitives";

export type FlowStage = "intake" | "policy" | "ledger";

const STAGE_X: Record<FlowStage, number> = { intake: -2.9, policy: 0, ledger: 2.9 };
const CYAN = new Color("#06B6D4");
const EMERALD = new Color("#10B981");
const BEADS_PER_RIBBON = 3;

interface FlowPrismProps {
  active: boolean;
  reducedMotion: boolean;
  activeStage: FlowStage;
}

interface RibbonSpec {
  curve: CatmullRomCurve3;
  speed: number;
  phase: number;
}

function buildRibbons(): RibbonSpec[] {
  const lanes = [-0.9, -0.45, 0, 0.45, 0.9];
  return lanes.map((lane, index) => {
    const depth = (index - 2) * 0.22;
    const points = [
      new Vector3(-5, lane * 1.4 + 0.2, depth * 2),
      new Vector3(STAGE_X.intake, lane * 0.35, depth),
      new Vector3(-1.45, lane * 0.9 + Math.sin(index) * 0.25, depth * 1.6),
      new Vector3(STAGE_X.policy, lane * 0.18, depth * 0.5),
      new Vector3(1.45, -lane * 0.85 + Math.cos(index) * 0.2, -depth * 1.4),
      new Vector3(STAGE_X.ledger, lane * 0.22, depth * 0.4),
      new Vector3(5, lane * 1.1 - 0.15, -depth * 2),
    ];
    return {
      curve: new CatmullRomCurve3(points, false, "catmullrom", 0.5),
      speed: 0.09 + index * 0.012,
      phase: index * 0.21,
    };
  });
}

function Ribbon({ spec, reducedMotion }: { spec: RibbonSpec; reducedMotion: boolean }) {
  const beadRefs = useRef<(Mesh | null)[]>([]);
  const scratch = useMemo(() => new Vector3(), []);

  useFrame(({ clock }) => {
    for (let i = 0; i < BEADS_PER_RIBBON; i += 1) {
      const bead = beadRefs.current[i];
      if (!bead) continue;
      const t = reducedMotion
        ? (i + 1) / (BEADS_PER_RIBBON + 1)
        : (clock.elapsedTime * spec.speed + spec.phase + i / BEADS_PER_RIBBON) % 1;
      spec.curve.getPointAt(t, scratch);
      bead.position.copy(scratch);
      const settle = MathUtils.smoothstep(t, 0.48, 0.62);
      (bead.material as MeshBasicMaterial).color.lerpColors(CYAN, EMERALD, settle);
      bead.scale.setScalar(0.5 + Math.sin(t * Math.PI) * 0.7);
    }
  });

  return (
    <group>
      <mesh>
        <tubeGeometry args={[spec.curve, 240, 0.018, 10, false]} />
        <meshPhysicalMaterial color="#0B0F17" emissive="#06B6D4" emissiveIntensity={0.35} metalness={0.8} roughness={0.25} transparent opacity={0.85} />
      </mesh>
      <mesh>
        <tubeGeometry args={[spec.curve, 240, 0.05, 10, false]} />
        <meshBasicMaterial color="#06B6D4" transparent opacity={0.05} depthWrite={false} />
      </mesh>
      {Array.from({ length: BEADS_PER_RIBBON }, (_, i) => (
        <mesh
          key={i}
          ref={(node) => {
            beadRefs.current[i] = node;
          }}
        >
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshBasicMaterial color="#06B6D4" toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

function useStageEmphasis(isActive: boolean, reducedMotion: boolean) {
  const ref = useRef<Group | null>(null);
  useFrame((_, delta) => {
    if (!ref.current) return;
    const target = isActive ? 1.12 : 1;
    ref.current.scale.setScalar(
      reducedMotion ? target : MathUtils.damp(ref.current.scale.x, target, 5, Math.min(delta, 1 / 30)),
    );
  });
  return ref;
}

function IntakeGate({ isActive, reducedMotion }: { isActive: boolean; reducedMotion: boolean }) {
  const ref = useStageEmphasis(isActive, reducedMotion);
  const spinRef = useRef<Group | null>(null);
  useFrame((_, delta) => {
    if (spinRef.current && !reducedMotion) spinRef.current.rotation.z += Math.min(delta, 1 / 30) * 0.4;
  });
  return (
    <group ref={ref} position={[STAGE_X.intake, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
      <group ref={spinRef}>
        <mesh>
          <torusGeometry args={[0.62, 0.06, 32, 120]} />
          <meshPhysicalMaterial color="#1E2530" metalness={1} roughness={0.2} clearcoat={1} />
        </mesh>
        <mesh>
          <torusGeometry args={[0.5, 0.008, 8, 120]} />
          <meshBasicMaterial color={isActive ? "#A5F3FC" : "#06B6D4"} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

function PolicyPrism({ isActive, reducedMotion }: { isActive: boolean; reducedMotion: boolean }) {
  const ref = useStageEmphasis(isActive, reducedMotion);
  const prismRef = useRef<Mesh | null>(null);
  useFrame(({ clock }) => {
    if (!prismRef.current || reducedMotion) return;
    prismRef.current.rotation.y = clock.elapsedTime * 0.35;
    prismRef.current.position.y = Math.sin(clock.elapsedTime * 0.9) * 0.06;
  });
  return (
    <group ref={ref} position={[STAGE_X.policy, 0, 0]}>
      <mesh ref={prismRef}>
        <cylinderGeometry args={[0.78, 0.78, 1.5, 3, 1]} />
        <meshPhysicalMaterial
          color="#0B0F17"
          metalness={0.1}
          roughness={0.04}
          clearcoat={1}
          transparent
          opacity={0.42}
          emissive="#06B6D4"
          emissiveIntensity={isActive ? 0.22 : 0.08}
        />
        <Edges threshold={15} color={isActive ? "#E0F2FE" : "#94A3B8"} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.92, 0]}>
        <torusGeometry args={[0.9, 0.006, 8, 160]} />
        <meshBasicMaterial color="#06B6D4" transparent opacity={0.6} toneMapped={false} />
      </mesh>
    </group>
  );
}

function LedgerStack({ isActive, reducedMotion }: { isActive: boolean; reducedMotion: boolean }) {
  const ref = useStageEmphasis(isActive, reducedMotion);
  return (
    <group ref={ref} position={[STAGE_X.ledger, 0, 0]} rotation={[0.25, 0, 0]}>
      {[-0.32, 0, 0.32].map((y, index) => (
        <group key={y} position={[0, y, 0]}>
          <mesh>
            <cylinderGeometry args={[0.62 - index * 0.04, 0.62 - index * 0.04, 0.12, 64]} />
            <meshPhysicalMaterial color="#1E2530" metalness={1} roughness={0.24} clearcoat={1} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.62 - index * 0.04, 0.008, 8, 120]} />
            <meshBasicMaterial color={isActive ? "#6EE7B7" : "#10B981"} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function FlowRig({ reducedMotion, activeStage }: Omit<FlowPrismProps, "active">) {
  const rigRef = useRef<Group | null>(null);
  const ribbons = useMemo(() => buildRibbons(), []);

  useFrame((state, delta) => {
    if (!rigRef.current || reducedMotion) return;
    const step = Math.min(delta, 1 / 30);
    rigRef.current.rotation.y = MathUtils.damp(rigRef.current.rotation.y, state.pointer.x * 0.12, 2, step);
    rigRef.current.rotation.x = MathUtils.damp(rigRef.current.rotation.x, 0.12 - state.pointer.y * 0.08, 2, step);
  });

  return (
    <group ref={rigRef} rotation={[0.12, 0, 0]}>
      {ribbons.map((spec, index) => (
        <Ribbon key={index} spec={spec} reducedMotion={reducedMotion} />
      ))}
      <IntakeGate isActive={activeStage === "intake"} reducedMotion={reducedMotion} />
      <PolicyPrism isActive={activeStage === "policy"} reducedMotion={reducedMotion} />
      <LedgerStack isActive={activeStage === "ledger"} reducedMotion={reducedMotion} />
    </group>
  );
}

export function FlowPrism3D({ active, reducedMotion, activeStage }: FlowPrismProps) {
  const isRunning = active && !reducedMotion;
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={isRunning ? "always" : "demand"}
      camera={{ position: [0, 0.3, 7.4], fov: 36 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ touchAction: "pan-y" }}
    >
      <StudioLighting />
      <ScrollRig reducedMotion={reducedMotion} yaw={0.22} pitch={0.08} lift={0.15}>
        <Halo color="#06B6D4" scale={5} opacity={0.2} position={[0, 0, -1.8]} />
        <Halo color="#10B981" scale={3.2} opacity={0.14} position={[2.6, 0, -1.6]} />
        <FlowRig reducedMotion={reducedMotion} activeStage={activeStage} />
      </ScrollRig>
    </Canvas>
  );
}
