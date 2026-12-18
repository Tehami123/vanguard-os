"use client";

import { useMemo } from "react";
import { Environment, Lightformer } from "@react-three/drei";
import { AdditiveBlending, Color, FrontSide } from "three";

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
}

export function FresnelShell({
  radius,
  color,
  power = 3,
  intensity = 1,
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
        side={FrontSide}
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

export function wrapToNearest(current: number, target: number): number {
  const full = Math.PI * 2;
  const delta = ((((target - current) % full) + full * 1.5) % full) - Math.PI;
  return current + delta;
}
