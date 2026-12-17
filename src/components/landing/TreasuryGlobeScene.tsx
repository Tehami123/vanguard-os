"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { Line, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { GLOBE_CITIES, type GlobeCityNode } from "./types";

export interface TreasuryGlobeSceneProps {
  selectedCityId: string;
  onSelectCity: (cityId: string) => void;
  onHoverCity: (cityId: string | null) => void;
  calloutRef: React.RefObject<HTMLDivElement | null>;
  onContextLost?: () => void;
  onReady?: () => void;
}

const GLOBE_RADIUS = 1.66;

function latLonToVector3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

interface CorridorArc {
  id: string;
  fromId: string;
  toId: string;
  points: [number, number, number][];
  curve: THREE.QuadraticBezierCurve3;
  speed: number;
  phase: number;
  color: string;
}

const CORRIDOR_PAIRS: readonly {
  from: string;
  to: string;
  speed: number;
  phase: number;
  color: string;
}[] = [
  { from: "nyc", to: "lon", speed: 0.34, phase: 0.0, color: "#10b981" },
  { from: "lon", to: "fra", speed: 0.42, phase: 0.25, color: "#38bdf8" },
  { from: "fra", to: "dxb", speed: 0.32, phase: 0.5, color: "#10b981" },
  { from: "dxb", to: "khi", speed: 0.4, phase: 0.15, color: "#34d399" },
  { from: "khi", to: "sin", speed: 0.3, phase: 0.72, color: "#38bdf8" },
  { from: "nyc", to: "sin", speed: 0.24, phase: 0.42, color: "#10b981" },
  { from: "lon", to: "khi", speed: 0.26, phase: 0.85, color: "#f59e0b" },
];

/**
 * Procedural Fresnel atmospheric rim glow using a lightweight GLSL ShaderMaterial.
 */
function AtmosphereRim() {
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColorInner: { value: new THREE.Color("#10b981") },
        uColorOuter: { value: new THREE.Color("#38bdf8") },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPosition.xyz);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColorInner;
        uniform vec3 uColorOuter;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float fresnel = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewDir)), 0.0), 3.4);
          vec3 glowColor = mix(uColorInner, uColorOuter, fresnel * 0.6);
          gl_FragColor = vec4(glowColor, fresnel * 0.42);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.FrontSide,
    });
  }, []);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  return (
    <mesh material={material}>
      <sphereGeometry args={[GLOBE_RADIUS + 0.035, 48, 48]} />
    </mesh>
  );
}

/**
 * Procedural Fibonacci geodesic dot matrix with deterministic luminance variation.
 */
function FibonacciPointCloud() {
  const { geometry, material } = useMemo(() => {
    const count = 2200;
    const positions = new Float32Array(count * 3);
    const alphas = new Float32Array(count);
    const sizes = new Float32Array(count);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < count; i += 1) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;

      positions[i * 3] = x * (GLOBE_RADIUS + 0.01);
      positions[i * 3 + 1] = y * (GLOBE_RADIUS + 0.01);
      positions[i * 3 + 2] = z * (GLOBE_RADIUS + 0.01);

      // Deterministic pseudo-continental density modulation
      const wave =
        Math.sin(x * 3.1 + z * 2.4) * Math.cos(y * 2.8 - x * 1.7) +
        0.4 * Math.sin(z * 5.2 + y * 3.5);
      const isCluster = wave > 0.05;
      alphas[i] = isCluster ? 0.85 : 0.24;
      sizes[i] = isCluster ? 3.2 : 1.9;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geom.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));
    geom.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uColorBase: { value: new THREE.Color("#64748b") },
        uColorHighlight: { value: new THREE.Color("#34d399") },
      },
      vertexShader: `
        attribute float aAlpha;
        attribute float aSize;
        varying float vAlpha;
        void main() {
          vAlpha = aAlpha;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * (7.5 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColorBase;
        uniform vec3 uColorHighlight;
        varying float vAlpha;
        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          float soft = smoothstep(0.5, 0.15, dist);
          vec3 col = mix(uColorBase, uColorHighlight, smoothstep(0.35, 0.85, vAlpha) * 0.45);
          gl_FragColor = vec4(col, vAlpha * soft);
        }
      `,
      transparent: true,
      depthWrite: false,
    });

    return { geometry: geom, material: mat };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  return <points geometry={geometry} material={material} />;
}

