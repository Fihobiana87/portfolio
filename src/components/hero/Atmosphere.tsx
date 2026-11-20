"use client";

import { useMemo } from "react";
import { shaderMaterial } from "@react-three/drei";
import { extend } from "@react-three/fiber";
import * as THREE from "three";

const AtmosphereMaterial = shaderMaterial(
  { glowColor: new THREE.Color("#8fb8ff"), power: 2.6, strength: 0.75 },
  /* vertex */ `
    varying vec3 vNormal;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  /* fragment */ `
    varying vec3 vNormal;
    uniform vec3 glowColor;
    uniform float power;
    uniform float strength;
    void main() {
      float rim = 1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0)));
      float intensity = pow(clamp(rim, 0.0, 1.0), power);
      gl_FragColor = vec4(glowColor, intensity * strength);
    }
  `
);

extend({ AtmosphereMaterial });

declare module "@react-three/fiber" {
  interface ThreeElements {
    atmosphereMaterial: Record<string, unknown>;
  }
}

export function Atmosphere({
  radius,
  color = "#8fb8ff",
  power = 2.6,
  strength = 0.75,
}: {
  radius: number;
  color?: string;
  power?: number;
  strength?: number;
}) {
  const glowColor = useMemo(() => new THREE.Color(color), [color]);

  return (
    <mesh scale={radius}>
      <sphereGeometry args={[1, 48, 48]} />
      {/* eslint-disable-next-line @typescript-eslint/ban-ts-comment */}
      {/* @ts-ignore — custom shader material registered via extend() */}
      <atmosphereMaterial
        glowColor={glowColor}
        power={power}
        strength={strength}
        transparent
        depthWrite={false}
        side={THREE.BackSide}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}
