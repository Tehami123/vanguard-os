"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { Line, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { GLOBE_CITIES, type GlobeCityNode, type NavThemeMode } from "./types";

export interface TreasuryGlobeSceneProps {
  selectedCityId: string;
  onSelectCity: (cityId: string) => void;
  onHoverCity: (cityId: string | null) => void;
  calloutRef: React.RefObject<HTMLDivElement | null>;
  themeMode?: NavThemeMode;
  reducedMotion?: boolean;
  onContextLost?: () => void;
  onReady?: () => void;
}

const GLOBE_RADIUS = 1.66;

function latLonToVector3(
  lat: number,
  lon: number,
  radius: number,
): THREE.Vector3 {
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
 * Procedural Fresnel atmospheric rim glow with clean resource disposal.
 */
function AtmosphereRim({ isLight }: { isLight: boolean }) {
  const { geometry, material } = useMemo(() => {
    const geom = new THREE.SphereGeometry(GLOBE_RADIUS + 0.042, 48, 48);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uColorInner: { value: new THREE.Color("#10b981") },
        uColorOuter: { value: new THREE.Color("#38bdf8") },
        uStrength: { value: isLight ? 0.48 : 0.42 },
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
        uniform float uStrength;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float fresnel = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewDir)), 0.0), 3.3);
          vec3 glowColor = mix(uColorInner, uColorOuter, fresnel * 0.62);
          gl_FragColor = vec4(glowColor, fresnel * uStrength);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.FrontSide,
    });
    return { geometry: geom, material: mat };
  }, [isLight]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  return <mesh geometry={geometry} material={material} />;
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

      const wave =
        Math.sin(x * 3.1 + z * 2.4) * Math.cos(y * 2.8 - x * 1.7) +
        0.4 * Math.sin(z * 5.2 + y * 3.5);
      const isCluster = wave > 0.05;
      alphas[i] = isCluster ? 0.88 : 0.24;
      sizes[i] = isCluster ? 3.25 : 1.9;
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
          vec3 col = mix(uColorBase, uColorHighlight, smoothstep(0.35, 0.85, vAlpha) * 0.48);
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
  const { geometry, material } = useMemo(() => {
    const verts: number[] = [];
    const radius = GLOBE_RADIUS + 0.004;
    const segments = 64;

    for (let lat = -60; lat <= 60; lat += 30) {
      for (let i = 0; i < segments; i += 1) {
        const lonA = (i / segments) * 360 - 180;
        const lonB = ((i + 1) / segments) * 360 - 180;
        const a = latLonToVector3(lat, lonA, radius);
        const b = latLonToVector3(lat, lonB, radius);
        verts.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    }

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
    const mat = new THREE.LineBasicMaterial({
      color: "#1e293b",
      transparent: true,
      opacity: 0.38,
    });
    return { geometry: geom, material: mat };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  return <lineSegments geometry={geometry} material={material} />;
}

interface CityMarkerProps {
  city: GlobeCityNode;
  position: THREE.Vector3;
  isSelected: boolean;
  isHovered: boolean;
  reducedMotion: boolean;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}

function CityMarker({
  city,
  position,
  isSelected,
  isHovered,
  reducedMotion,
  onSelect,
  onHover,
}: CityMarkerProps) {
  const stemRef = useRef<THREE.Mesh | null>(null);
  const coreRef = useRef<THREE.Mesh | null>(null);
  const coreMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const haloRef = useRef<THREE.Mesh | null>(null);
  const haloMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const surfaceRingRef = useRef<THREE.Mesh | null>(null);
  const reticleRef = useRef<THREE.Mesh | null>(null);

  const active = isSelected || isHovered;
  const targetColor = useMemo(
    () => new THREE.Color(active ? "#34d399" : "#cbd5e1"),
    [active],
  );
  const targetEmissive = useMemo(
    () => new THREE.Color(active ? "#10b981" : "#38bdf8"),
    [active],
  );

  const orientationQuat = useMemo(() => {
    const up = new THREE.Vector3(0, 1, 0);
    const normal = position.clone().normalize();
    return new THREE.Quaternion().setFromUnitVectors(up, normal);
  }, [position]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const d = Math.min(delta, 0.05);

    const targetStemScale = active ? 2.1 : 1.0;
    if (stemRef.current) {
      stemRef.current.scale.y = THREE.MathUtils.damp(
        stemRef.current.scale.y,
        targetStemScale,
        10,
        d,
      );
      stemRef.current.position.y = stemRef.current.scale.y * 0.026;
    }

    const targetCoreY = active ? 0.11 : 0.052;
    const targetCoreScale = active ? 1.38 : 1.0;
    if (coreRef.current) {
      coreRef.current.position.y = THREE.MathUtils.damp(
        coreRef.current.position.y,
        targetCoreY,
        10,
        d,
      );
      const nextScale = THREE.MathUtils.damp(
        coreRef.current.scale.x,
        targetCoreScale,
        10,
        d,
      );
      coreRef.current.scale.setScalar(nextScale);
    }

    if (coreMatRef.current) {
      coreMatRef.current.color.lerp(targetColor, Math.min(1, d * 9));
      coreMatRef.current.emissive.lerp(targetEmissive, Math.min(1, d * 9));
      coreMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        coreMatRef.current.emissiveIntensity,
        active ? 0.95 : 0.22,
        10,
        d,
      );
    }

    if (haloRef.current && haloMatRef.current) {
      const pulse = reducedMotion ? 1.0 : 1 + Math.sin(t * 3.4) * 0.2;
      const targetHalo = active ? pulse * 1.48 : 0.92;
      const nextHalo = THREE.MathUtils.damp(
        haloRef.current.scale.x,
        targetHalo,
        9,
        d,
      );
      haloRef.current.scale.setScalar(nextHalo);
      haloRef.current.position.y = coreRef.current
        ? coreRef.current.position.y
        : targetCoreY;
      haloMatRef.current.opacity = THREE.MathUtils.damp(
        haloMatRef.current.opacity,
        active ? 0.34 : 0.12,
        9,
        d,
      );
    }

    if (surfaceRingRef.current) {
      const ringPulse = reducedMotion ? 1.0 : 1 + Math.sin(t * 2.6 + 1.0) * 0.14;
      const targetRing = active ? ringPulse * 1.32 : 0.88;
      const nextRing = THREE.MathUtils.damp(
        surfaceRingRef.current.scale.x,
        targetRing,
        9,
        d,
      );
      surfaceRingRef.current.scale.setScalar(nextRing);
    }

    if (reticleRef.current) {
      const targetReticle = isSelected ? 1.0 : 0.001;
      const nextReticle = THREE.MathUtils.damp(
        reticleRef.current.scale.x,
        targetReticle,
        10,
        d,
      );
      reticleRef.current.scale.setScalar(nextReticle);
      if (!reducedMotion && isSelected) {
        reticleRef.current.rotation.z += d * 0.9;
      }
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
      {/* Precision machined vertical beacon stem */}
      <mesh ref={stemRef} position={[0, 0.026, 0]}>
        <cylinderGeometry args={[0.008, 0.012, 0.052, 10]} />
        <meshStandardMaterial
          color={active ? "#34d399" : "#94a3b8"}
          emissive={active ? "#10b981" : "#334155"}
          emissiveIntensity={active ? 0.55 : 0.1}
          metalness={0.82}
          roughness={0.22}
        />
      </mesh>

      {/* Surface anchor collar ring */}
      <mesh
        ref={surfaceRingRef}
        position={[0, 0.005, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.048, 0.068, 28]} />
        <meshBasicMaterial
          color={active ? "#10b981" : "#38bdf8"}
          side={THREE.DoubleSide}
          transparent
          opacity={active ? 0.78 : 0.28}
        />
      </mesh>

      {/* Active selection precision reticle */}
      <mesh
        ref={reticleRef}
        position={[0, 0.008, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={isSelected ? 1 : 0.001}
      >
        <ringGeometry args={[0.095, 0.108, 6]} />
        <meshBasicMaterial
          color="#34d399"
          side={THREE.DoubleSide}
          transparent
          opacity={0.7}
        />
      </mesh>

      {/* Elevated interactive metallic-optical beacon core */}
      <mesh
        ref={coreRef}
        position={[0, 0.052, 0]}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <sphereGeometry args={[0.042, 20, 20]} />
        <meshPhysicalMaterial
          ref={coreMatRef}
          color="#cbd5e1"
          emissive="#38bdf8"
          emissiveIntensity={0.22}
          metalness={0.58}
          roughness={0.18}
          clearcoat={0.7}
          clearcoatRoughness={0.12}
        />
      </mesh>

      {/* Pulsing aura around beacon */}
      <mesh ref={haloRef} position={[0, 0.052, 0]}>
        <sphereGeometry args={[0.072, 16, 16]} />
        <meshBasicMaterial
          ref={haloMatRef}
          color={active ? "#10b981" : "#38bdf8"}
          transparent
          opacity={0.12}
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
  isLight,
  reducedMotion,
}: {
  selectedCityId: string;
  onSelectCity: (id: string) => void;
  onHoverCity: (id: string | null) => void;
  calloutRef: React.RefObject<HTMLDivElement | null>;
  isLight: boolean;
  reducedMotion: boolean;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const globeGroupRef = useRef<THREE.Group | null>(null);
  const outerRingRef = useRef<THREE.Mesh | null>(null);
  const pulseMeshRefs = useRef<Array<THREE.Mesh | null>>([]);
  const tempArcPoint = useMemo(() => new THREE.Vector3(), []);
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
        .getPoints(44)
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

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const d = Math.min(delta, 0.05);

    arcs.forEach((arc, index) => {
      const mesh = pulseMeshRefs.current[index];
      if (!mesh) return;
      const progress = reducedMotion
        ? (0.5 + arc.phase) % 1
        : (t * arc.speed + arc.phase) % 1;
      arc.curve.getPointAt(progress, tempArcPoint);
      mesh.position.copy(tempArcPoint);
    });

    if (outerRingRef.current && !reducedMotion) {
      outerRingRef.current.rotation.z += d * 0.08;
    }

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
      {/* Balanced 4-point institutional studio lighting rig */}
      <ambientLight intensity={isLight ? 0.48 : 0.36} />
      <hemisphereLight
        args={[isLight ? "#e2e8f0" : "#cbd5e1", "#04070d", 0.58]}
      />
      <directionalLight
        position={[5.5, 6.2, 5.2]}
        intensity={isLight ? 2.0 : 1.85}
        color="#f8fafc"
      />
      <directionalLight
        position={[-5.5, 2.5, -4.8]}
        intensity={1.55}
        color="#38bdf8"
      />
      <directionalLight
        position={[0.5, -4.5, -5.0]}
        intensity={0.75}
        color="#94a3b8"
      />
      <pointLight position={[0, 3.2, 2.4]} intensity={1.25} color="#10b981" />

      <group ref={globeGroupRef} rotation={[0.18, -0.85, 0]}>
        {/* Precision dark obsidian inner globe with subtle clearcoat */}
        <mesh>
          <sphereGeometry args={[GLOBE_RADIUS, 56, 56]} />
          <meshPhysicalMaterial
            color={isLight ? "#0b1220" : "#060a12"}
            roughness={0.56}
            metalness={0.38}
            clearcoat={0.38}
            clearcoatRoughness={0.28}
          />
        </mesh>

        {/* Custom GLSL Fresnel rim glow */}
        <AtmosphereRim isLight={isLight} />

        {/* Crisp procedural lat/lon graticule */}
        <GraticuleLines />

        {/* Procedural Fibonacci geodesic dot matrix */}
        <FibonacciPointCloud />

        {/* Subtle equatorial & inclined orbital telemetry rings */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry
            args={[GLOBE_RADIUS + 0.24, GLOBE_RADIUS + 0.252, 84]}
          />
          <meshBasicMaterial
            color="#10b981"
            side={THREE.DoubleSide}
            transparent
            opacity={0.22}
          />
        </mesh>
        <mesh ref={outerRingRef} rotation={[0.35, 0.4, 0]}>
          <ringGeometry
            args={[GLOBE_RADIUS + 0.32, GLOBE_RADIUS + 0.33, 84]}
          />
          <meshBasicMaterial
            color="#38bdf8"
            side={THREE.DoubleSide}
            transparent
            opacity={0.14}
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
                lineWidth={isHighlighted ? 2.15 : 0.85}
                transparent
                opacity={isHighlighted ? 0.94 : 0.36}
              />
              <mesh
                ref={(el) => {
                  pulseMeshRefs.current[idx] = el;
                }}
              >
                <sphereGeometry
                  args={[isHighlighted ? 0.038 : 0.022, 12, 12]}
                />
                <meshBasicMaterial
                  color={arc.color}
                  transparent
                  opacity={isHighlighted ? 1 : 0.52}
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
              reducedMotion={reducedMotion}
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
        autoRotate={!reducedMotion && hoveredId === null && !isDragging}
        autoRotateSpeed={0.48}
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
  themeMode = "dark",
  reducedMotion = false,
  onContextLost,
  onReady,
}: TreasuryGlobeSceneProps) {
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
      camera={{ position: [0, 0.35, 4.75], fov: 37 }}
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
      <GlobeRig
        selectedCityId={selectedCityId}
        onSelectCity={onSelectCity}
        onHoverCity={onHoverCity}
        calloutRef={calloutRef}
        isLight={themeMode === "light"}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}
