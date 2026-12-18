/// <reference lib="webworker" />
// Renders the hero prism on an OffscreenCanvas, so building the scene and
// compiling its shaders never block the page's main thread.
import { createPrismScene, type PrismScene } from "./prism-scene";

export type ToWorker =
  | { type: "init"; canvas: OffscreenCanvas; width: number; height: number; dpr: number; reduced: boolean }
  | { type: "resize"; width: number; height: number }
  | { type: "pointer"; x: number; y: number }
  | { type: "scroll"; progress: number }
  | { type: "active"; on: boolean };

export type FromWorker = { type: "ready" } | { type: "error" } | { type: "context"; ok: boolean };

let scene: PrismScene | null = null;
// Messages that arrive while the scene is still being built are replayed after.
const pending: ToWorker[] = [];

const apply = (m: ToWorker) => {
  if (!scene) return void pending.push(m);
  if (m.type === "resize") scene.resize(m.width, m.height);
  else if (m.type === "pointer") scene.pointer(m.x, m.y);
  else if (m.type === "scroll") scene.scroll(m.progress);
  else if (m.type === "active") scene.active(m.on);
};

self.onmessage = async (e: MessageEvent<ToWorker>) => {
  const m = e.data;
  if (m.type !== "init") return apply(m);
  try {
    scene = await createPrismScene(m.canvas, {
      ...m,
      cooperative: false,
      onContext: (ok) => (self as unknown as Worker).postMessage({ type: "context", ok } satisfies FromWorker),
    });
    pending.splice(0).forEach(apply);
    (self as unknown as Worker).postMessage({ type: "ready" } satisfies FromWorker);
  } catch {
    (self as unknown as Worker).postMessage({ type: "error" } satisfies FromWorker);
  }
};
