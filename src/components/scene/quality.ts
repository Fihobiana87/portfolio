// Device-adaptive rendering profiles. Browser-only: call from effects.

export type Tier = "high" | "balanced" | "low";

export type QualityProfile = {
  tier: Tier;
  dpr: [number, number];
  stars: number;
  dust: number;
  nebula: boolean;
  planetSegments: number;
  octaves: number;
  orbits: number;
  pointerParallax: boolean;
  antialias: boolean;
};

const PROFILES: Record<Tier, QualityProfile> = {
  high: { tier: "high", dpr: [1, 1.75], stars: 4200, dust: 900, nebula: true, planetSegments: 128, octaves: 6, orbits: 3, pointerParallax: true, antialias: true },
  balanced: { tier: "balanced", dpr: [1, 1.4], stars: 2600, dust: 450, nebula: true, planetSegments: 96, octaves: 5, orbits: 3, pointerParallax: true, antialias: true },
  low: { tier: "low", dpr: [1, 1.25], stars: 1200, dust: 0, nebula: false, planetSegments: 64, octaves: 4, orbits: 2, pointerParallax: false, antialias: false },
};

type NavigatorHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
};

export function detectTier(): Tier {
  const nav = navigator as NavigatorHints;
  const width = window.innerWidth;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 8;
  const saveData = nav.connection?.saveData === true;
  const slowNet = /(^|-)2g$/.test(nav.connection?.effectiveType ?? "");

  if (saveData || slowNet || memory <= 2 || cores <= 2) return "low";
  if (coarse && width < 768) return "low";
  if (!coarse && width >= 1200 && cores >= 8 && memory >= 8) return "high";
  return "balanced";
}

export function profileFor(tier: Tier): QualityProfile {
  return PROFILES[tier];
}

export function downgrade(tier: Tier): Tier {
  return tier === "high" ? "balanced" : "low";
}

/**
 * True only for hardware-accelerated WebGL. `failIfMajorPerformanceCaveat`
 * makes the browser refuse a context when it would fall back to a software
 * rasteriser (no GPU, blocklisted driver): there, a real-time scene would
 * run on the CPU and make the page sluggish, so the CSS poster is kept.
 */
export function hasFastWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const opts = { failIfMajorPerformanceCaveat: true };
    const gl = (canvas.getContext("webgl2", opts) ?? canvas.getContext("webgl", opts)) as WebGLRenderingContext | null;
    if (!gl) return false;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|software|basic render/i.test(renderer);
  } catch {
    return false;
  }
}
