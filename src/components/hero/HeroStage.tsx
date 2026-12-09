"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { withGsap } from "@/lib/gsap";
import { sceneState } from "@/components/scene/sceneState";
import { detectTier, hasFastWebGL, type Tier } from "@/components/scene/quality";

// Layer 2: the WebGL scene is a separate chunk, never rendered on the server.
const ObservatoryCanvas = dynamic(() => import("@/components/scene/ObservatoryCanvas"), { ssr: false });

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type Mode = { tier: Tier; animate: boolean } | null;

export function HeroStage({ heroId }: { heroId: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);

  // Decide whether and how to mount the scene, once the main content is up.
  useEffect(() => {
    if (!hasFastWebGL()) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = () => setMode({ tier: detectTier(), animate: !reduce });
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    let idleId = 0;
    let timer = 0;
    // Layer 2 waits for the page to finish loading, then for an idle moment,
    // so the 3D never competes with the content for the main thread.
    const schedule = () => {
      if (w.requestIdleCallback) idleId = w.requestIdleCallback(start, { timeout: 2000 });
      else timer = window.setTimeout(start, 300);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.removeEventListener("load", schedule);
      if (idleId) w.cancelIdleCallback?.(idleId);
      window.clearTimeout(timer);
    };
  }, []);

  // Stop rendering when the hero is off screen or the tab is hidden.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0 });
    io.observe(el);
    const onVis = () => setPageVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // Pointer parallax, written to the shared scene state (no re-renders).
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      sceneState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      sceneState.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // Scroll progress through the hero drives the camera and the stage fade.
  useEffect(
    () =>
      withGsap(({ ScrollTrigger }) => {
        const hero = document.getElementById(heroId);
        if (!hero) return;
        ScrollTrigger.create({
          trigger: hero,
          start: "top top",
          end: "bottom top",
          onUpdate: (self) => {
            sceneState.scroll = self.progress;
            if (stage.current) stage.current.style.opacity = String(1 - Math.max(0, (self.progress - 0.55) / 0.45));
          },
        });
      }),
    [heroId],
  );

  const frameloop = !visible || !pageVisible ? "never" : mode?.animate ? "always" : "demand";

  return (
    <div ref={stage} className="hero-stage" data-ready={ready && !failed ? "true" : "false"} aria-hidden="true">
      {/* Layer 1 fallback: a CSS planet, visible instantly and kept if WebGL is unavailable. */}
      <div className="hero-poster">
        <div className="hero-poster__planet" />
        <div className="hero-poster__ring" />
      </div>
      {mode && !failed && (
        <div className="hero-canvas">
          <SceneBoundary onError={() => setFailed(true)}>
            <ObservatoryCanvas initialTier={mode.tier} animate={mode.animate} frameloop={frameloop} onReady={() => setReady(true)} />
          </SceneBoundary>
        </div>
      )}
    </div>
  );
}
