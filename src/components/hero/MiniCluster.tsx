"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { clampDelta } from "@/lib/clampDelta";

const POINTS: [number, number, number, number][] = [
  [0, 0, 0, 0.11],
  [0.62, 0.32, 0.38, 0.06],
  [-0.45, 0.5, -0.42, 0.055],
  [0.3, -0.55, 0.3, 0.07],
  [-0.58, -0.28, -0.22, 0.05],
  [0.1, 0.65, -0.5, 0.045],
];

function makeGlowTexture() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.5, "rgba(201,182,255,0.6)");
  g.addColorStop(1, "rgba(201,182,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

export function MiniCluster({ size = 1, reduceMotion = false }: { size?: number; reduceMotion?: boolean }) {
  const group = useRef<THREE.Group>(null);
  const texture = useMemo(() => (typeof document !== "undefined" ? makeGlowTexture() : null), []);
  const lines = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions: number[] = [];
    for (let i = 1; i < POINTS.length; i++) {
      positions.push(POINTS[0][0], POINTS[0][1], POINTS[0][2], POINTS[i][0], POINTS[i][1], POINTS[i][2]);
    }
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    return geo;
  }, []);

  useFrame((_, delta) => {
    if (reduceMotion || !group.current) return;
    const dt = clampDelta(delta);
    group.current.rotation.y += dt * 0.25;
    group.current.rotation.x += dt * 0.05;
  });

  if (!texture) return null;

  return (
    <group ref={group} scale={size}>
      <lineSegments geometry={lines}>
        <lineBasicMaterial color="#2dd4ff" transparent opacity={0.45} />
      </lineSegments>
      {POINTS.map((p, i) => (
        <sprite key={i} position={[p[0], p[1], p[2]]} scale={[p[3] * 4, p[3] * 4, 1]}>
          <spriteMaterial map={texture} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      ))}
    </group>
  );
}
