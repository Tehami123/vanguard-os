"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import {
  ARCHITECTURE_LAYERS,
  type ArchitectureLayerSpec,
  type NavThemeMode,
} from "./types";

interface ArchitectureStackSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  activeIndex: number;
  themeMode: NavThemeMode;
  onSelectIndex: (idx: number) => void;
  onContextLost?: () => void;
  onReady?: () => void;
}

const SPINE_COORDS: readonly [number, number][] = [
  [-1.26, -0.76],
  [1.26, -0.76],
  [-1.26, 0.76],
  [1.26, 0.76],
];

const SHADOW_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SHADOW_FRAGMENT_SHADER = `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float dist = length((vUv - 0.5) * 2.0);
    float alpha = smoothstep(1.0, 0.05, dist) * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

/**
 * Soft procedural ambient-occlusion shadow disc beneath the 3D stack
 * so plates feel grounded without expensive shadow-map passes.
 */
function StudioGroundShadow({ isLight }: { isLight: boolean }) {
  const matRef = useRef<THREE.ShaderMaterial | null>(null);
  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color("#0f172a") },
      uOpacity: { value: 0.18 },
    }),
    [],
  );
  const targetColor = useMemo(
    () => new THREE.Color(isLight ? "#0f172a" : "#000000"),
    [isLight],
  );

  useFrame((_, delta) => {
    const mat = matRef.current;
    if (!mat) return;
    mat.uniforms.uColor.value.lerp(targetColor, Math.min(1, delta * 8));
    const targetOpacity = isLight ? 0.18 : 0.45;
    mat.uniforms.uOpacity.value = THREE.MathUtils.lerp(
      mat.uniforms.uOpacity.value as number,
      targetOpacity,
      Math.min(1, delta * 8),
    );
  });

  useEffect(() => {
    const mat = matRef.current;
    return () => {
      mat?.dispose();
    };
  }, []);

  return (
    <mesh position={[0, -1.95, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[5.4, 3.8]} />
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        vertexShader={SHADOW_VERTEX_SHADER}
        fragmentShader={SHADOW_FRAGMENT_SHADER}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

function LayerHardwareModules({
  id,
  accentHex,
  isActive,
  isLight,
}: {
  id: ArchitectureLayerSpec["id"];
  accentHex: string;
  isActive: boolean;
  isLight: boolean;
}) {
  const inlayDark = isLight ? "#0f172a" : "#111622";
  const inlayMuted = isLight ? "#cbd5e1" : "#1e2534";
  const metalTrim = isLight ? "#64748b" : "#475569";
  const emissiveStrength = isActive ? 0.42 : 0.06;

  switch (id) {
    case "contracts":
      return (
        <group position={[0, 0.1, 0]}>
          {/* 3-way match bars: Contract, Purchase Order, Invoice */}
          {[-0.86, 0, 0.86].map((xPos, idx) => {
            const barColor = idx === 0 ? "#d97706" : "#10b981";
            return (
              <group key={xPos} position={[xPos, 0, 0]}>
                <RoundedBox args={[0.64, 0.045, 1.24]} radius={0.015} smoothness={2}>
                  <meshStandardMaterial
                    color={isActive ? inlayDark : inlayMuted}
                    metalness={0.45}
                    roughness={0.35}
                  />
                </RoundedBox>
                {/* Raised status telemetry indicator strip */}
                <mesh position={[0, 0.028, 0.44]}>
                  <boxGeometry args={[0.46, 0.014, 0.1]} />
                  <meshStandardMaterial
                    color={barColor}
                    emissive={barColor}
                    emissiveIntensity={emissiveStrength}
                    roughness={0.25}
                  />
                </mesh>
                {/* Micro alignment pin */}
                <mesh position={[-0.2, 0.028, -0.44]}>
                  <cylinderGeometry args={[0.028, 0.028, 0.018, 12]} />
                  <meshStandardMaterial
                    color={metalTrim}
                    metalness={0.75}
                    roughness={0.25}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
      );

    case "policy":
      return (
        <group position={[0, 0.1, 0]}>
          {/* Dual symmetric approval gate plates */}
          {[-0.64, 0.64].map((xPos) => (
            <group key={xPos} position={[xPos, 0, -0.14]}>
              <RoundedBox args={[0.96, 0.045, 0.94]} radius={0.015} smoothness={2}>
                <meshStandardMaterial
                  color={isActive ? inlayDark : inlayMuted}
                  metalness={0.48}
                  roughness={0.32}
                />
              </RoundedBox>
              <mesh position={[0, 0.028, 0]}>
                <cylinderGeometry args={[0.09, 0.09, 0.018, 20]} />
                <meshStandardMaterial
                  color={isActive ? "#38bdf8" : metalTrim}
                  emissive="#38bdf8"
                  emissiveIntensity={emissiveStrength}
                  metalness={0.6}
                  roughness={0.25}
                />
              </mesh>
            </group>
          ))}
          {/* Policy threshold slider rail */}
          <RoundedBox
            args={[2.22, 0.032, 0.22]}
            radius={0.012}
            smoothness={2}
            position={[0, 0.005, 0.56]}
          >
            <meshStandardMaterial
              color={isActive ? accentHex : metalTrim}
              emissive={accentHex}
              emissiveIntensity={isActive ? 0.36 : 0.04}
              metalness={0.4}
              roughness={0.3}
            />
          </RoundedBox>
        </group>
      );

    case "ledger":
      return (
        <group position={[0, 0.1, 0]}>
          {/* Twin Debit / Credit precision ingots */}
          <RoundedBox
            args={[1.04, 0.055, 1.28]}
            radius={0.018}
            smoothness={2}
            position={[-0.68, 0, 0]}
          >
            <meshStandardMaterial
              color={isActive ? "#0b221b" : inlayMuted}
              metalness={0.5}
              roughness={0.3}
              emissive="#10b981"
              emissiveIntensity={isActive ? 0.24 : 0.04}
            />
          </RoundedBox>
          <RoundedBox
            args={[1.04, 0.055, 1.28]}
            radius={0.018}
            smoothness={2}
            position={[0.68, 0, 0]}
          >
            <meshStandardMaterial
              color={isActive ? "#0f1e2e" : inlayMuted}
              metalness={0.5}
              roughness={0.3}
              emissive="#38bdf8"
              emissiveIntensity={isActive ? 0.24 : 0.04}
            />
          </RoundedBox>
          {/* Equilibrium fulcrum bar */}
          <RoundedBox
            args={[0.42, 0.028, 0.44]}
            radius={0.01}
            smoothness={2}
            position={[0, 0.026, 0]}
          >
            <meshStandardMaterial
              color={isActive ? "#10b981" : metalTrim}
              emissive="#10b981"
              emissiveIntensity={emissiveStrength}
              metalness={0.65}
              roughness={0.22}
            />
          </RoundedBox>
        </group>
      );

    case "audit":
      return (
        <group position={[0, 0.1, 0]}>
          {/* Sequential cryptographic hash blocks connected by bus bar */}
          <mesh position={[0, 0.005, 0]}>
            <boxGeometry args={[2.16, 0.018, 0.09]} />
            <meshStandardMaterial
              color={isActive ? accentHex : metalTrim}
              emissive={accentHex}
              emissiveIntensity={emissiveStrength}
              metalness={0.6}
              roughness={0.3}
            />
          </mesh>
          {[-0.96, -0.32, 0.32, 0.96].map((xPos) => (
            <group key={xPos} position={[xPos, 0, 0]}>
              <RoundedBox args={[0.46, 0.048, 1.12]} radius={0.015} smoothness={2}>
                <meshStandardMaterial
                  color={isActive ? "#17142b" : inlayMuted}
                  metalness={0.48}
                  roughness={0.32}
                  emissive={accentHex}
                  emissiveIntensity={isActive ? 0.22 : 0.04}
                />
              </RoundedBox>
              <mesh position={[0, 0.03, 0]}>
                <cylinderGeometry args={[0.045, 0.045, 0.016, 16]} />
                <meshStandardMaterial
                  color={isActive ? "#818cf8" : metalTrim}
                  emissive={accentHex}
                  emissiveIntensity={emissiveStrength}
                  metalness={0.7}
                  roughness={0.25}
                />
              </mesh>
            </group>
          ))}
        </group>
      );
  }
}

interface ExplodedSlabProps {
  spec: ArchitectureLayerSpec;
  index: number;
  total: number;
  activeIndex: number;
  isHovered: boolean;
  isLight: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  onSelect: (idx: number) => void;
  onHoverChange: (idx: number | null) => void;
}

function ExplodedSlab({
  spec,
  index,
  total,
  activeIndex,
  isHovered,
  isLight,
  scrollProgressRef,
  onSelect,
  onHoverChange,
}: ExplodedSlabProps) {
  const groupRef = useRef<THREE.Group | null>(null);
  const baseMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const trimMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const isActive = index === activeIndex;
  const centerOffset = (total - 1) / 2 - index;

  const targetBaseColor = useMemo(() => {
    if (isLight) {
      return new THREE.Color(
        isActive ? "#1e293b" : isHovered ? "#cbd5e1" : "#e2e8f0",
      );
    }
    return new THREE.Color(
      isActive ? "#1c222e" : isHovered ? "#171c26" : "#0e121a",
    );
  }, [isActive, isHovered, isLight]);

  const targetTrimColor = useMemo(() => {
    if (isActive) return new THREE.Color(spec.accentHex);
    return new THREE.Color(isLight ? "#94a3b8" : "#334155");
  }, [isActive, isLight, spec.accentHex]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const progress = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
    const spacing = 0.48 + progress * 0.56;
    const targetY =
      centerOffset * spacing +
      (isActive ? 0.1 : isHovered ? 0.04 : 0) +
      Math.sin(state.clock.elapsedTime * 1.1 + index * 0.85) * 0.012;
    const targetScale = isActive ? 1.055 : isHovered ? 1.015 : 0.965;

    group.position.y = THREE.MathUtils.lerp(
      group.position.y,
      targetY,
      Math.min(1, delta * 9),
    );
    const nextScale = THREE.MathUtils.lerp(
      group.scale.x,
      targetScale,
      Math.min(1, delta * 9),
    );
    group.scale.set(nextScale, 1, nextScale);

    if (baseMatRef.current) {
      baseMatRef.current.color.lerp(targetBaseColor, Math.min(1, delta * 8));
      const targetEmissive = isActive ? (isLight ? 0.08 : 0.18) : 0.01;
      baseMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        baseMatRef.current.emissiveIntensity,
        targetEmissive,
        Math.min(1, delta * 8),
      );
    }

    if (trimMatRef.current) {
      trimMatRef.current.color.lerp(targetTrimColor, Math.min(1, delta * 8));
      const trimEmissive = isActive ? 0.45 : 0.02;
      trimMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        trimMatRef.current.emissiveIntensity,
        trimEmissive,
        Math.min(1, delta * 8),
      );
    }
  });

  return (
    <group
      ref={groupRef}
      position={[0, centerOffset * 0.48, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(index);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
        onHoverChange(index);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "auto";
        onHoverChange(null);
      }}
    >
      {/* Chamfered outer precision bezel */}
      <RoundedBox
        args={[3.22, 0.08, 2.08]}
        radius={0.028}
        smoothness={3}
        position={[0, -0.025, 0]}
      >
        <meshStandardMaterial
          ref={trimMatRef}
          color={isActive ? spec.accentHex : isLight ? "#94a3b8" : "#334155"}
          emissive={spec.accentHex}
          emissiveIntensity={isActive ? 0.45 : 0.02}
          metalness={0.68}
          roughness={0.28}
        />
      </RoundedBox>

      {/* Primary ceramic / anodized metallic plate */}
      <RoundedBox
        args={[3.14, 0.12, 2.0]}
        radius={0.036}
        smoothness={4}
        position={[0, 0.02, 0]}
      >
        <meshPhysicalMaterial
          ref={baseMatRef}
          color={isLight ? (isActive ? "#1e293b" : "#e2e8f0") : isActive ? "#1c222e" : "#0e121a"}
          metalness={isLight ? 0.25 : 0.55}
          roughness={isLight ? 0.34 : 0.28}
          clearcoat={0.45}
          clearcoatRoughness={0.22}
          emissive={spec.accentHex}
          emissiveIntensity={isActive ? 0.1 : 0.01}
        />
      </RoundedBox>

      {/* Four corner alignment collar caps */}
      {SPINE_COORDS.map(([cx, cz]) => (
        <mesh key={`${cx}-${cz}`} position={[cx, 0.085, cz]}>
          <cylinderGeometry args={[0.034, 0.034, 0.024, 16]} />
          <meshStandardMaterial
            color={isActive ? spec.accentHex : isLight ? "#64748b" : "#475569"}
            metalness={0.8}
            roughness={0.22}
          />
        </mesh>
      ))}

      {/* Layer-specific machined sub-modules */}
      <LayerHardwareModules
        id={spec.id}
        accentHex={spec.accentHex}
        isActive={isActive}
        isLight={isLight}
      />
    </group>
  );
}

function ExplodedStackRig({
  scrollProgressRef,
  activeIndex,
  isLight,
  onSelectIndex,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  activeIndex: number;
  isLight: boolean;
  onSelectIndex: (idx: number) => void;
}) {
  const rigRef = useRef<THREE.Group | null>(null);
  const pulseRefs = useRef<Array<THREE.Mesh | null>>([]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  useFrame((state, delta) => {
    const progress = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);

    if (rigRef.current) {
      const targetRotY = -0.44 + progress * 0.62;
      rigRef.current.rotation.y = THREE.MathUtils.lerp(
        rigRef.current.rotation.y,
        targetRotY,
        Math.min(1, delta * 7),
      );
    }

    const t = state.clock.elapsedTime;
    SPINE_COORDS.forEach((_, idx) => {
      const mesh = pulseRefs.current[idx];
      if (!mesh) return;
      const p = (t * 0.38 + idx * 0.25) % 1;
      mesh.position.y = 1.68 - p * 3.36;
    });
  });

  const activeAccent =
    ARCHITECTURE_LAYERS[activeIndex]?.accentHex ?? "#10b981";

  return (
    <>
      {/* Balanced 3-Point Studio Lighting Rig */}
      <ambientLight intensity={isLight ? 0.9 : 0.55} />
      <directionalLight
        position={[5.5, 8.5, 5]}
        intensity={isLight ? 1.85 : 1.55}
        color="#ffffff"
      />
      <directionalLight
        position={[-6, 3, -4]}
        intensity={isLight ? 0.9 : 1.05}
        color={isLight ? "#cbd5e1" : "#38bdf8"}
      />
      <pointLight
        position={[0, -3.5, 2.4]}
        intensity={isLight ? 0.65 : 1.1}
        color={activeAccent}
      />

      <group ref={rigRef} rotation={[0.14, -0.44, 0]}>
        {ARCHITECTURE_LAYERS.map((spec, idx) => (
          <ExplodedSlab
            key={spec.id}
            spec={spec}
            index={idx}
            total={ARCHITECTURE_LAYERS.length}
            activeIndex={activeIndex}
            isHovered={hoveredIndex === idx}
            isLight={isLight}
            scrollProgressRef={scrollProgressRef}
            onSelect={onSelectIndex}
            onHoverChange={setHoveredIndex}
          />
        ))}

        {/* Restrained brushed-steel corner alignment guide rods + signal beads */}
        {SPINE_COORDS.map(([x, z], idx) => (
          <group key={`${x}-${z}`}>
            <mesh position={[x, 0, z]}>
              <cylinderGeometry args={[0.007, 0.007, 3.5, 10]} />
              <meshStandardMaterial
                color={isLight ? "#94a3b8" : "#334155"}
                metalness={0.7}
                roughness={0.3}
                transparent
                opacity={isLight ? 0.55 : 0.6}
              />
            </mesh>
            <mesh
              ref={(el) => {
                pulseRefs.current[idx] = el;
              }}
              position={[x, 0, z]}
            >
              <sphereGeometry args={[0.028, 12, 12]} />
              <meshBasicMaterial color={activeAccent} />
            </mesh>
          </group>
        ))}

        <StudioGroundShadow isLight={isLight} />
      </group>
    </>
  );
}

export function ArchitectureStackScene({
  scrollProgressRef,
  activeIndex,
  themeMode,
  onSelectIndex,
  onContextLost,
  onReady,
}: ArchitectureStackSceneProps) {
  useEffect(() => {
    return () => {
      document.body.style.cursor = "auto";
    };
  }, []);

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [4.35, 2.25, 4.75], fov: 36 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (event) => {
          event.preventDefault();
          onContextLost?.();
        });
        onReady?.();
      }}
      className="h-full w-full"
    >
      <ExplodedStackRig
        scrollProgressRef={scrollProgressRef}
        activeIndex={activeIndex}
        isLight={themeMode === "light"}
        onSelectIndex={onSelectIndex}
      />
    </Canvas>
  );
}
