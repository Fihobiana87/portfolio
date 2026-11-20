"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { clampDelta } from "@/lib/clampDelta";

type StarState = { active: boolean; timer: number; progress: number; angle: number; speed: number };

function makeDotTexture() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.85)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

export function GlobalShootingStars({ count = 3, reduceMotion }: { count?: number; reduceMotion: boolean }) {
  const refs = useRef<THREE.Sprite[]>([]);
  const states = useRef<StarState[]>(
    Array.from({ length: count }, (_, i) => ({
      active: false,
      timer: 1 + i * 2.2 + Math.random() * 2,
      progress: 0,
      angle: 0,
      speed: 0,
    }))
  );
  const texture = useRef<THREE.CanvasTexture | undefined>(undefined);
  if (!texture.current && typeof document !== "undefined") texture.current = makeDotTexture();

  useFrame((_, rawDelta) => {
    if (reduceMotion) return;
    const delta = clampDelta(rawDelta);
    refs.current.forEach((sprite, i) => {
      if (!sprite) return;
      const s = states.current[i];
      s.timer -= delta;
      if (!s.active) {
        if (s.timer <= 0) {
          s.active = true;
          s.progress = 0;
          s.angle = -0.5 + Math.random() * 0.7;
          s.speed = 7 + Math.random() * 6;
          const depth = -8 - Math.random() * 20;
          const spreadX = 20 + Math.random() * 10;
          sprite.position.set((Math.random() - 0.5) * spreadX, 4 + Math.random() * 10, depth);
          const mat = sprite.material as THREE.SpriteMaterial;
          mat.rotation = s.angle;
        }
        return;
      }
      s.progress += delta * (s.speed / 10);
      sprite.position.x += Math.cos(s.angle) * delta * s.speed;
      sprite.position.y -= Math.sin(s.angle + 1.1) * delta * s.speed * 0.6;
      const mat = sprite.material as THREE.SpriteMaterial;
      mat.opacity = s.progress < 0.1 ? s.progress / 0.1 : Math.max(0, 1 - (s.progress - 0.1) / 0.55);
      if (s.progress > 0.75) {
        s.active = false;
        s.timer = 3 + Math.random() * 8;
        mat.opacity = 0;
      }
    });
  });

  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <sprite
          key={i}
          ref={(el) => {
            if (el) refs.current[i] = el;
          }}
          scale={[2.6, 0.2, 1]}
        >
          <spriteMaterial map={texture.current} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      ))}
    </>
  );
}
