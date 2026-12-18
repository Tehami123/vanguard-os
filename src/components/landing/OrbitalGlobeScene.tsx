"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import {
  MathUtils,
  QuadraticBezierCurve3,
  Quaternion,
  Vector3,
  type Group,
  type Mesh,
  type MeshBasicMaterial,
} from "three";
import { HUB_ROUTES, TREASURY_HUBS, type HubId } from "./data";
import { FresnelShell, Halo, ScrollRig, StudioLighting, wrapToNearest } from "./scenePrimitives";

const GLOBE_RADIUS = 1.55;
const DOT_COUNT = 2200;
const AXIS_TILT = 0.38;

export interface GlobeInteraction {
  dragVelocity: number;
  lastInteraction: number;
}

interface OrbitalGlobeSceneProps {
  active: boolean;
  reducedMotion: boolean;
  activeHub: HubId;
  focusToken: number;
  interactionRef: MutableRefObject<GlobeInteraction>;
  onHubHover: (id: HubId) => void;
}

function latLonToVector(lat: number, lon: number, radius: number): Vector3 {
  const phi = MathUtils.degToRad(90 - lat);
  const theta = MathUtils.degToRad(lon + 180);
  return new Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

function facingRotationForLon(lon: number): number {
  return -MathUtils.degToRad(lon) - Math.PI / 2;
}

const INITIAL_ROTATION = facingRotationForLon(40);

function buildFibonacciSphere(count: number, radius: number): Float32Array {
  const positions = new Float32Array(count * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2;
    const ring = Math.sqrt(1 - y * y);
    const theta = golden * i;
    positions[i * 3] = Math.cos(theta) * ring * radius;
    positions[i * 3 + 1] = y * radius;
    positions[i * 3 + 2] = Math.sin(theta) * ring * radius;
  }
  return positions;
}

function DottedSurface() {
  const positions = useMemo(() => buildFibonacciSphere(DOT_COUNT, GLOBE_RADIUS * 1.006), []);
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.016} sizeAttenuation color="#A5B4C8" transparent opacity={0.6} depthWrite={false} />
    </points>
  );
}

interface HubMarkerProps {
  id: HubId;
  position: Vector3;
  isActive: boolean;
  reducedMotion: boolean;
  onHover: (id: HubId) => void;
}

const FORWARD = new Vector3(0, 0, 1);

