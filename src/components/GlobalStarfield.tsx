"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { clampDelta } from "@/lib/clampDelta";
import { GlobalShootingStars } from "./hero/GlobalShootingStars";

function Layers({ reduceMotion }: { reduceMotion: boolean }) {
  const near = useRef<THREE.Group>(null);
  const far = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (reduceMotion) return;
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduceMotion]);

  useFrame((_, rawDelta) => {
    if (reduceMotion) return;
    const delta = clampDelta(rawDelta);
    if (near.current) {
      near.current.rotation.y += delta * 0.006;
      near.current.rotation.x = THREE.MathUtils.damp(near.current.rotation.x, pointer.current.y * 0.05, 2, delta);
      near.current.rotation.z = THREE.MathUtils.damp(near.current.rotation.z, pointer.current.x * 0.04, 2, delta);
    }
    if (far.current) far.current.rotation.y -= delta * 0.0025;
  });

  return (
    <>
      <group ref={far}>
        <Stars radius={70} depth={50} count={2200} factor={2.6} saturation={0} fade speed={reduceMotion ? 0 : 0.25} />
      </group>
      <group ref={near}>
        <Stars radius={34} depth={24} count={900} factor={2} saturation={0} fade speed={reduceMotion ? 0 : 0.4} />
      </group>
      <GlobalShootingStars count={3} reduceMotion={reduceMotion} />
    </>
  );
}

export function GlobalStarfield() {
  const [supported, setSupported] = useState(true);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setSupported(!!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl"))));
    } catch {
      setSupported(false);
    }
    setReduceMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  if (!supported) {
    return (
      <div
        className="fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(circle at 70% 20%, rgba(132,87,255,0.12), transparent 45%), radial-gradient(circle at 20% 80%, rgba(45,212,255,0.08), transparent 45%), var(--void)",
        }}
      />
    );
  }

  return (
    <div className="fixed inset-0 -z-10" aria-hidden="true">
      <Canvas dpr={[1, 1.5]} frameloop={reduceMotion ? "demand" : "always"} camera={{ fov: 55, position: [0, 0, 1] }} gl={{ antialias: true, alpha: false }}>
        <color attach="background" args={["#040310"]} />
        <Layers reduceMotion={reduceMotion} />
        <EffectComposer multisampling={0}>
          <Bloom intensity={0.55} luminanceThreshold={0.2} luminanceSmoothing={0.3} />
          <Vignette eskil={false} offset={0.15} darkness={0.7} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
