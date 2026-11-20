"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Earth } from "./Earth";
import { ConstellationNav } from "./ConstellationNav";
import { Nebula } from "./Nebula";
import { InteractiveGroup } from "./InteractiveGroup";
import { CameraRig } from "./CameraRig";

function isWebGLAvailable() {
  try {
    const canvas = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (canvas.getContext("webgl") || canvas.getContext("experimental-webgl")));
  } catch {
    return false;
  }
}

export function HeroScene({ heroId }: { heroId: string }) {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [mobile, setMobile] = useState(false);
  const progressRef = useRef(0);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSupported(isWebGLAvailable());
    setReduceMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setMobile(window.matchMedia("(max-width: 767px)").matches);
  }, []);

  useEffect(() => {
    const hero = document.getElementById(heroId);
    if (!hero) return;
    const onScroll = () => {
      const rect = hero.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height)));
      progressRef.current = p;
      if (wrapperRef.current) {
        const fade = Math.min(1, Math.max(0, (p - 0.72) / 0.28));
        wrapperRef.current.style.opacity = String(1 - fade);
        wrapperRef.current.style.pointerEvents = fade >= 1 ? "none" : "auto";
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [heroId]);

  if (supported === false) {
    return (
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 70% 30%, rgba(132,87,255,0.3), transparent 45%), radial-gradient(circle at 30% 75%, rgba(45,212,255,0.2), transparent 45%), var(--void)",
        }}
      />
    );
  }

  const offsetX = mobile ? 0.4 : 1.4;

  return (
    <div ref={wrapperRef} className="absolute inset-0">
      <Canvas
        dpr={[1, mobile ? 1.3 : 1.6]}
        camera={{ fov: 45, position: [0, 0.1, 8.2], near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.4} />
        <hemisphereLight args={["#6a5acd", "#05030f", 0.5]} />
        <directionalLight position={[-4, 3, 4]} intensity={1.6} color="#f5f3ff" />
        <pointLight position={[3, -1, 3]} intensity={3} color="#9a8fe8" />

        <Suspense fallback={null}>
          <Nebula reduceMotion={reduceMotion} />
          <group position={[offsetX, 0, 0]}>
            <InteractiveGroup reduceMotion={reduceMotion}>
              <group position={[0, -0.2, 0]}>
                <Earth reduceMotion={reduceMotion} />
                <ConstellationNav reduceMotion={reduceMotion} mobile={mobile} />
              </group>
            </InteractiveGroup>
          </group>
        </Suspense>

        <CameraRig progressRef={progressRef} reduceMotion={reduceMotion} />
      </Canvas>
    </div>
  );
}
