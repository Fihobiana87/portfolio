"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { Planet } from "./Planet";
import { Starfield } from "./Starfield";
import { Nebula } from "./Nebula";
import { Orbits } from "./Orbits";
import { sceneState, SUN_DIRECTION } from "./sceneState";
import { downgrade, profileFor, type Tier } from "./quality";

const INTRO_SECONDS = 2.8;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const smooth = (a: number, b: number, t: number) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

type SceneProps = { tier: Tier; animate: boolean };

function Observatory({ tier, animate }: SceneProps) {
  const profile = profileFor(tier);
  const sun = useMemo(() => new THREE.Vector3(...SUN_DIRECTION).normalize(), []);
  const lightRef = useRef(animate ? 0 : 1);
  const intro = useRef(animate ? 0 : 1);
  const introStart = useRef<number | null>(null);
  const planetRig = useRef<THREE.Group>(null);
  const dust = useRef<THREE.Group>(null);
  const sky = useRef<THREE.Group>(null);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 1 / 20);
    const camera = state.camera;
    // Real time, not accumulated frame deltas: a slow device still gets a
    // 2.8 s intro instead of a long dark start.
    if (animate && intro.current < 1) {
      const now = state.clock.getElapsedTime();
      introStart.current ??= now;
      intro.current = Math.min(1, (now - introStart.current) / INTRO_SECONDS);
    }
    const k = easeOutCubic(intro.current);
    lightRef.current = smooth(0.05, 0.9, intro.current);

    const aspect = state.size.width / Math.max(1, state.size.height);
    const wide = smooth(0.75, 1.5, aspect); // 0 on phones, 1 on desktop
    const scroll = sceneState.scroll;

    // Composition: planet to the right on wide screens, high and cropped on
    // portrait screens so the text below stays readable.
    if (planetRig.current) {
      const s = THREE.MathUtils.lerp(0.62, 1, wide);
      planetRig.current.scale.setScalar(s * THREE.MathUtils.lerp(0.92, 1, k));
      planetRig.current.position.set(
        THREE.MathUtils.lerp(0.85, 3.15, wide),
        THREE.MathUtils.lerp(1.55, -0.05, wide) + scroll * 1.4,
        0,
      );
      planetRig.current.rotation.z = THREE.MathUtils.lerp(0.1, -0.05, k) + scroll * 0.12;
    }

    const px = profile.pointerParallax && animate ? sceneState.pointerX : 0;
    const py = profile.pointerParallax && animate ? sceneState.pointerY : 0;
    const targetX = px * 0.38;
    const targetY = -py * 0.22 + 0.15;
    const targetZ = THREE.MathUtils.lerp(12.5, 9.2, k) - scroll * 2.4;
    if (animate) {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 2.2, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 2.2, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 3, delta);
    } else {
      camera.position.set(targetX, targetY, targetZ);
    }
    camera.lookAt(0, 0, 0);

    if (animate) {
      if (dust.current) dust.current.rotation.y += delta * 0.01;
      if (sky.current) sky.current.rotation.y += delta * 0.0025;
    }
  });

  return (
    <>
      <ambientLight intensity={0.04} />
      <directionalLight position={sun.clone().multiplyScalar(12)} intensity={2.2} color="#f5f3ff" />
      {profile.nebula && <Nebula sun={sun} animate={animate} />}
      <group ref={sky}>
        <Starfield count={profile.stars} animate={animate} />
      </group>
      {profile.dust > 0 && (
        <group ref={dust}>
          <Starfield count={profile.dust} radius={7} depth={12} seed={23} sizeScale={0.16} animate={animate} />
        </group>
      )}
      <group ref={planetRig}>
        <Planet sun={sun} segments={profile.planetSegments} octaves={profile.octaves} animate={animate} lightRef={lightRef} />
        <Orbits count={profile.orbits} animate={animate} />
      </group>
    </>
  );
}

/** On low-power devices, render at ~30 fps instead of the display rate. */
function FrameLimiter({ fps }: { fps: number }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const id = window.setInterval(() => invalidate(), 1000 / fps);
    return () => window.clearInterval(id);
  }, [fps, invalidate]);
  return null;
}

/**
 * Compiles every shader program off the main thread (KHR_parallel_shader_compile
 * through three's compileAsync) before the first frame is drawn, instead of
 * blocking the page with a synchronous compile on the first render.
 */
function Precompile({ onDone }: { onDone: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    let cancelled = false;
    gl.compileAsync(scene, camera)
      .catch(() => undefined)
      .then(() => !cancelled && onDone());
    return () => {
      cancelled = true;
    };
  }, [gl, scene, camera, onDone]);
  return null;
}

/** Draws the first frame once, for on-demand loops (reduced motion, low tier). */
function FirstFrame() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [invalidate]);
  return null;
}

export type ObservatoryCanvasProps = {
  initialTier: Tier;
  animate: boolean;
  frameloop: "always" | "demand" | "never";
  onReady: () => void;
};

export default function ObservatoryCanvas({ initialTier, animate, frameloop, onReady }: ObservatoryCanvasProps) {
  const [tier, setTier] = useState<Tier>(initialTier);
  const profile = profileFor(tier);
  const [dprCap, setDprCap] = useState<number>(() => window.devicePixelRatio || 1);
  const dpr = Math.min(dprCap, profile.dpr[1]);
  const readyOnce = useRef(false);
  const [compiled, setCompiled] = useState(false);
  const loop = !compiled ? "never" : frameloop === "always" && tier === "low" ? "demand" : frameloop;
  const handleCompiled = useCallback(() => {
    setCompiled(true);
    // Two frames later the first fully rendered frame is on screen.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (!readyOnce.current) {
          readyOnce.current = true;
          onReady();
        }
      }),
    );
  }, [onReady]);

  return (
    <Canvas
      dpr={dpr}
      frameloop={loop}
      camera={{ fov: 40, position: [0, 0.15, 12.5], near: 0.1, far: 400 }}
      gl={{ antialias: profile.antialias, alpha: true, powerPreference: "high-performance", stencil: false }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      aria-hidden="true"
    >
      <PerformanceMonitor
        onDecline={() => {
          if (dpr > 1.01) setDprCap(1);
          else if (tier !== "low") setTier(downgrade(tier));
        }}
        flipflops={3}
        onFallback={() => setTier("low")}
      >
        <Observatory tier={tier} animate={animate} />
        {!compiled && <Precompile onDone={handleCompiled} />}
 {compiled && <FirstFrame />}
        {compiled && tier === "low" && animate && frameloop === "always" && <FrameLimiter fps={30} />}
      </PerformanceMonitor>
    </Canvas>
  );
}
