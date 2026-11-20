"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { clampDelta } from "@/lib/clampDelta";
import { Atmosphere } from "./Atmosphere";

export function Mars({ radius = 1, reduceMotion = false }: { radius?: number; reduceMotion?: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  const map = useTexture("/textures/mars/mars_2k.jpg");
  map.colorSpace = THREE.SRGBColorSpace;

  useFrame((_, delta) => {
    if (reduceMotion || !ref.current) return;
    ref.current.rotation.y += clampDelta(delta) * 0.05;
  });

  return (
    <group scale={radius}>
      <mesh ref={ref}>
        <sphereGeometry args={[1, 48, 48]} />
        <meshStandardMaterial map={map} roughness={0.9} metalness={0.04} emissive="#2a0e05" emissiveIntensity={0.25} />
      </mesh>
      <Atmosphere radius={1.07} color="#ff9a6b" power={3} strength={0.4} />
    </group>
  );
}
