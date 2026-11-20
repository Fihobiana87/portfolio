"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { clampDelta } from "@/lib/clampDelta";

function makeBlobTexture() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const blobs = [
    { x: 0.5, y: 0.5, r: 0.5, c: "rgba(132,87,255,0.5)" },
    { x: 0.35, y: 0.42, r: 0.3, c: "rgba(45,212,255,0.4)" },
    { x: 0.6, y: 0.58, r: 0.3, c: "rgba(255,79,195,0.3)" },
  ];
  blobs.forEach((b) => {
    const g = ctx.createRadialGradient(b.x * size, b.y * size, 0, b.x * size, b.y * size, b.r * size);
    g.addColorStop(0, b.c);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  });
  return new THREE.CanvasTexture(canvas);
}

const SPECS = [
  { pos: [-2.4, 0.9, -11], scale: 10, opacity: 0.5, speed: 0.004 },
  { pos: [2.8, -0.8, -13], scale: 12, opacity: 0.38, speed: -0.003 },
  { pos: [0.4, 2, -15], scale: 9, opacity: 0.32, speed: 0.0025 },
] as const;

export function Nebula({ reduceMotion }: { reduceMotion: boolean }) {
  const texture = useMemo(() => (typeof document !== "undefined" ? makeBlobTexture() : null), []);
  const refs = useRef<THREE.Sprite[]>([]);

  useFrame((_, delta) => {
    if (reduceMotion) return;
    // SPECS speeds were tuned as a fixed per-frame step at ~60fps; scale by
    // delta (clamped) so the rotation speed is frame-rate independent
    // instead of literally tied to how many frames render per second.
    const dt = clampDelta(delta) * 60;
    refs.current.forEach((s, i) => {
      if (s) s.rotation.z += SPECS[i].speed * dt;
    });
  });

  if (!texture) return null;

  return (
    <>
      {SPECS.map((s, i) => (
        <sprite
          key={i}
          ref={(el) => {
            if (el) refs.current[i] = el;
          }}
          position={s.pos as unknown as [number, number, number]}
          scale={[s.scale, s.scale, 1]}
        >
          <spriteMaterial map={texture} transparent opacity={s.opacity} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      ))}
    </>
  );
}
