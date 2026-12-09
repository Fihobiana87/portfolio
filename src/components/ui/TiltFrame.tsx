"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Subtle pointer-driven 3D tilt. Inactive on touch and with reduced motion. */
export function TiltFrame({ children, className = "", max = 5 }: { children: ReactNode; className?: string; max?: number }) {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      const r = node.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        node.style.setProperty("--ry", `${(x * max * 2).toFixed(2)}deg`);
        node.style.setProperty("--rx", `${(-y * max * 2).toFixed(2)}deg`);
        node.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
        node.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
      });
    };
    const onLeave = () => {
      cancelAnimationFrame(raf);
      node.style.setProperty("--rx", "0deg");
      node.style.setProperty("--ry", "0deg");
    };
    node.addEventListener("pointermove", onMove);
    node.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      node.removeEventListener("pointermove", onMove);
      node.removeEventListener("pointerleave", onLeave);
    };
  }, [max]);

  return (
    <div ref={el} className={`tilt ${className}`}>
      <div className="tilt__inner">{children}</div>
    </div>
  );
}
