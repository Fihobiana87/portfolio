"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";

export function MiniCanvas({
  children,
  camera,
  className,
}: {
  children: ReactNode;
  camera?: { position?: [number, number, number]; fov?: number };
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [everInView, setEverInView] = useState(false);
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

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setEverInView(true);
      },
      { rootMargin: "150px", threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (!supported) return null;

  return (
    <div ref={wrapRef} className={className} aria-hidden="true">
      {everInView && (
        <Canvas
          dpr={[1, 1.4]}
          frameloop={inView && !reduceMotion ? "always" : "never"}
          camera={{ fov: 42, position: [0, 0, 6], ...camera }}
          gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        >
          {children}
        </Canvas>
      )}
    </div>
  );
}
