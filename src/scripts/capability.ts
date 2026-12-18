/** The visitor has not asked to save data. Costs nothing, so it is asked first. */
export const wantsPrism = () =>
  !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData &&
  // Single-core only: some phones (iPhones among them) report a low, rounded count.
  (navigator.hardwareConcurrency ?? 4) >= 2;

/**
 * Real, fast WebGL on this canvas: no software renderer.
 * Self-contained on purpose: its source is also sent to a worker, below.
 */
export function hasFastWebGL(canvas: HTMLCanvasElement | OffscreenCanvas): boolean {
  try {
    const gl = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) as WebGL2RenderingContext | null;
    if (!gl) return false;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|software/i.test(name);
  } catch {
    return false;
  }
}

/**
 * Can a worker draw the prism? Asked from a worker, because creating a WebGL
 * context waits for the GPU, and on the page that wait freezes everything.
 * False on Safari for iOS 16, which has OffscreenCanvas but no WebGL on it.
 */
export function canDrawOffMain(timeoutMs = 8000): Promise<boolean> {
  if (
    typeof Worker === "undefined" ||
    typeof OffscreenCanvas === "undefined" ||
    !("transferControlToOffscreen" in HTMLCanvasElement.prototype)
  ) {
    return Promise.resolve(false);
  }
  return new Promise((resolve) => {
    let url = "";
    let probe: Worker | undefined;
    const done = (ok: boolean) => {
      clearTimeout(timer);
      probe?.terminate();
      URL.revokeObjectURL(url);
      resolve(ok);
    };
    const timer = setTimeout(done, timeoutMs, false);
    try {
      url = URL.createObjectURL(
        new Blob([`postMessage((${hasFastWebGL})(new OffscreenCanvas(1, 1)))`], { type: "text/javascript" }),
      );
      probe = new Worker(url);
      probe.onmessage = (e) => done(e.data === true);
      probe.onerror = () => done(false);
    } catch {
      done(false);
    }
  });
}