function HubMarker({ id, position, isActive, reducedMotion, onHover }: HubMarkerProps) {
  const haloRef = useRef<Mesh | null>(null);
  const haloMaterialRef = useRef<MeshBasicMaterial | null>(null);
  const orientation = useMemo(
    () => new Quaternion().setFromUnitVectors(FORWARD, position.clone().normalize()),
    [position],
  );

  useFrame(({ clock }) => {
    const halo = haloRef.current;
    const material = haloMaterialRef.current;
    if (!halo || !material) return;
    const pulse = reducedMotion ? 0.5 : (Math.sin(clock.elapsedTime * 2.4 + position.x * 3) + 1) / 2;
    const base = isActive ? 1.6 : 1;
    halo.scale.setScalar(base + pulse * (isActive ? 0.9 : 0.4));
    material.opacity = (isActive ? 0.7 : 0.35) * (1 - pulse * 0.6);
  });

  const handleOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    onHover(id);
    document.body.style.cursor = "pointer";
  };

  const handleOut = () => {
    document.body.style.cursor = "";
  };

  return (
    <group position={position} quaternion={orientation}>
      <mesh onPointerOver={handleOver} onPointerOut={handleOut} onPointerDown={handleOver}>
        <sphereGeometry args={[0.11, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[isActive ? 0.042 : 0.03, 20, 20]} />
        <meshBasicMaterial color={isActive ? "#10B981" : "#E2E8F0"} toneMapped={false} />
      </mesh>
      <mesh ref={haloRef}>
        <ringGeometry args={[0.05, 0.062, 40]} />
        <meshBasicMaterial
          ref={haloMaterialRef}
          color={isActive ? "#10B981" : "#06B6D4"}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

interface RouteArcProps {
  from: Vector3;
  to: Vector3;
  highlighted: boolean;
  offset: number;
  reducedMotion: boolean;
}

function RouteArc({ from, to, highlighted, offset, reducedMotion }: RouteArcProps) {
  const beadRef = useRef<Mesh | null>(null);
  const scratch = useMemo(() => new Vector3(), []);

  const { curve, points } = useMemo(() => {
    const distance = from.distanceTo(to);
    const mid = from.clone().add(to).normalize().multiplyScalar(GLOBE_RADIUS + distance * 0.42);
    const bezier = new QuadraticBezierCurve3(from, mid, to);
    return { curve: bezier, points: bezier.getPoints(64) };
  }, [from, to]);

  useFrame(({ clock }) => {
    const bead = beadRef.current;
    if (!bead) return;
    const t = reducedMotion ? 0.5 : (clock.elapsedTime * 0.22 + offset) % 1;
    curve.getPoint(t, scratch);
    bead.position.copy(scratch);
    bead.scale.setScalar(0.4 + Math.sin(t * Math.PI) * 0.8);
  });

  return (
    <group>
      <Line
        points={points}
        color={highlighted ? "#06B6D4" : "#64748B"}
        lineWidth={highlighted ? 1.6 : 0.9}
        transparent
        opacity={highlighted ? 0.95 : 0.32}
        depthWrite={false}
      />
      <mesh ref={beadRef}>
        <sphereGeometry args={[0.022, 12, 12]} />
        <meshBasicMaterial color={highlighted ? "#A5F3FC" : "#CBD5E1"} toneMapped={false} />
      </mesh>
    </group>
  );
}

interface OrbitalRingProps {
  radius: number;
  tilt: [number, number, number];
  speed: number;
  color: string;
  reducedMotion: boolean;
}

function OrbitalRing({ radius, tilt, speed, color, reducedMotion }: OrbitalRingProps) {
  const spinRef = useRef<Group | null>(null);
  useFrame((_, delta) => {
    if (!spinRef.current || reducedMotion) return;
    spinRef.current.rotation.z += delta * speed;
  });
  return (
    <group rotation={tilt}>
      <group ref={spinRef}>
        <mesh>
          <torusGeometry args={[radius, 0.0065, 12, 220]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.9} metalness={0.6} roughness={0.25} toneMapped={false} />
        </mesh>
        <mesh position={[radius, 0, 0]}>
          <sphereGeometry args={[0.035, 16, 16]} />
          <meshBasicMaterial color="#F8FAFC" toneMapped={false} />
        </mesh>
        <mesh position={[-radius * 0.7, radius * 0.714, 0]}>
          <sphereGeometry args={[0.02, 12, 12]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

interface GlobeRigProps extends Omit<OrbitalGlobeSceneProps, "active"> {
  isRunning: boolean;
}

function GlobeRig({ reducedMotion, activeHub, focusToken, interactionRef, onHubHover, isRunning }: GlobeRigProps) {
  const tiltRef = useRef<Group | null>(null);
  const spinRef = useRef<Group | null>(null);
  const rotation = useRef(INITIAL_ROTATION);
  const focusTarget = useRef<number | null>(null);
  const invalidate = useThree((state) => state.invalidate);

  const hubPositions = useMemo(() => {
    const map = new Map<HubId, Vector3>();
    for (const hub of TREASURY_HUBS) map.set(hub.id, latLonToVector(hub.lat, hub.lon, GLOBE_RADIUS));
    return map;
  }, []);

  useEffect(() => {
    if (focusToken === 0) return;
    const hub = TREASURY_HUBS.find((entry) => entry.id === activeHub);
    if (!hub) return;
    focusTarget.current = wrapToNearest(rotation.current, facingRotationForLon(hub.lon));
    invalidate();
  }, [focusToken, activeHub, invalidate]);

  useEffect(() => {
    if (!isRunning) invalidate();
  }, [isRunning, activeHub, invalidate]);

  useFrame((state, delta) => {
    const spin = spinRef.current;
    const tilt = tiltRef.current;
    if (!spin || !tilt) return;
    const interaction = interactionRef.current;
    const step = Math.min(delta, 1 / 30);

    if (interaction.dragVelocity !== 0) {
      rotation.current += interaction.dragVelocity;
      interaction.dragVelocity *= 0.86;
      if (Math.abs(interaction.dragVelocity) < 0.0002) interaction.dragVelocity = 0;
      focusTarget.current = null;
    }

    if (focusTarget.current !== null) {
      rotation.current = reducedMotion
        ? focusTarget.current
        : MathUtils.damp(rotation.current, focusTarget.current, 3.2, step);
      if (Math.abs(rotation.current - focusTarget.current) < 0.002) focusTarget.current = null;
    } else if (!reducedMotion && performance.now() - interaction.lastInteraction > 3500) {
      rotation.current += step * 0.08;
    }

    spin.rotation.y = rotation.current;

    const targetTiltX = AXIS_TILT + (reducedMotion ? 0 : -state.pointer.y * 0.12);
    const targetTiltZ = reducedMotion ? 0 : state.pointer.x * 0.08;
    tilt.rotation.x = MathUtils.damp(tilt.rotation.x, targetTiltX, 2.5, step);
    tilt.rotation.z = MathUtils.damp(tilt.rotation.z, targetTiltZ, 2.5, step);
  });

  return (
    <group ref={tiltRef} rotation={[AXIS_TILT, 0, 0]}>
      <group ref={spinRef} rotation={[0, INITIAL_ROTATION, 0]}>
        <mesh>
          <sphereGeometry args={[GLOBE_RADIUS, 96, 96]} />
          <meshPhysicalMaterial color="#0B0F17" metalness={0.92} roughness={0.32} clearcoat={1} clearcoatRoughness={0.25} />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[GLOBE_RADIUS * 1.012, 4]} />
          <meshBasicMaterial color="#64748B" wireframe transparent opacity={0.07} depthWrite={false} />
        </mesh>
        <DottedSurface />
        {HUB_ROUTES.map(([fromId, toId], index) => {
          const from = hubPositions.get(fromId);
          const to = hubPositions.get(toId);
          if (!from || !to) return null;
          return (
            <RouteArc
              key={`${fromId}-${toId}`}
              from={from}
              to={to}
              offset={index * 0.17}
              highlighted={fromId === activeHub || toId === activeHub}
              reducedMotion={reducedMotion}
            />
          );
        })}
        {TREASURY_HUBS.map((hub) => {
          const position = hubPositions.get(hub.id);
          if (!position) return null;
          return (
            <HubMarker
              key={hub.id}
              id={hub.id}
              position={position}
              isActive={hub.id === activeHub}
              reducedMotion={reducedMotion}
              onHover={onHubHover}
            />
          );
        })}
      </group>
      <FresnelShell radius={GLOBE_RADIUS * 1.04} color="#06B6D4" power={3.2} intensity={0.9} />
      <FresnelShell radius={GLOBE_RADIUS * 1.18} color="#94A3B8" power={5} intensity={0.25} />
      <OrbitalRing radius={2.05} tilt={[Math.PI / 2.3, 0.2, 0]} speed={0.25} color="#94A3B8" reducedMotion={reducedMotion} />
      <OrbitalRing radius={2.32} tilt={[Math.PI / 1.7, -0.45, 0.3]} speed={-0.18} color="#06B6D4" reducedMotion={reducedMotion} />
      <OrbitalRing radius={2.6} tilt={[Math.PI / 2.05, 0.7, -0.2]} speed={0.12} color="#10B981" reducedMotion={reducedMotion} />
    </group>
  );
}

export function OrbitalGlobeScene({ active, reducedMotion, ...rest }: OrbitalGlobeSceneProps) {
  const isRunning = active && !reducedMotion;

  useEffect(() => {
    return () => {
      document.body.style.cursor = "";
    };
  }, []);

  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={isRunning ? "always" : "demand"}
      camera={{ position: [0, 0.2, 6.4], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ touchAction: "pan-y" }}
    >
      <StudioLighting />
      <ScrollRig reducedMotion={reducedMotion} yaw={0.4} pitch={0.1} lift={0.2}>
        <Halo color="#06B6D4" scale={6.2} opacity={0.22} />
        <Halo color="#10B981" scale={3.4} opacity={0.12} position={[0.9, -0.8, -1.4]} />
        <FresnelShell radius={GLOBE_RADIUS * 1.32} color="#22D3EE" power={2.4} intensity={0.55} atmosphere />
        <GlobeRig {...rest} reducedMotion={reducedMotion} isRunning={isRunning} />
      </ScrollRig>
    </Canvas>
  );
}
