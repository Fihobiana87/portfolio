"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { clampDelta } from "@/lib/clampDelta";
import { ModelProp } from "./ModelProp";
import { RingedPlanet } from "./RingedPlanet";

export function OrbitTokenScene() {
  const pivot = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (pivot.current) pivot.current.rotation.y += clampDelta(delta) * 0.3;
  });

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 2, 2]} intensity={1.6} color="#f5f3ff" />
      <pointLight position={[-2, -1, 2]} intensity={4} color="#2dd4ff" />
      <RingedPlanet radius={0.75} />
      <group ref={pivot} rotation={[0.3, 0, 0.1]}>
        <ModelProp url="/models/nasa/acrimsat/acrimsat.glb" targetSize={0.6} position={[2, 0, 0]} rotationSpeed={0.3} floatIntensity={0.3} />
      </group>
    </>
  );
}
