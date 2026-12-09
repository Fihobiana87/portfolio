// GSAP is loaded on demand, after the page is interactive, so it never sits
// on the critical path. Every caller gets the same registered instance.

type GsapBundle = {
  gsap: typeof import("gsap").gsap;
  ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger;
};

let pending: Promise<GsapBundle> | null = null;

export function loadGsap(): Promise<GsapBundle> {
  pending ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([g, st]) => {
    g.gsap.registerPlugin(st.ScrollTrigger);
    return { gsap: g.gsap, ScrollTrigger: st.ScrollTrigger };
  });
  return pending;
}

/** Runs `cb` when the browser is idle (or after a short delay). Returns a canceller. */
export function whenIdle(cb: () => void, timeout = 1500): () => void {
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  if (w.requestIdleCallback) {
    const id = w.requestIdleCallback(cb, { timeout });
    return () => w.cancelIdleCallback?.(id);
  }
  const t = window.setTimeout(cb, 200);
  return () => window.clearTimeout(t);
}

/**
 * Loads GSAP when idle, then runs `setup` inside a gsap.context so every
 * tween and ScrollTrigger it creates is reverted on cleanup.
 */
export function withGsap(setup: (b: GsapBundle) => void | (() => void)): () => void {
  let disposed = false;
  let revert: (() => void) | null = null;
  const cancelIdle = whenIdle(() => {
    loadGsap().then((b) => {
      if (disposed) return;
      let extra: void | (() => void);
      const ctx = b.gsap.context(() => {
        extra = setup(b);
      });
      revert = () => {
        if (typeof extra === "function") extra();
        ctx.revert();
      };
    });
  });
  return () => {
    disposed = true;
    cancelIdle();
    revert?.();
  };
}
