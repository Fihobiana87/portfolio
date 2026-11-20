"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF, Float } from "@react-three/drei";
import * as THREE from "three";
import { clampDelta } from "@/lib/clampDelta";

function useNormalizedScene(url: string, targetSize: number) {
  const { scene } = useGLTF(url);
  return useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    box.getSize(size);
    const center = new THREE.Vector3();
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const wrapper = new THREE.Group();
    clone.position.sub(center);
    wrapper.add(clone);
    wrapper.scale.setScalar(targetSize / maxDim);
    return wrapper;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, targetSize]);
}

export function ModelProp({
  url,
  targetSize = 1.4,
  rotationSpeed = 0.18,
  floatSpeed = 0.8,
  floatIntensity = 1,
  wander = 0,
  position = [0, 0, 0] as [number, number, number],
}: {
  url: string;
  targetSize?: number;
  rotationSpeed?: number;
  floatSpeed?: number;
  floatIntensity?: number;
  /** Amplitude (world units) of a slow, non-repeating drift layered on top of the base position. 0 disables it. */
  wander?: number;
  position?: [number, number, number];
}) {
  const wrapper = useNormalizedScene(url, targetSize);
  const spin = useRef<THREE.Group>(null);
  const wanderGroup = useRef<THREE.Group>(null);
  const seed = useRef({
    fx: 0.07 + Math.random() * 0.05,
    fy: 0.05 + Math.random() * 0.05,
    fz: 0.03 + Math.random() * 0.04,
    px: Math.random() * Math.PI * 2,
    py: Math.random() * Math.PI * 2,
    pz: Math.random() * Math.PI * 2,
    rx: 0.2 + Math.random() * 0.3,
  });

  useFrame((state, delta) => {
    if (spin.current) spin.current.rotation.y += clampDelta(delta) * rotationSpeed;
    if (wander > 0 && wanderGroup.current) {
      const t = state.clock.elapsedTime;
      const s = seed.current;
      wanderGroup.current.position.set(
        Math.sin(t * s.fx + s.px) * wander + Math.sin(t * s.fx * 1.7 + s.pz) * wander * 0.3,
        Math.sin(t * s.fy + s.py) * wander * 0.7,
        Math.cos(t * s.fz + s.pz) * wander * 0.5
      );
      wanderGroup.current.rotation.z = Math.sin(t * s.fx * 0.6 + s.px) * s.rx * 0.2;
    }
  });

  return (
    <group ref={wanderGroup}>
      <Float speed={floatSpeed} rotationIntensity={0.35} floatIntensity={floatIntensity} position={position}>
        <group ref={spin}>
          <primitive object={wrapper} />
        </group>
      </Float>
    </group>
  );
}
