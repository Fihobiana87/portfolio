"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { clampDelta } from "@/lib/clampDelta";

const INNER = 1.5;
const OUTER = 2.6;

function buildRingGeometry() {
  const geo = new THREE.RingGeometry(INNER, OUTER, 128, 1);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const r = Math.sqrt(v.x * v.x + v.y * v.y);
    const u = (r - INNER) / (OUTER - INNER);
    uv.setXY(i, u, 0.5);
  }
  return geo;
}

export function RingedPlanet({ radius = 1, reduceMotion = false }: { radius?: number; reduceMotion?: boolean }) {
  const planet = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  const [planetMap, ringMap] = useTexture(["/textures/saturn/saturn_2k.jpg", "/textures/saturn/saturn_ring_alpha.png"]);
  planetMap.colorSpace = THREE.SRGBColorSpace;
  ringMap.colorSpace = THREE.SRGBColorSpace;
  const ringGeometry = useMemo(() => buildRingGeometry(), []);

  useFrame((_, delta) => {
    if (reduceMotion) return;
    const dt = clampDelta(delta);
    if (planet.current) planet.current.rotation.y += dt * 0.12;
    if (ring.current) ring.current.rotation.z += dt * 0.015;
  });

  return (
    <group scale={radius} rotation={[0.5, 0, 0.25]}>
      <mesh ref={planet}>
        <sphereGeometry args={[1, 40, 40]} />
        <meshStandardMaterial map={planetMap} roughness={0.75} metalness={0.1} emissive="#241a06" emissiveIntensity={0.2} />
      </mesh>
      <mesh ref={ring} geometry={ringGeometry} rotation={[Math.PI / 2, 0, 0]}>
        <meshBasicMaterial map={ringMap} transparent opacity={0.95} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}
