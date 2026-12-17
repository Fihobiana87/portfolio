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
    if (e.pointerType !== "mouse") return;
    sink.pointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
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
  addEventListener("scroll", scroll, { passive: true });
  document.addEventListener("visibilitychange", sync);
  scroll();
  sync();
}

const isSmall = () => matchMedia("(max-width: 900px)").matches;
// Sharpest image the GPU can comfortably hold: full 2x on desktop, 1.5x on phones.
const dprFor = () => Math.min(devicePixelRatio, isSmall() ? 1.5 : 2);
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Resolves once the first frame is on screen. Rejects if the worker fails, or
 * has not drawn within `timeoutMs`, so the caller can fall back to the page.
 */
export function mountInWorker(canvas: HTMLCanvasElement, stage: HTMLElement, timeoutMs = 4000): Promise<void> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./prism.worker.ts", import.meta.url), { type: "module" });
    const post = (m: ToWorker, transfer: Transferable[] = []) => worker.postMessage(m, transfer);
    let settled = false;
    const fail = (reason: string) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker.terminate();
      console.warn(`[prism] worker unavailable, drawing on the page instead: ${reason}`);
      reject(new Error(reason));
    };
    const timer = setTimeout(() => fail(`no frame after ${timeoutMs} ms`), timeoutMs);

    worker.onmessage = (e: MessageEvent<FromWorker>) => {
      if (e.data.type === "ready") {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        // Input is wired only once the worker has proved it can draw.
        wire(stage, {
          resize: (width, height) => post({ type: "resize", width, height }),
          pointer: (x, y) => post({ type: "pointer", x, y }),
          scroll: (progress) => post({ type: "scroll", progress }),
          active: (on) => post({ type: "active", on }),
        });
        resolve();
      } else fail(e.data.message);
    };
    worker.onerror = (e) => fail(e.message || "worker script error");

    let offscreen: OffscreenCanvas;
    try {
      offscreen = canvas.transferControlToOffscreen();
    } catch (err) {
      return fail(String(err));
    }
    post(
      {
        type: "init",
        canvas: offscreen,
        width: stage.clientWidth,
        height: stage.clientHeight,
        dpr: dprFor(),
        small: isSmall(),
        reduced: reducedMotion(),
      },
      [offscreen],
    );
  });
}

export async function mountOnMain(canvas: HTMLCanvasElement, stage: HTMLElement): Promise<void> {
  const { createPrismScene } = await import("./prism-scene");
  const scene = await createPrismScene(canvas, {
    width: stage.clientWidth,
    height: stage.clientHeight,
    dpr: dprFor(),
    small: isSmall(),
    reduced: reducedMotion(),
    cooperative: true,
  });
  wire(stage, scene);
}
