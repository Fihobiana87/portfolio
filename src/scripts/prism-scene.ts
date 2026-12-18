// The hero's signature: a glass prism that three light beams pass through
// (marketing, commerce, AI). Real refraction, no texture or model files.
//
// This module touches no DOM, so it runs the same in a Web Worker (on an
// OffscreenCanvas, off the main thread) and on the page as a fallback.
import {
  ACESFilmicToneMapping,
  CanvasTexture,
  Color,
  ExtrudeGeometry,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  Shape,
  SRGBColorSpace,
  type Texture,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const BEAMS = ["#7c4dff", "#b9a4ff", "#f1ecff"];
const OUT_BEAM = "#d6c9ff";
const INK = "#0b0a12";

type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;

function makeCanvas(w: number, h: number): AnyCanvas {
  if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(w, h);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

/**
 * Ink background, a faint violet glow, three incoming beams converging on the
 * prism's left face and one wider beam leaving on the right. Drawn in world
 * units (1 unit = PX pixels), centred on the prism.
 */
function backdropTexture(bw: number, bh: number) {
  const PX = 48;
  const c = makeCanvas(bw * PX, bh * PX);
  const ctx = c.getContext("2d") as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
  const X = (u: number) => (u + bw / 2) * PX;
  const Y = (v: number) => (bh / 2 - v) * PX;

  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, c.width, c.height);

  const glow = ctx.createRadialGradient(X(0), Y(0), 0, X(0), Y(0), 4.5 * PX);
  glow.addColorStop(0, "rgba(124, 77, 255, 0.16)");
  glow.addColorStop(1, "rgba(124, 77, 255, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, c.width, c.height);

  const beam = (x0: number, y0: number, x1: number, y1: number, color: string, width: number, fadeAtStart: boolean) => {
    for (const [w, alpha, blur] of [
      [width * 3.2, 0.18, 22],
      [width, 0.9, 8],
      [width * 0.3, 1, 0],
    ] as const) {
      const g = ctx.createLinearGradient(X(x0), Y(y0), X(x1), Y(y1));
      const col = new Color(color);
      const rgba = (a: number) => `rgba(${(col.r * 255) | 0}, ${(col.g * 255) | 0}, ${(col.b * 255) | 0}, ${a})`;
      if (fadeAtStart) {
        g.addColorStop(0, rgba(0));
        g.addColorStop(0.7, rgba(alpha));
        g.addColorStop(1, rgba(alpha));
      } else {
        // Leaves the glass: no hard end inside the prism, long falloff outside.
        g.addColorStop(0, rgba(0));
        g.addColorStop(0.1, rgba(alpha));
        g.addColorStop(0.35, rgba(alpha));
        g.addColorStop(1, rgba(0));
      }
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = g;
      ctx.lineWidth = w * PX;
      ctx.lineCap = "butt";
      ctx.shadowColor = rgba(alpha);
      ctx.shadowBlur = blur;
      ctx.beginPath();
      ctx.moveTo(X(x0), Y(y0));
      ctx.lineTo(X(x1), Y(y1));
      ctx.stroke();
      ctx.restore();
    }
  };

  // In: marketing, commerce, AI. They meet at the prism's left face.
  BEAMS.forEach((color, i) => {
    const y = (1 - i) * 0.6;
    beam(-5.2, y * 3, -0.3, y * 0.08, color, 0.05, true);
  });
  // Out: one beam, wider and lighter.
  beam(0, 0, 8.5, -0.2, OUT_BEAM, 0.11, false);

  const tex = new CanvasTexture(c as OffscreenCanvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function prismGeometry() {
  // Equilateral triangle with rounded corners, extruded with a bevel.
  const r = 1.25;
  const k = 0.16; // corner rounding
  const pts = [0, 1, 2].map((i) => {
    const a = Math.PI / 2 + (i * 2 * Math.PI) / 3;
    return [Math.cos(a) * r, Math.sin(a) * r] as const;
  });
  const shape = new Shape();
  for (let i = 0; i < 3; i++) {
    const [px, py] = pts[i];
    const [nx, ny] = pts[(i + 1) % 3];
    const [qx, qy] = pts[(i + 2) % 3];
    const start = [px + (qx - px) * k, py + (qy - py) * k];
    const end = [px + (nx - px) * k, py + (ny - py) * k];
    if (i === 0) shape.moveTo(start[0], start[1]);
    else shape.lineTo(start[0], start[1]);
    shape.quadraticCurveTo(px, py, end[0], end[1]);
  }
  shape.closePath();
  const geo = new ExtrudeGeometry(shape, {
    depth: 1.1,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.09,
    bevelSegments: 8,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

/**
 * The backdrop with living light. One texture read and a few multiplies per
 * pixel, no post-processing:
 * - packets of brighter light flow along the beams, into the prism and out;
 * - the exit beam swings and brightens with the prism's angle, the way a real
 *   refracted ray follows the glass.
 * Only the light painted above the ink is boosted, so the background never moves.
 */
function beamMaterial(map: Texture, width: number, pulse: boolean) {
  return new ShaderMaterial({
    uniforms: {
      map: { value: map },
      uInk: { value: new Color(INK) },
      uTime: { value: 0 },
      uTurn: { value: 0 },
      uExit: { value: 1 },
      uPulse: { value: pulse ? 1 : 0 },
      uWidth: { value: width },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D map;
      uniform vec3 uInk;
      uniform float uTime, uTurn, uExit, uPulse, uWidth;
      varying vec2 vUv;
      void main() {
        float x = (vUv.x - 0.5) * uWidth; // world units, 0 at the prism
        float out_ = step(0.0, x);
        vec2 uv = vUv;
        uv.y += out_ * x * uTurn;          // exit ray follows the glass
        vec3 light = max(texture2D(map, uv).rgb - uInk, 0.0);
        // Packets travel left to right: into the prism, then out of it.
        float packet = smoothstep(0.55, 1.0, sin(x * 1.6 - uTime * 2.4));
        float gain = (1.0 + 0.45 * packet * uPulse) * mix(1.0, uExit, out_);
        gl_FragColor = vec4(uInk + light * gain, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

/** Give the thread back between setup steps (matters only on the main thread). */
export const yieldToMain = () =>
  new Promise<void>((resolve) => {
    const s = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
    if (s?.yield) s.yield().then(resolve);
    else setTimeout(resolve, 0);
  });

const raf: (cb: FrameRequestCallback) => number =
  typeof requestAnimationFrame === "function"
    ? (cb) => requestAnimationFrame(cb)
    : (cb) => setTimeout(() => cb(performance.now()), 16) as unknown as number;
const caf: (id: number) => void =
  typeof cancelAnimationFrame === "function" ? (id) => cancelAnimationFrame(id) : (id) => clearTimeout(id);

export type SceneOptions = {
  width: number;
  height: number;
  dpr: number;
  reduced: boolean;
  /** Yield between setup steps (main-thread fallback only). */
  cooperative: boolean;
  /** Told when the GPU drops the context (phones do, in the background) and when it is back. */
  onContext?: (ok: boolean) => void;
};

export type PrismScene = {
  resize: (width: number, height: number) => void;
  /** Mouse position, -1..1 on both axes. */
  pointer: (x: number, y: number) => void;
  /** Hero scroll progress, 0..1. */
  scroll: (progress: number) => void;
  /** Run the loop only while the hero is on screen and the tab is shown. */
  active: (on: boolean) => void;
  dispose: () => void;
};

export async function createPrismScene(canvas: AnyCanvas, opts: SceneOptions): Promise<PrismScene> {
  const pause = opts.cooperative ? yieldToMain : () => Promise.resolve();
  const { reduced } = opts;

  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(opts.dpr);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  scene.background = new Color(INK);
  await pause();
  const pmrem = new PMREMGenerator(renderer);
  let envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.45;

  await pause();
  const camera = new PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0, 9);

  const rig = new Group();
  scene.add(rig);

  // The beams are painted into an opaque backdrop behind the prism. Opaque
  // matters: three.js only refracts opaque objects through transmissive glass,
  // so this is what lets the prism visibly bend the light.
  const BW = 24;
  const BH = 14;
  const backdropTex = backdropTexture(BW, BH);
  const backdropMat = beamMaterial(backdropTex, BW, !reduced);
  const beams = backdropMat.uniforms;
  const backdrop = new Mesh(new PlaneGeometry(BW, BH), backdropMat);
  backdrop.position.z = -1.6;
  rig.add(backdrop);

  renderer.initTexture(backdropTex);
  await pause();

  const glass = new MeshPhysicalMaterial({
    color: new Color("#f3efff"),
    transmission: 1,
    thickness: 1.1,
    roughness: 0.015,
    ior: 1.52,
    dispersion: 5,
    attenuationColor: new Color("#7c5cff"),
    attenuationDistance: 12,
    clearcoat: 0.5,
    clearcoatRoughness: 0.05,
    iridescence: 0.12,
    iridescenceIOR: 1.3,
    specularIntensity: 0.9,
  });
  const prism = new Mesh(prismGeometry(), glass);
  rig.add(prism);

  // ------------------------------------------------------------ sizing
  const resize = (w: number, h: number) => {
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const halfH = Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    const halfW = halfH * camera.aspect;
    // Keep the prism comfortably inside the frame on narrow stages.
    rig.scale.setScalar(Math.min(0.82, halfW / 3.1, halfH / 2.5));
  };
  resize(opts.width, opts.height);

  // ------------------------------------------------------------ frame
  const input = { x: 0, y: 0, tx: 0, ty: 0, scroll: 0 };
  const t0 = performance.now();
  const render = (now: number) => {
    const t = (now - t0) / 1000;
    input.x += (input.tx - input.x) * 0.05;
    input.y += (input.ty - input.y) * 0.05;

    const idle = reduced ? 0 : t;
    prism.rotation.y = Math.sin(idle * 0.22) * 0.55 + input.x * 0.35 + input.scroll * 1.1;
    prism.rotation.x = Math.sin(idle * 0.17) * 0.12 + input.y * 0.2;
    prism.rotation.z = input.scroll * 0.35;
    rig.position.y = input.scroll * 0.9;

    // Square of the cosine: brightest when the face meets the light head on.
    const turn = prism.rotation.y;
    beams.uTime.value = t;
    beams.uTurn.value = MathUtils.clamp(turn, -1.2, 1.2) * 0.006;
    beams.uExit.value = 0.78 + 0.32 * Math.cos(turn) ** 2;

    renderer.render(scene, camera);
  };

  // ------------------------------------------------------------ loop
  let frame = 0;
  let on = false;
  const loop = (now: number) => {
    render(now);
    frame = raf(loop);
  };
  const play = () => {
    if (!frame && !reduced && on && !lost) frame = raf(loop);
  };
  const stop = () => {
    caf(frame);
    frame = 0;
  };

  await pause();
  await renderer.compileAsync(scene, camera);
  await pause();
  render(performance.now());

  // Phones drop the WebGL context when memory runs short or the app goes to
  // the background. three.js restores its own state; the environment map is
  // a render target, so it has to be drawn again.
  let lost = false;
  canvas.addEventListener("webglcontextlost", () => {
    lost = true;
    stop();
    opts.onContext?.(false);
  });
  canvas.addEventListener("webglcontextrestored", () => {
    lost = false;
    envRT.dispose();
    envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    render(performance.now());
    play();
    opts.onContext?.(true);
  });

  return {
    resize(w, h) {
      resize(w, h);
      if (reduced || !frame) render(performance.now());
    },
    pointer(x, y) {
      input.tx = x;
      input.ty = y;
    },
    scroll(p) {
      input.scroll = p;
      if (reduced) render(performance.now());
    },
    active(next) {
      on = next;
      if (on) play();
      else stop();
    },
    dispose() {
      stop();
      scene.traverse((o) => {
        if (o instanceof Mesh) {
          o.geometry.dispose();
          (o.material as MeshBasicMaterial).dispose();
        }
      });
      backdropTex.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
