"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { MathUtils, type Group, type Mesh, type MeshPhysicalMaterial } from "three";
import { CURRENCY_ACCOUNTS, type CurrencyCode } from "./data";
import { FresnelShell, Halo, ScrollRig, StudioLighting, wrapToNearest } from "./scenePrimitives";

const NODE_ORBIT = 2.15;

interface VaultSculptureProps {
  active: boolean;
  reducedMotion: boolean;
  activeCurrency: CurrencyCode;
}

interface GyroRingProps {
  radius: number;
  tube: number;
  axis: "x" | "y" | "z";
  speed: number;
  baseRotation: [number, number, number];
  reducedMotion: boolean;
}

function GyroRing({ radius, tube, axis, speed, baseRotation, reducedMotion }: GyroRingProps) {
  const ref = useRef<Group | null>(null);
  useFrame((_, delta) => {
    if (!ref.current || reducedMotion) return;
    ref.current.rotation[axis] += Math.min(delta, 1 / 30) * speed;
  });
  return (
    <group rotation={baseRotation}>
      <group ref={ref}>
        <mesh>
          <torusGeometry args={[radius, tube, 48, 220]} />
          <meshPhysicalMaterial color="#1E2530" metalness={1} roughness={0.22} clearcoat={1} clearcoatRoughness={0.12} />
        </mesh>
        <mesh>
          <torusGeometry args={[radius, tube * 0.18, 8, 220]} />
          <meshBasicMaterial color="#CBD5E1" transparent opacity={0.35} toneMapped={false} />
        </mesh>
        {[0, Math.PI].map((angle) => (
          <mesh key={angle} position={[Math.cos(angle) * radius, Math.sin(angle) * radius, 0]}>
            <cylinderGeometry args={[tube * 1.25, tube * 1.25, tube * 3.2, 24]} />
            <meshPhysicalMaterial color="#334155" metalness={1} roughness={0.3} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function GlowingCore({ reducedMotion }: { reducedMotion: boolean }) {
  const coreRef = useRef<Mesh | null>(null);
  useFrame(({ clock }) => {
    if (!coreRef.current || reducedMotion) return;
    const t = clock.elapsedTime;
    coreRef.current.rotation.y = t * 0.4;
    coreRef.current.rotation.x = t * 0.25;
    coreRef.current.scale.setScalar(1 + Math.sin(t * 1.6) * 0.04);
  });
  return (
    <group>
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.42, 1]} />
        <meshPhysicalMaterial
          color="#064E3B"
          emissive="#10B981"
          emissiveIntensity={1.4}
          metalness={0.3}
          roughness={0.15}
          flatShading
          toneMapped={false}
        />
      </mesh>
      <FresnelShell radius={0.62} color="#10B981" power={2.2} intensity={1.2} />
      <FresnelShell radius={1.05} color="#06B6D4" power={4} intensity={0.35} />
      <pointLight color="#10B981" intensity={6} distance={4} />
    </group>
  );
}

interface CurrencyNodeProps {
  code: CurrencyCode;
  angle: number;
  isActive: boolean;
  reducedMotion: boolean;
}

function CurrencyNode({ code, angle, isActive, reducedMotion }: CurrencyNodeProps) {
  const bodyRef = useRef<Group | null>(null);
  const materialRef = useRef<MeshPhysicalMaterial | null>(null);

  useFrame(({ clock }, delta) => {
    const body = bodyRef.current;
    const material = materialRef.current;
    if (!body || !material) return;
    const step = Math.min(delta, 1 / 30);
    const targetScale = isActive ? 1.35 : 0.9;
    body.scale.setScalar(reducedMotion ? targetScale : MathUtils.damp(body.scale.x, targetScale, 5, step));
    body.position.y = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 1.2 + angle * 2) * 0.08;
    if (!reducedMotion) body.rotation.y += step * 0.6;
    material.emissiveIntensity = MathUtils.damp(material.emissiveIntensity, isActive ? 0.9 : 0.12, 4, step);
  });

  return (
    <group position={[Math.cos(angle) * NODE_ORBIT, 0, Math.sin(angle) * NODE_ORBIT]}>
      <group ref={bodyRef}>
        <mesh>
          <octahedronGeometry args={[0.26, 0]} />
          <meshPhysicalMaterial
            ref={materialRef}
            color="#0B0F17"
            emissive={isActive ? "#10B981" : "#06B6D4"}
            emissiveIntensity={0.12}
            metalness={0.2}
            roughness={0.05}
            clearcoat={1}
            transparent
            opacity={0.78}
            flatShading
          />
        </mesh>
        <mesh>
          <octahedronGeometry args={[0.3, 0]} />
          <meshBasicMaterial color={isActive ? "#6EE7B7" : "#94A3B8"} wireframe transparent opacity={0.45} />
        </mesh>
      </group>
      <Html center position={[0, -0.52, 0]} zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
        <span
          aria-hidden="true"
          className={`rounded-full border px-2 py-0.5 font-mono text-[11px] tabular-nums tracking-wider backdrop-blur-md transition-colors duration-500 ${
            isActive ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200" : "border-white/[0.08] bg-[#0B0F17]/70 text-[#94A3B8]"
          }`}
        >
          {code}
        </span>
      </Html>
    </group>
  );
}

function VaultRig({ reducedMotion, activeCurrency, isRunning }: Omit<VaultSculptureProps, "active"> & { isRunning: boolean }) {
  const orbitRef = useRef<Group | null>(null);
  const tiltRef = useRef<Group | null>(null);
  const orbitAngle = useRef(0);
  const orbitTarget = useRef(0);
  const invalidate = useThree((state) => state.invalidate);

  const nodeAngles = useMemo(
    () => CURRENCY_ACCOUNTS.map((account, index) => ({ code: account.code, angle: (index / CURRENCY_ACCOUNTS.length) * Math.PI * 2 })),
    [],
  );

  const activeAccount = CURRENCY_ACCOUNTS.find((account) => account.code === activeCurrency) ?? CURRENCY_ACCOUNTS[0];

  useEffect(() => {
    const node = nodeAngles.find((entry) => entry.code === activeCurrency);
    if (!node) return;
    orbitTarget.current = wrapToNearest(orbitAngle.current, node.angle - Math.PI / 2);
    if (!isRunning) invalidate();
  }, [activeCurrency, nodeAngles, invalidate, isRunning]);

  useFrame((state, delta) => {
    const orbit = orbitRef.current;
    const tilt = tiltRef.current;
    if (!orbit || !tilt) return;
    const step = Math.min(delta, 1 / 30);
    const sway = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.35) * 0.12;
    orbitAngle.current = reducedMotion
      ? orbitTarget.current
      : MathUtils.damp(orbitAngle.current, orbitTarget.current, 2.6, step);
    orbit.rotation.y = orbitAngle.current + sway;

    const tiltX = 0.32 + activeAccount.tilt + (reducedMotion ? 0 : -state.pointer.y * 0.1);
    const tiltZ = activeAccount.tilt * 0.6 + (reducedMotion ? 0 : state.pointer.x * 0.1);
    tilt.rotation.x = reducedMotion ? tiltX : MathUtils.damp(tilt.rotation.x, tiltX, 2.2, step);
    tilt.rotation.z = reducedMotion ? tiltZ : MathUtils.damp(tilt.rotation.z, tiltZ, 2.2, step);
  });

  return (
    <group ref={tiltRef} rotation={[0.32, 0, 0]}>
      <GlowingCore reducedMotion={reducedMotion} />
      <GyroRing radius={1.0} tube={0.055} axis="y" speed={0.6} baseRotation={[Math.PI / 2, 0, 0]} reducedMotion={reducedMotion} />
      <GyroRing radius={1.3} tube={0.065} axis="x" speed={-0.42} baseRotation={[0, 0, 0]} reducedMotion={reducedMotion} />
      <GyroRing radius={1.62} tube={0.075} axis="y" speed={0.28} baseRotation={[0.4, 0, Math.PI / 4]} reducedMotion={reducedMotion} />
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[NODE_ORBIT, 0.004, 8, 260]} />
        <meshBasicMaterial color="#06B6D4" transparent opacity={0.45} toneMapped={false} />
      </mesh>
      <group ref={orbitRef}>
        {nodeAngles.map((node) => (
          <CurrencyNode
            key={node.code}
            code={node.code}
            angle={node.angle}
            isActive={node.code === activeCurrency}
            reducedMotion={reducedMotion}
          />
        ))}
      </group>
    </group>
  );
}

export function VaultSculpture3D({ active, reducedMotion, activeCurrency }: VaultSculptureProps) {
  const isRunning = active && !reducedMotion;
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={isRunning ? "always" : "demand"}
      camera={{ position: [0, 0.6, 6.2], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ touchAction: "pan-y" }}
    >
      <StudioLighting />
      <ScrollRig reducedMotion={reducedMotion} yaw={0.5} pitch={0.18} lift={0.3}>
        <Halo color="#10B981" scale={4.6} opacity={0.26} position={[0, 0, -1.6]} />
        <Halo color="#06B6D4" scale={7.5} opacity={0.1} position={[0, 0.2, -2.4]} />
        <VaultRig reducedMotion={reducedMotion} activeCurrency={activeCurrency} isRunning={isRunning} />
      </ScrollRig>
    </Canvas>
  );
}
