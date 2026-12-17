"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { ARCHITECTURE_LAYERS, type ArchitectureLayerSpec } from "./types";

interface ArchitectureStackSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  activeIndex: number;
  onSelectIndex: (idx: number) => void;
  reducedMotion?: boolean;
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

function StudioGroundShadow() {
  const matRef = useRef<THREE.ShaderMaterial | null>(null);
  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color("#020409") },
      uOpacity: { value: 0.58 },
    }),
    [],
  );

  useEffect(() => {
    const mat = matRef.current;
    return () => {
      mat?.dispose();
    };
  }, []);

  return (
    <mesh position={[0, -1.98, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[5.6, 4.0]} />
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
}: {
  id: ArchitectureLayerSpec["id"];
  accentHex: string;
  isActive: boolean;
}) {
  const inlayActive = "#141c2b";
  const inlayIdle = "#1a2232";
  const metalTrim = "#475569";
  const emissiveStrength = isActive ? 0.58 : 0.1;

  switch (id) {
    case "contracts":
      return (
        <group position={[0, 0.1, 0]}>
          {[-0.86, 0, 0.86].map((xPos, idx) => {
            const barColor = idx === 0 ? "#f59e0b" : "#10b981";
            return (
              <group key={xPos} position={[xPos, 0, 0]}>
                <RoundedBox
                  args={[0.64, 0.045, 1.24]}
                  radius={0.015}
                  smoothness={2}
                >
                  <meshPhysicalMaterial
                    color={isActive ? inlayActive : inlayIdle}
                    metalness={0.58}
                    roughness={0.28}
                    clearcoat={0.35}
                    clearcoatRoughness={0.2}
                  />
                </RoundedBox>
                <mesh position={[0, 0.028, 0.44]}>
                  <boxGeometry args={[0.46, 0.014, 0.1]} />
                  <meshStandardMaterial
                    color={barColor}
                    emissive={barColor}
                    emissiveIntensity={emissiveStrength}
                    roughness={0.22}
                  />
                </mesh>
                <mesh position={[-0.2, 0.028, -0.44]}>
                  <cylinderGeometry args={[0.028, 0.028, 0.018, 12]} />
                  <meshStandardMaterial
                    color={metalTrim}
                    metalness={0.85}
                    roughness={0.2}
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
          {[-0.64, 0.64].map((xPos) => (
            <group key={xPos} position={[xPos, 0, -0.14]}>
              <RoundedBox
                args={[0.96, 0.045, 0.94]}
                radius={0.015}
                smoothness={2}
              >
                <meshPhysicalMaterial
                  color={isActive ? "#101e2e" : inlayIdle}
                  metalness={0.58}
                  roughness={0.28}
                  clearcoat={0.35}
                  clearcoatRoughness={0.2}
                />
              </RoundedBox>
              <mesh position={[0, 0.028, 0]}>
                <cylinderGeometry args={[0.09, 0.09, 0.018, 22]} />
                <meshStandardMaterial
                  color={isActive ? "#38bdf8" : metalTrim}
                  emissive="#38bdf8"
                  emissiveIntensity={emissiveStrength}
                  metalness={0.72}
                  roughness={0.2}
                />
              </mesh>
            </group>
          ))}
          <RoundedBox
            args={[2.22, 0.032, 0.22]}
            radius={0.012}
            smoothness={2}
            position={[0, 0.005, 0.56]}
          >
            <meshStandardMaterial
              color={isActive ? accentHex : metalTrim}
              emissive={accentHex}
              emissiveIntensity={isActive ? 0.45 : 0.06}
              metalness={0.55}
              roughness={0.25}
            />
          </RoundedBox>
        </group>
      );

    case "ledger":
      return (
        <group position={[0, 0.1, 0]}>
          <RoundedBox
            args={[1.04, 0.055, 1.28]}
            radius={0.018}
            smoothness={2}
            position={[-0.68, 0, 0]}
          >
            <meshPhysicalMaterial
              color={isActive ? "#0d251d" : inlayIdle}
              metalness={0.58}
              roughness={0.26}
              clearcoat={0.4}
              clearcoatRoughness={0.18}
              emissive="#10b981"
              emissiveIntensity={isActive ? 0.34 : 0.05}
            />
          </RoundedBox>
          <RoundedBox
            args={[1.04, 0.055, 1.28]}
            radius={0.018}
            smoothness={2}
            position={[0.68, 0, 0]}
          >
            <meshPhysicalMaterial
              color={isActive ? "#102033" : inlayIdle}
              metalness={0.58}
              roughness={0.26}
              clearcoat={0.4}
              clearcoatRoughness={0.18}
              emissive="#38bdf8"
              emissiveIntensity={isActive ? 0.34 : 0.05}
            />
          </RoundedBox>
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
              metalness={0.76}
              roughness={0.18}
            />
          </RoundedBox>
        </group>
      );

    case "audit":
      return (
        <group position={[0, 0.1, 0]}>
          <mesh position={[0, 0.005, 0]}>
            <boxGeometry args={[2.16, 0.018, 0.09]} />
            <meshStandardMaterial
              color={isActive ? accentHex : metalTrim}
              emissive={accentHex}
              emissiveIntensity={emissiveStrength}
              metalness={0.68}
              roughness={0.25}
            />
          </mesh>
          {[-0.96, -0.32, 0.32, 0.96].map((xPos) => (
            <group key={xPos} position={[xPos, 0, 0]}>
              <RoundedBox
                args={[0.46, 0.048, 1.12]}
                radius={0.015}
                smoothness={2}
              >
                <meshPhysicalMaterial
                  color={isActive ? "#18152e" : inlayIdle}
                  metalness={0.58}
                  roughness={0.28}
                  clearcoat={0.35}
                  clearcoatRoughness={0.2}
                  emissive={accentHex}
                  emissiveIntensity={isActive ? 0.32 : 0.05}
                />
              </RoundedBox>
              <mesh position={[0, 0.03, 0]}>
                <cylinderGeometry args={[0.045, 0.045, 0.016, 16]} />
                <meshStandardMaterial
                  color={isActive ? "#818cf8" : metalTrim}
                  emissive={accentHex}
                  emissiveIntensity={emissiveStrength}
                  metalness={0.78}
                  roughness={0.2}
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
  reducedMotion: boolean;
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
  reducedMotion,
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
    return new THREE.Color(
      isActive ? "#1e2738" : isHovered ? "#171e2c" : "#111621",
    );
  }, [isActive, isHovered]);

  const targetTrimColor = useMemo(() => {
    return new THREE.Color(isActive ? spec.accentHex : "#475569");
  }, [isActive, spec.accentHex]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const d = Math.min(delta, 0.05);
    const progress = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
    const spacing = 0.48 + progress * 0.56;
    const breath = reducedMotion
      ? 0
      : Math.sin(state.clock.elapsedTime * 1.15 + index * 0.85) * 0.012;
    const targetY =
      centerOffset * spacing +
      (isActive ? 0.11 : isHovered ? 0.045 : 0) +
      breath;
    const targetScale = isActive ? 1.055 : isHovered ? 1.018 : 0.965;

    group.position.y = THREE.MathUtils.damp(
      group.position.y,
      targetY,
      10,
      d,
    );
    const nextScale = THREE.MathUtils.damp(
      group.scale.x,
      targetScale,
      10,
      d,
    );
    group.scale.set(nextScale, 1, nextScale);

    if (baseMatRef.current) {
      baseMatRef.current.color.lerp(targetBaseColor, Math.min(1, d * 9));
      const targetEmissive = isActive ? 0.24 : isHovered ? 0.1 : 0.02;
      baseMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        baseMatRef.current.emissiveIntensity,
        targetEmissive,
        9,
        d,
      );
    }

    if (trimMatRef.current) {
      trimMatRef.current.color.lerp(targetTrimColor, Math.min(1, d * 9));
      const trimEmissive = isActive ? 0.56 : isHovered ? 0.18 : 0.03;
      trimMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        trimMatRef.current.emissiveIntensity,
        trimEmissive,
        9,
        d,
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
      {/* Chamfered outer precision rim bezel */}
      <RoundedBox
        args={[3.22, 0.08, 2.08]}
        radius={0.028}
        smoothness={3}
        position={[0, -0.025, 0]}
      >
        <meshStandardMaterial
          ref={trimMatRef}
          color={isActive ? spec.accentHex : "#475569"}
          emissive={spec.accentHex}
          emissiveIntensity={isActive ? 0.56 : 0.03}
          metalness={0.8}
          roughness={0.22}
        />
      </RoundedBox>

      {/* Primary brushed dark-titanium architectural plate */}
      <RoundedBox
        args={[3.14, 0.12, 2.0]}
        radius={0.036}
        smoothness={4}
        position={[0, 0.02, 0]}
      >
        <meshPhysicalMaterial
          ref={baseMatRef}
          color={isActive ? "#1e2738" : "#111621"}
          metalness={0.64}
          roughness={0.24}
          clearcoat={0.62}
          clearcoatRoughness={0.16}
          emissive={spec.accentHex}
          emissiveIntensity={isActive ? 0.24 : 0.02}
        />
      </RoundedBox>

      {/* Four corner alignment collar caps */}
      {SPINE_COORDS.map(([cx, cz]) => (
        <mesh key={`${cx}-${cz}`} position={[cx, 0.085, cz]}>
          <cylinderGeometry args={[0.034, 0.034, 0.024, 16]} />
          <meshStandardMaterial
            color={isActive ? spec.accentHex : "#64748b"}
            metalness={0.88}
            roughness={0.18}
          />
        </mesh>
      ))}

      <LayerHardwareModules
        id={spec.id}
        accentHex={spec.accentHex}
        isActive={isActive}
      />
    </group>
  );
}

function ExplodedStackRig({
  scrollProgressRef,
  activeIndex,
  reducedMotion,
  onSelectIndex,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  activeIndex: number;
  reducedMotion: boolean;
  onSelectIndex: (idx: number) => void;
}) {
  const rigRef = useRef<THREE.Group | null>(null);
  const activeLightRef = useRef<THREE.PointLight | null>(null);
  const pulseRefs = useRef<Array<THREE.Mesh | null>>([]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const activeAccent =
    ARCHITECTURE_LAYERS[activeIndex]?.accentHex ?? "#10b981";
  const targetAccentColor = useMemo(
    () => new THREE.Color(activeAccent),
    [activeAccent],
  );

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    const progress = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);

    if (rigRef.current) {
      const pointerYaw = reducedMotion ? 0 : state.pointer.x * 0.08;
      const pointerPitch = reducedMotion ? 0 : -state.pointer.y * 0.045;
      const targetRotY = -0.44 + progress * 0.62 + pointerYaw;
      const targetRotX = 0.14 + pointerPitch;

      rigRef.current.rotation.y = THREE.MathUtils.damp(
        rigRef.current.rotation.y,
        targetRotY,
        8,
        d,
      );
      rigRef.current.rotation.x = THREE.MathUtils.damp(
        rigRef.current.rotation.x,
        targetRotX,
        8,
        d,
      );
    }

    if (activeLightRef.current) {
      const centerOffset =
        (ARCHITECTURE_LAYERS.length - 1) / 2 - activeIndex;
      const spacing = 0.48 + progress * 0.56;
      const targetLightY = centerOffset * spacing + 0.35;
      activeLightRef.current.position.y = THREE.MathUtils.damp(
        activeLightRef.current.position.y,
        targetLightY,
        8,
        d,
      );
      activeLightRef.current.color.lerp(targetAccentColor, Math.min(1, d * 8));
    }

    const t = state.clock.elapsedTime;
    SPINE_COORDS.forEach((_, idx) => {
      const mesh = pulseRefs.current[idx];
      if (!mesh) return;
      const p = reducedMotion ? (0.2 + idx * 0.25) % 1 : (t * 0.38 + idx * 0.25) % 1;
      mesh.position.y = 1.68 - p * 3.36;
    });
  });

  return (
    <>
      {/* Balanced 5-source studio hardware lighting rig */}
      <ambientLight intensity={0.34} />
      <hemisphereLight args={["#cbd5e1", "#04070c", 0.55]} />
      <directionalLight
        position={[5.5, 9, 5]}
        intensity={2.1}
        color="#f8fafc"
      />
      <directionalLight
        position={[-6, 3.5, -4.5]}
        intensity={1.55}
        color="#38bdf8"
      />
      <directionalLight
        position={[1, 4, -6.5]}
        intensity={1.0}
        color="#e2e8f0"
      />
      {/* Dynamic active-layer illumination */}
      <pointLight
        ref={activeLightRef}
        position={[0.6, 0.5, 2.4]}
        intensity={1.6}
        distance={6.5}
        color={activeAccent}
      />
      <pointLight position={[0, -3.4, 2.2]} intensity={0.95} color={activeAccent} />

      <group ref={rigRef} rotation={[0.14, -0.44, 0]}>
        {ARCHITECTURE_LAYERS.map((spec, idx) => (
          <ExplodedSlab
            key={spec.id}
            spec={spec}
            index={idx}
            total={ARCHITECTURE_LAYERS.length}
            activeIndex={activeIndex}
            isHovered={hoveredIndex === idx}
            reducedMotion={reducedMotion}
            scrollProgressRef={scrollProgressRef}
            onSelect={onSelectIndex}
            onHoverChange={setHoveredIndex}
          />
        ))}

        {/* Brushed-steel corner alignment guide rods + signal beads */}
        {SPINE_COORDS.map(([x, z], idx) => (
          <group key={`${x}-${z}`}>
            <mesh position={[x, 0, z]}>
              <cylinderGeometry args={[0.007, 0.007, 3.5, 10]} />
              <meshStandardMaterial
                color="#475569"
                metalness={0.78}
                roughness={0.22}
                transparent
                opacity={0.68}
              />
            </mesh>
            <mesh
              ref={(el) => {
                pulseRefs.current[idx] = el;
              }}
              position={[x, 0, z]}
            >
              <sphereGeometry args={[0.03, 12, 12]} />
              <meshBasicMaterial color={activeAccent} />
            </mesh>
          </group>
        ))}

        <StudioGroundShadow />
      </group>
    </>
  );
}

export function ArchitectureStackScene({
  scrollProgressRef,
  activeIndex,
  onSelectIndex,
  reducedMotion = false,
  onContextLost,
  onReady,
}: ArchitectureStackSceneProps) {
  const [canvasEl, setCanvasEl] = useState<HTMLCanvasElement | null>(null);
  const onContextLostRef = useRef(onContextLost);

  useEffect(() => {
    onContextLostRef.current = onContextLost;
  }, [onContextLost]);

  useEffect(() => {
    if (!canvasEl) return;
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      onContextLostRef.current?.();
    };
    canvasEl.addEventListener("webglcontextlost", handleContextLost);
    return () => {
      canvasEl.removeEventListener("webglcontextlost", handleContextLost);
    };
  }, [canvasEl]);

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
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      onCreated={({ gl }) => {
        setCanvasEl(gl.domElement);
        onReady?.();
      }}
      className="h-full w-full"
    >
      <ExplodedStackRig
        scrollProgressRef={scrollProgressRef}
        activeIndex={activeIndex}
        reducedMotion={reducedMotion}
        onSelectIndex={onSelectIndex}
      />
    </Canvas>
  );
}
