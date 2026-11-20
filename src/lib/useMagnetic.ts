"use client";

import { useEffect, type RefObject } from "react";

/**
 * Lightweight magnetic-pull effect: the element eases toward the cursor
 * when it comes within `radius` px, and eases back out otherwise.
 *
 * The distance is recomputed every animation frame (not just on
 * `pointermove`), because these labels sit on 3D-anchored objects that drei
 * repositions each frame as the scene rotates — if we only reacted to real
 * mouse movement, a label drifting away from a stationary cursor would keep
 * using a stale distance and stay pulled/stuck.
 */
export function useMagnetic(ref: RefObject<HTMLElement | null>, radius = 90, strength = 0.35) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let raf = 0;
    let hasPointer = false;
    const mouse = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };

    const onMove = (e: PointerEvent) => {
      hasPointer = true;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onLeave = () => {
      hasPointer = false;
    };

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      let targetX = 0;
      let targetY = 0;
      if (hasPointer) {
        const rect = el.getBoundingClientRect();
        // rect reflects the already-applied transform, so undo it to find
        // the element's true rest position before measuring distance —
        // otherwise the pull feeds back into its own measurement and hunts.
        const cx = rect.left + rect.width / 2 - current.x;
        const cy = rect.top + rect.height / 2 - current.y;
        const dx = mouse.x - cx;
        const dy = mouse.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < radius) {
          const pull = (1 - dist / radius) * strength;
          targetX = dx * pull;
          targetY = dy * pull;
        }
      }

      const ease = 1 - Math.pow(0.001, dt);
      current.x += (targetX - current.x) * ease;
      current.y += (targetY - current.y) * ease;
      el.style.transform = `translate(${current.x.toFixed(2)}px, ${current.y.toFixed(2)}px)`;
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [ref, radius, strength]);
}
