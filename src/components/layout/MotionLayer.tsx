"use client";

import { useEffect } from "react";
import { withGsap } from "@/lib/gsap";

/**
 * Section entrances: one IntersectionObserver + CSS transitions (cheap, no
 * layout reads). GSAP, loaded when idle, drives the scrubbed journey line.
 * Without JavaScript, or with reduced motion, everything is simply visible:
 * the hidden start state only applies under `html.motion-ok`.
 */
export function MotionLayer() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    const targets = document.querySelectorAll<HTMLElement>("main [data-reveal], main [data-reveal-group]");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    // Elements already on screen are marked visible before hiding the rest,
    // so nothing in view ever blinks.
    const vh = window.innerHeight;
    targets.forEach((el) => {
      if (el.getBoundingClientRect().top < vh * 0.92) el.classList.add("is-in");
      else io.observe(el);
    });
    root.classList.add("motion-ok");
    return () => {
      io.disconnect();
      root.classList.remove("motion-ok");
    };
  }, []);

  useEffect(
    () =>
      withGsap(({ gsap, ScrollTrigger }) => {
        const mm = gsap.matchMedia();
        mm.add("(prefers-reduced-motion: no-preference)", () => {
          gsap.utils.toArray<HTMLElement>("[data-trajectory]").forEach((t) => {
            const bar = t.querySelector(".trajectory__progress");
            if (!bar) return;
            gsap.fromTo(
              bar,
              { scaleY: 0 },
              { scaleY: 1, ease: "none", scrollTrigger: { trigger: t, start: "top 65%", end: "bottom 65%", scrub: 0.6 } },
            );
          });
        });
        // Web fonts change line heights after first layout.
        document.fonts?.ready.then(() => ScrollTrigger.refresh());
        return () => mm.revert();
      }),
    [],
  );

  return null;
}
