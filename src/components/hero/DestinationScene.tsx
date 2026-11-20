"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ModelProp } from "./ModelProp";

export function DestinationScene() {
  const beacon = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (beacon.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.12;
      beacon.current.scale.setScalar(pulse);
    }
  });

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[2, 2, 3]} intensity={1.6} color="#f5f3ff" />
      <pointLight position={[-1, 1, 2]} intensity={4} color="#8457ff" />
      <ModelProp url="/models/nasa/dish/dish.glb" targetSize={2.2} rotationSpeed={0.1} floatSpeed={0.5} floatIntensity={0.6} wander={0.3} />
      <mesh ref={beacon} position={[1.1, 0.9, -0.4]}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshBasicMaterial color="#2dd4ff" />
      </mesh>
    </>
  );
}
