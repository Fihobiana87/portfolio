"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { clampDelta } from "@/lib/clampDelta";

/**
 * Scroll-driven zoom only. Cursor-reactive rotation of the scene itself is
 * InteractiveGroup's job — having both the camera AND the scene chase the
 * pointer at once compounded into an over-reactive, unstable-feeling result
 * (two independently-damped systems fighting over the same input).
 */
export function CameraRig({
  progressRef,
  reduceMotion,
}: {
  progressRef: React.MutableRefObject<number>;
  reduceMotion: boolean;
}) {
  const { camera } = useThree();
  const zSmooth = useRef(8.2);

  useFrame((_, delta) => {
    if (reduceMotion) return;
    const dt = clampDelta(delta);
    const targetZ = THREE.MathUtils.lerp(8.2, 3.8, progressRef.current);
    zSmooth.current = THREE.MathUtils.damp(zSmooth.current, targetZ, 6, dt);
    camera.position.set(0, 0.1, zSmooth.current);
    camera.lookAt(0, 0, 0);
  });

  return null;
}
