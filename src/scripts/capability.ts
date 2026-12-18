/** Real, fast WebGL only: no software renderer, no data-saver. */
export function canRunPrism() {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (conn?.saveData) return false;
  // Single-core only: some phones (iPhones among them) report a low, rounded count.
  if ((navigator.hardwareConcurrency ?? 4) < 2) return false;
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2", { failIfMajorPerformanceCaveat: true });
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
 * Some browsers have OffscreenCanvas but cannot draw WebGL on it (Safari on
 * iOS 16, which older iPhones cannot leave). Ask before handing the canvas over:
 * once transferred, it can never be drawn on from the page again.
 */
export function canDrawOffscreen() {
  try {
    const gl = new OffscreenCanvas(1, 1).getContext("webgl2");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}
