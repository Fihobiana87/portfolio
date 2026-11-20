"use client";

import { useRef, type ReactNode } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { clampDelta } from "@/lib/clampDelta";

// Kept deliberately subtle: measured with a live HUD, a fast cursor swing
// genuinely sends the normalized pointer from one edge to the other in well
// under a second, and the rotation faithfully followed it — correct, but a
// large/fast rotation reads as the scene "jumping" even though it never
// actually skips a step. Small angles + slow damping make the effect read as
// gentle parallax regardless of how abruptly the cursor moves.
const MAX_ROTATION_Y = 0.16;
const MAX_ROTATION_X = 0.08;
const DAMP_LAMBDA = 2.2;
// Hard per-frame caps on top of the damping: whatever the input does, the
// rotation can only move this many radians per frame.
const MAX_STEP_Y = 0.008;
const MAX_STEP_X = 0.005;

/**
 * Tilts the planet + orbit nodes gently toward the cursor — direct
 * manipulation feel, separate from the camera's own scroll-driven zoom.
 *
 * Every value that feeds the 3D transform is validated before use: a stray
 * NaN or out-of-range pointer reading here would otherwise either freeze
 * the rotation at a bad value or throw inside the render loop, which (since
 * this group wraps the whole planet + constellation) would look like the
 * entire hero glitching rather than a small, local failure.
 */
export function InteractiveGroup({ children, reduceMotion }: { children: ReactNode; reduceMotion: boolean }) {
  const group = useRef<THREE.Group>(null);
  const { pointer } = useThree();
  const smooth = useRef({ x: 0, y: 0 });

  useFrame((_, delta) => {
    if (reduceMotion || !group.current) return;

    const px = Number.isFinite(pointer.x) ? THREE.MathUtils.clamp(pointer.x, -1, 1) : smooth.current.x;
    const py = Number.isFinite(pointer.y) ? THREE.MathUtils.clamp(pointer.y, -1, 1) : smooth.current.y;
    const dt = clampDelta(delta);

    const nextX = THREE.MathUtils.damp(smooth.current.x, px, DAMP_LAMBDA, dt);
    const nextY = THREE.MathUtils.damp(smooth.current.y, py, DAMP_LAMBDA, dt);
    if (Number.isFinite(nextX)) smooth.current.x = nextX;
    if (Number.isFinite(nextY)) smooth.current.y = nextY;

    const targetRotY = THREE.MathUtils.clamp(smooth.current.x * MAX_ROTATION_Y, -MAX_ROTATION_Y, MAX_ROTATION_Y);
    const targetRotX = THREE.MathUtils.clamp(-smooth.current.y * MAX_ROTATION_X, -MAX_ROTATION_X, MAX_ROTATION_X);

    const stepY = THREE.MathUtils.clamp(targetRotY - group.current.rotation.y, -MAX_STEP_Y, MAX_STEP_Y);
    const stepX = THREE.MathUtils.clamp(targetRotX - group.current.rotation.x, -MAX_STEP_X, MAX_STEP_X);
    group.current.rotation.y += stepY;
    group.current.rotation.x += stepX;
  });

  return <group ref={group}>{children}</group>;
}