/**
 * Crisp procedural latitude / longitude hairline grid lines.
 */
function GraticuleLines() {
  const geometry = useMemo(() => {
    const verts: number[] = [];
    const radius = GLOBE_RADIUS + 0.004;
    const segments = 64;

    // Parallels every 30 degrees
    for (let lat = -60; lat <= 60; lat += 30) {
      for (let i = 0; i < segments; i += 1) {
        const lonA = (i / segments) * 360 - 180;
        const lonB = ((i + 1) / segments) * 360 - 180;
        const a = latLonToVector3(lat, lonA, radius);
        const b = latLonToVector3(lat, lonB, radius);
        verts.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    }

    // Meridians every 30 degrees
    for (let lon = -180; lon < 180; lon += 30) {
      for (let i = 0; i < segments; i += 1) {
        const latA = (i / segments) * 180 - 90;
        const latB = ((i + 1) / segments) * 180 - 90;
        const a = latLonToVector3(latA, lon, radius);
        const b = latLonToVector3(latB, lon, radius);
        verts.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    return geom;
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial color="#1e293b" transparent opacity={0.34} />
    </lineSegments>
  );
}

interface CityMarkerProps {
  city: GlobeCityNode;
  position: THREE.Vector3;
  isSelected: boolean;
  isHovered: boolean;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}

function CityMarker({
  city,
  position,
  isSelected,
  isHovered,
  onSelect,
  onHover,
}: CityMarkerProps) {
  const haloRef = useRef<THREE.Mesh | null>(null);
  const surfaceRingRef = useRef<THREE.Mesh | null>(null);
  const active = isSelected || isHovered;

  const orientationQuat = useMemo(() => {
    const up = new THREE.Vector3(0, 1, 0);
    const normal = position.clone().normalize();
    return new THREE.Quaternion().setFromUnitVectors(up, normal);
  }, [position]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (haloRef.current) {
      const pulse = 1 + Math.sin(t * 3.4) * 0.24;
      const scale = active ? pulse * 1.45 : 0.92;
      haloRef.current.scale.set(scale, scale, scale);
    }
    if (surfaceRingRef.current) {
      const ringPulse = 1 + Math.sin(t * 2.6 + 1.0) * 0.16;
      const ringScale = active ? ringPulse * 1.3 : 0.85;
      surfaceRingRef.current.scale.set(ringScale, ringScale, ringScale);
    }
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = "pointer";
    onHover(city.id);
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = "auto";
    onHover(null);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(city.id);
  };

  return (
    <group position={position} quaternion={orientationQuat}>
      {/* Vertical beacon stem */}
      <mesh position={[0, active ? 0.055 : 0.025, 0]}>
        <cylinderGeometry
          args={[0.008, 0.012, active ? 0.11 : 0.05, 8]}
        />
        <meshBasicMaterial
          color={active ? "#34d399" : "#94a3b8"}
          transparent
          opacity={active ? 0.9 : 0.55}
        />
      </mesh>

      {/* Surface anchor ring */}
      <mesh
        ref={surfaceRingRef}
        position={[0, 0.005, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.048, 0.068, 24]} />
        <meshBasicMaterial
          color={active ? "#10b981" : "#38bdf8"}
          side={THREE.DoubleSide}
          transparent
          opacity={active ? 0.72 : 0.28}
        />
      </mesh>

      {/* Elevated interactive beacon core */}
      <mesh
        position={[0, active ? 0.11 : 0.05, 0]}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <sphereGeometry args={[active ? 0.058 : 0.04, 16, 16]} />
        <meshBasicMaterial color={active ? "#34d399" : "#e2e8f0"} />
      </mesh>

      {/* Pulsing aura around beacon */}
      <mesh ref={haloRef} position={[0, active ? 0.11 : 0.05, 0]}>
        <sphereGeometry args={[0.072, 14, 14]} />
        <meshBasicMaterial
          color={active ? "#10b981" : "#38bdf8"}
          transparent
          opacity={active ? 0.34 : 0.14}
        />
      </mesh>
    </group>
  );
}

function GlobeRig({
  selectedCityId,
  onSelectCity,
  onHoverCity,
  calloutRef,
}: {
  selectedCityId: string;
  onSelectCity: (id: string) => void;
  onHoverCity: (id: string | null) => void;
  calloutRef: React.RefObject<HTMLDivElement | null>;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const globeGroupRef = useRef<THREE.Group | null>(null);
  const pulseMeshRefs = useRef<Array<THREE.Mesh | null>>([]);
  const projVec = useMemo(() => new THREE.Vector3(), []);
  const worldNormalVec = useMemo(() => new THREE.Vector3(), []);
  const toCamVec = useMemo(() => new THREE.Vector3(), []);
  const worldCenterVec = useMemo(() => new THREE.Vector3(), []);

  const cityPositions = useMemo(() => {
    const map = new Map<string, THREE.Vector3>();
    GLOBE_CITIES.forEach((city) => {
      map.set(
        city.id,
        latLonToVector3(city.lat, city.lon, GLOBE_RADIUS + 0.015),
      );
    });
    return map;
  }, []);

  const arcs = useMemo<CorridorArc[]>(() => {
    return CORRIDOR_PAIRS.flatMap((pair) => {
      const start = cityPositions.get(pair.from);
      const end = cityPositions.get(pair.to);
      if (!start || !end) return [];

      const mid = start.clone().add(end).multiplyScalar(0.5);
      const distance = start.distanceTo(end);
      mid.normalize().multiplyScalar(GLOBE_RADIUS + 0.24 + distance * 0.24);

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const sampled = curve
        .getPoints(40)
        .map((p): [number, number, number] => [p.x, p.y, p.z]);

      return [
        {
          id: `${pair.from}-${pair.to}`,
          fromId: pair.from,
          toId: pair.to,
          points: sampled,
          curve,
          speed: pair.speed,
          phase: pair.phase,
          color: pair.color,
        },
      ];
    });
  }, [cityPositions]);

  const activeFocusId = hoveredId ?? selectedCityId;

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    arcs.forEach((arc, index) => {
      const mesh = pulseMeshRefs.current[index];
      if (!mesh) return;
      const progress = (t * arc.speed + arc.phase) % 1;
      const pt = arc.curve.getPointAt(progress);
      mesh.position.copy(pt);
    });

    // Update pure DOM floating callout without nested React roots
    const calloutEl = calloutRef.current;
    const globeGroup = globeGroupRef.current;
    const activeLocalPos = cityPositions.get(activeFocusId);

    if (calloutEl && globeGroup && activeLocalPos) {
      globeGroup.updateMatrixWorld();
      projVec.copy(activeLocalPos).multiplyScalar(1.07);
      projVec.applyMatrix4(globeGroup.matrixWorld);

      worldCenterVec.set(0, 0, 0).applyMatrix4(globeGroup.matrixWorld);
      worldNormalVec.copy(projVec).sub(worldCenterVec).normalize();
      toCamVec.copy(state.camera.position).sub(projVec).normalize();

      const facing = worldNormalVec.dot(toCamVec);
      projVec.project(state.camera);

      const x = (projVec.x * 0.5 + 0.5) * state.size.width;
      const y = (-projVec.y * 0.5 + 0.5) * state.size.height;

      const isVisible =
        facing > 0.08 &&
        x > 32 &&
        x < state.size.width - 32 &&
        y > 28 &&
        y < state.size.height - 28;

      calloutEl.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(
        1,
      )}px, 0) translate(-50%, -135%)`;
      calloutEl.style.opacity = isVisible ? "1" : "0";
    }
  });

  const handleHover = (cityId: string | null) => {
    setHoveredId(cityId);
    onHoverCity(cityId);
  };

  return (
    <>
      <ambientLight intensity={0.65} />
      <directionalLight position={[5, 4, 5]} intensity={1.35} color="#f8fafc" />
      <directionalLight position={[-5, -2, -4]} intensity={0.95} color="#38bdf8" />
      <pointLight position={[0, 3.2, 2]} intensity={1.15} color="#10b981" />

      <group ref={globeGroupRef} rotation={[0.18, -0.85, 0]}>
        {/* Dark obsidian inner globe */}
        <mesh>
          <sphereGeometry args={[GLOBE_RADIUS, 48, 48]} />
          <meshStandardMaterial
            color="#06090f"
            roughness={0.82}
            metalness={0.28}
          />
        </mesh>

        {/* Custom GLSL Fresnel rim glow */}
        <AtmosphereRim />

        {/* Crisp procedural lat/lon graticule */}
        <GraticuleLines />

        {/* Procedural Fibonacci geodesic dot matrix */}
        <FibonacciPointCloud />

        {/* Subtle equatorial & inclined orbital telemetry rings */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[GLOBE_RADIUS + 0.24, GLOBE_RADIUS + 0.25, 72]} />
          <meshBasicMaterial
            color="#10b981"
            side={THREE.DoubleSide}
            transparent
            opacity={0.18}
          />
        </mesh>
        <mesh rotation={[0.35, 0.4, 0]}>
          <ringGeometry args={[GLOBE_RADIUS + 0.32, GLOBE_RADIUS + 0.328, 72]} />
          <meshBasicMaterial
            color="#38bdf8"
            side={THREE.DoubleSide}
            transparent
            opacity={0.12}
          />
        </mesh>

        {/* Animated Quadratic Bezier settlement arcs & pulse particles */}
        {arcs.map((arc, idx) => {
          const isHighlighted =
            arc.fromId === activeFocusId || arc.toId === activeFocusId;
          return (
            <group key={arc.id}>
              <Line
                points={arc.points}
                color={isHighlighted ? arc.color : "#334155"}
                lineWidth={isHighlighted ? 2.0 : 0.85}
                transparent
                opacity={isHighlighted ? 0.92 : 0.36}
              />
              <mesh
                ref={(el) => {
                  pulseMeshRefs.current[idx] = el;
                }}
              >
                <sphereGeometry
                  args={[isHighlighted ? 0.038 : 0.022, 10, 10]}
                />
                <meshBasicMaterial
                  color={arc.color}
                  transparent
                  opacity={isHighlighted ? 1 : 0.5}
                />
              </mesh>
            </group>
          );
        })}

        {/* Elevated city corridor nodes */}
        {GLOBE_CITIES.map((city) => {
          const pos = cityPositions.get(city.id);
          if (!pos) return null;
          return (
            <CityMarker
              key={city.id}
              city={city}
              position={pos}
              isSelected={selectedCityId === city.id}
              isHovered={hoveredId === city.id}
              onSelect={onSelectCity}
              onHover={handleHover}
            />
          );
        })}
      </group>

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.055}
        rotateSpeed={0.65}
        autoRotate={hoveredId === null && !isDragging}
        autoRotateSpeed={0.5}
        onStart={() => setIsDragging(true)}
        onEnd={() => setIsDragging(false)}
      />
    </>
  );
}

export function TreasuryGlobeScene({
  selectedCityId,
  onSelectCity,
  onHoverCity,
  calloutRef,
  onContextLost,
  onReady,
}: TreasuryGlobeSceneProps) {
  useEffect(() => {
    return () => {
      document.body.style.cursor = "auto";
    };
  }, []);

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.35, 4.75], fov: 37 }}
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
      <GlobeRig
        selectedCityId={selectedCityId}
        onSelectCity={onSelectCity}
        onHoverCity={onHoverCity}
        calloutRef={calloutRef}
      />
    </Canvas>
  );
}
