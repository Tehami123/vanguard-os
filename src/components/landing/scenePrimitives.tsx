"use client";

import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { AdditiveBlending, BackSide, CanvasTexture, Color, FrontSide, MathUtils, type Group } from "three";

const fresnelVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const fresnelFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uPower;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), uPower);
    gl_FragColor = vec4(uColor * rim * uIntensity, rim * uIntensity);
  }
`;

interface FresnelShellProps {
  radius: number;
  color: string;
  power?: number;
  intensity?: number;
  atmosphere?: boolean;
}

export function FresnelShell({
  radius,
  color,
  power = 3,
  intensity = 1,
  atmosphere = false,
}: FresnelShellProps) {
  const uniforms = useMemo(
    () => ({
      uColor: { value: new Color(color) },
      uPower: { value: power },
      uIntensity: { value: intensity },
    }),
    [color, power, intensity],
  );

  return (
    <mesh>
      <sphereGeometry args={[radius, 64, 64]} />
      <shaderMaterial
        vertexShader={fresnelVertex}
        fragmentShader={fresnelFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={atmosphere ? BackSide : FrontSide}
        blending={AdditiveBlending}
      />
    </mesh>
  );
}

export function StudioLighting() {
  return (
    <>
      <ambientLight intensity={0.18} />
      <directionalLight position={[4, 5, 6]} intensity={1.6} color="#F8FAFC" />
      <directionalLight position={[-6, -2, 3]} intensity={0.45} color="#06B6D4" />
      <pointLight position={[-2, 3, -5]} intensity={18} color="#CBD5E1" distance={18} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[0, 4, -6]} scale={[12, 2, 1]} color="#F8FAFC" />
        <Lightformer form="rect" intensity={1.2} position={[-6, 0, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} color="#94A3B8" />
        <Lightformer form="rect" intensity={0.8} position={[6, -1, 2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} color="#06B6D4" />
        <Lightformer form="ring" intensity={1.4} position={[0, -5, 3]} scale={4} color="#10B981" />
      </Environment>
    </>
  );
}

interface ScrollRigProps {
  children: ReactNode;
  reducedMotion: boolean;
  yaw?: number;
  pitch?: number;
  lift?: number;
}

export function ScrollRig({ children, reducedMotion, yaw = 0.35, pitch = 0.12, lift = 0.25 }: ScrollRigProps) {
  const groupRef = useRef<Group | null>(null);
  const element = useThree((state) => state.gl.domElement);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group || reducedMotion) return;
    const rect = element.getBoundingClientRect();
    const viewport = window.innerHeight || 1;
    const progress = MathUtils.clamp((rect.top + rect.height / 2 - viewport / 2) / viewport, -1, 1);
    const step = Math.min(delta, 1 / 30);
    group.rotation.y = MathUtils.damp(group.rotation.y, progress * yaw, 3, step);
    group.rotation.x = MathUtils.damp(group.rotation.x, progress * pitch, 3, step);
    group.position.y = MathUtils.damp(group.position.y, progress * lift, 3, step);
  });

  return <group ref={groupRef}>{children}</group>;
}

interface HaloProps {
  color: string;
  scale: number;
  opacity?: number;
  position?: [number, number, number];
}

export function Halo({ color, scale, opacity = 0.5, position = [0, 0, -1.2] }: HaloProps) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext("2d");
    if (context) {
      const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
      gradient.addColorStop(0, "rgba(255,255,255,1)");
      gradient.addColorStop(0.35, "rgba(255,255,255,0.35)");
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      context.fillStyle = gradient;
      context.fillRect(0, 0, 256, 256);
    }
    return new CanvasTexture(canvas);
  }, []);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <sprite position={position} scale={[scale, scale, 1]}>
      <spriteMaterial
        map={texture}
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </sprite>
  );
}

export function wrapToNearest(current: number, target: number): number {
  const full = Math.PI * 2;
  const delta = ((((target - current) % full) + full * 1.5) % full) - Math.PI;
  return current + delta;
}
