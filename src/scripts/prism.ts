// Page side of the hero prism: picks where the scene runs and feeds it input.
//
// Preferred: a Web Worker drawing on an OffscreenCanvas. All the heavy work
// (three.js, the environment map, shader compilation, every frame) happens off
// the main thread, so the prism can start right after load without slowing
// the page. Fallback: the same scene on the main thread.
import type { FromWorker, ToWorker } from "./prism.worker";

type Sink = {
  resize: (w: number, h: number) => void;
  pointer: (x: number, y: number) => void;
  scroll: (p: number) => void;
  active: (on: boolean) => void;
};

function wire(stage: HTMLElement, sink: Sink) {
  const pointer = (e: PointerEvent) => {
    // A finger turns the prism only when it starts on it; elsewhere it scrolls.
    if (e.pointerType !== "mouse" && !stage.contains(e.target as Node)) return;
    sink.pointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
  };
  const release = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") sink.pointer(0, 0);
  };
  const scroll = () => sink.scroll(Math.min(Math.max(scrollY / (innerHeight * 0.9), 0), 1));

  let visible = true;
  const sync = () => sink.active(visible && !document.hidden);
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    sync();
  });
  const ro = new ResizeObserver(() => sink.resize(stage.clientWidth, stage.clientHeight));

  io.observe(stage);
  ro.observe(stage);
  addEventListener("pointermove", pointer, { passive: true });
  addEventListener("pointerup", release, { passive: true });
  addEventListener("pointercancel", release, { passive: true });
  addEventListener("scroll", scroll, { passive: true });
  document.addEventListener("visibilitychange", sync);
  scroll();
  sync();
}

const dprFor = () => Math.min(devicePixelRatio, matchMedia("(max-width: 900px)").matches ? 1.5 : 1.75);
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Shows or hides the live prism (the poster stays underneath). */
export type OnContext = (ok: boolean) => void;

/**
 * Resolves once the first frame is on screen. Rejects if the worker fails or
 * stays silent, so the caller can fall back to the page on a fresh canvas.
 */
export function mountInWorker(
  canvas: HTMLCanvasElement,
  stage: HTMLElement,
  onContext: OnContext,
  timeoutMs = 10000,
): Promise<void> {
  return new Promise((resolve, reject) => {
    let worker: Worker;
    let ready = false;
    let timer = 0;
    const fail = (why: string) => {
      if (ready) return onContext(false);
      clearTimeout(timer);
      worker?.terminate();
      console.warn("[prism] worker unavailable, drawing on the page instead:", why);
      reject(new Error(why));
    };
    try {
      worker = new Worker(new URL("./prism.worker.ts", import.meta.url), { type: "module" });
    } catch (err) {
      return fail(String(err));
    }
    const post = (m: ToWorker, transfer: Transferable[] = []) => worker.postMessage(m, transfer);

    worker.onmessage = (e: MessageEvent<FromWorker>) => {
      const m = e.data;
      if (m.type === "context") return onContext(m.ok);
      if (m.type === "error") return fail("WebGL could not start in the worker");
      ready = true;
      clearTimeout(timer);
      wire(stage, {
        resize: (width, height) => post({ type: "resize", width, height }),
        pointer: (x, y) => post({ type: "pointer", x, y }),
        scroll: (progress) => post({ type: "scroll", progress }),
        active: (on) => post({ type: "active", on }),
      });
      resolve();
    };
    worker.onerror = () => fail("worker script error");
    timer = window.setTimeout(() => fail("no answer in time"), timeoutMs);

    try {
      const offscreen = canvas.transferControlToOffscreen();
      post(
        {
          type: "init",
          canvas: offscreen,
          width: stage.clientWidth,
          height: stage.clientHeight,
          dpr: dprFor(),
          reduced: reducedMotion(),
        },
        [offscreen],
      );
    } catch (err) {
      fail(String(err));
    }
  });
}

export async function mountOnMain(canvas: HTMLCanvasElement, stage: HTMLElement, onContext: OnContext): Promise<void> {
  const { createPrismScene } = await import("./prism-scene");
  const scene = await createPrismScene(canvas, {
    width: stage.clientWidth,
    height: stage.clientHeight,
    dpr: dprFor(),
    reduced: reducedMotion(),
    cooperative: true,
    onContext,
  });
  wire(stage, scene);
}
