"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { clampDelta } from "@/lib/clampDelta";

function makeSpiralTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const cx = size / 2;
  const cy = size / 2;

  const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 0.14);
  core.addColorStop(0, "rgba(255,255,255,0.95)");
  core.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, size, size);

  const arms = 2;
  for (let a = 0; a < arms; a++) {
    const offset = (a / arms) * Math.PI * 2;
    for (let i = 0; i < 420; i++) {
      const t = i / 420;
      const angle = offset + t * Math.PI * 4.2;
      const r = t * size * 0.47;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r * 0.78;
      const alpha = (1 - t) * 0.55;
      const w = 10 * (1 - t) + 1.5;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, w);
      const hue = a === 0 ? "132,87,255" : "45,212,255";
      grad.addColorStop(0, `rgba(${hue},${alpha})`);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, w, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function GalaxyDisc({ size = 1, reduceMotion = false }: { size?: number; reduceMotion?: boolean }) {
  const texture = useMemo(() => (typeof document !== "undefined" ? makeSpiralTexture() : null), []);
  const ref = useRef<THREE.Sprite>(null);

  useFrame((_, delta) => {
    if (reduceMotion || !ref.current) return;
    ref.current.material.rotation += clampDelta(delta) * 0.12;
  });

  if (!texture) return null;

  return (
    <sprite ref={ref} scale={[size, size, 1]}>
      <spriteMaterial map={texture} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
  );
}
