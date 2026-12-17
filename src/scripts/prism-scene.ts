// The hero's signature: a glass prism that three light beams pass through
// (marketing, commerce, AI). Real refraction, no texture or model files.
//
// Light is treated like light: the beams are bright enough to bloom, pulses of
// energy travel along them, dust drifts in the haze around them, the exit beam
// fans out in a violet spectrum, and two coloured lights at the entry and exit
// points make highlights slide along the glass as it turns.
//
// This module touches no DOM, so it runs the same in a Web Worker (on an
// OffscreenCanvas, off the main thread) and on the page as a fallback.
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  CanvasTexture,
  Color,
  ExtrudeGeometry,
  Group,
  MathUtils,
  Mesh,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Scene,
  ShaderMaterial,
  Shape,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  type Texture,
  Vector2,
  WebGLRenderTarget,
  HalfFloatType,
  UnsignedByteType,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const BEAMS = ["#7c4dff", "#b9a4ff", "#f1ecff"];
const OUT_BEAM = "#d6c9ff";
// The exit beam splits like real dispersion, kept inside the violet palette.
const SPECTRUM = ["#4b22d9", "#7c4dff", "#a58bff", "#d6c9ff", "#f4d9ff"];
const INK = "#0b0a12";

type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;
type Ctx2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

function makeCanvas(w: number, h: number): AnyCanvas {
  if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(w, h);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

const rgbaOf = (color: string) => {
  const col = new Color(color);
  return (a: number) => `rgba(${(col.r * 255) | 0}, ${(col.g * 255) | 0}, ${(col.b * 255) | 0}, ${a})`;
};

/**
 * Ink background, a faint violet glow, three incoming beams converging on the
 * prism's left face, one beam leaving on the right with its spectrum fan.
 * Drawn in world units (1 unit = PX pixels), centred on the prism.
 */
function backdropTexture(bw: number, bh: number) {
  const PX = 64;
  const c = makeCanvas(bw * PX, bh * PX);
  const ctx = c.getContext("2d") as Ctx2D;
  const X = (u: number) => (u + bw / 2) * PX;
  const Y = (v: number) => (bh / 2 - v) * PX;

  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, c.width, c.height);

  const glow = ctx.createRadialGradient(X(0), Y(0), 0, X(0), Y(0), 4.5 * PX);
  glow.addColorStop(0, "rgba(124, 77, 255, 0.16)");
  glow.addColorStop(1, "rgba(124, 77, 255, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, c.width, c.height);

  const beam = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    color: string,
    width: number,
    mode: "in" | "out" | "fan",
    gain = 1,
  ) => {
    const rgba = rgbaOf(color);
    for (const [w, alpha, blur] of [
      [width * 3.2, 0.18, 22],
      [width, 0.9, 8],
      [width * 0.3, 1, 0],
    ] as const) {
      const a = alpha * gain;
      const g = ctx.createLinearGradient(X(x0), Y(y0), X(x1), Y(y1));
      if (mode === "in") {
        // Eases off just before the glass so the three beams do not pile up
        // into one hot spot where they meet.
        g.addColorStop(0, rgba(0));
        g.addColorStop(0.7, rgba(a));
        g.addColorStop(0.9, rgba(a * 0.75));
        g.addColorStop(1, rgba(a * 0.3));
      } else if (mode === "out") {
        // Leaves the glass: no hard end inside the prism, long falloff outside.
        g.addColorStop(0, rgba(0));
        g.addColorStop(0.08, rgba(a * 0.25));
        g.addColorStop(0.2, rgba(a));
        g.addColorStop(0.4, rgba(a));
        g.addColorStop(1, rgba(0));
      } else {
        g.addColorStop(0, rgba(0));
        g.addColorStop(0.22, rgba(a));
        g.addColorStop(0.55, rgba(a * 0.6));
        g.addColorStop(1, rgba(0));
      }
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = g;
      ctx.lineWidth = w * PX;
      ctx.lineCap = "butt";
      ctx.shadowColor = rgba(a);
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
    beam(-5.2, y * 3, -0.3, y * 0.08, color, 0.05, "in");
  });
  // Out: one beam, wider and lighter, then its spectrum spreading downwards.
  beam(0, 0, 8.5, -0.2, OUT_BEAM, 0.11, "out");
  SPECTRUM.forEach((color, i) => {
    const spread = -0.55 - i * 0.32;
    beam(0.25, -0.02, 8.2, spread, color, 0.035, "fan", 0.55);
  });

  const tex = new CanvasTexture(c as OffscreenCanvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** A soft star of light for the points where the beams touch the glass. */
function flareTexture() {
  const S = 256;
  const c = makeCanvas(S, S);
  const ctx = c.getContext("2d") as Ctx2D;
  const m = S / 2;
  const core = ctx.createRadialGradient(m, m, 0, m, m, m);
  core.addColorStop(0, "rgba(236, 228, 255, 0.8)");
  core.addColorStop(0.08, "rgba(200, 182, 255, 0.5)");
  core.addColorStop(0.3, "rgba(150, 110, 255, 0.22)");
  core.addColorStop(1, "rgba(124, 77, 255, 0)");
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, S, S);
  // Thin anamorphic streak, as a lens sees a point of light.
  ctx.globalCompositeOperation = "lighter";
  const streak = ctx.createLinearGradient(0, m, S, m);
  streak.addColorStop(0, "rgba(185, 164, 255, 0)");
  streak.addColorStop(0.5, "rgba(235, 228, 255, 0.7)");
  streak.addColorStop(1, "rgba(185, 164, 255, 0)");
  ctx.fillStyle = streak;
  ctx.fillRect(0, m - 1.5, S, 3);
  const tex = new CanvasTexture(c as OffscreenCanvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

/**
 * The backdrop stays opaque (three.js only refracts opaque objects through
 * transmissive glass), but it is alive: energy pulses run along the beams
 * and lit dust drifts in the haze around them.
 */
function backdropMaterial(map: Texture) {
  return new ShaderMaterial({
    uniforms: {
      map: { value: map },
      time: { value: 0 },
      motion: { value: 1 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D map;
      uniform float time;
      uniform float motion;
      varying vec2 vUv;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
        return v;
      }

      void main() {
        vec3 ink = vec3(0.0036, 0.0030, 0.0062);
        vec3 base = texture2D(map, vUv).rgb;
        // Wide, soft version of the beams from a blurrier mip level.
        vec3 halo = texture2D(map, vUv, 4.5).rgb;
        float lit = clamp(dot(max(base - ink, 0.0), vec3(0.3, 0.4, 0.3)) * 3.0, 0.0, 1.0);
        float aura = clamp(dot(max(halo - ink, 0.0), vec3(0.3, 0.4, 0.3)) * 6.0, 0.0, 1.0);
        float t = time * motion;

        // Pulses travelling along the beams: inbound to the right of the
        // centre line converge, outbound leave to the right.
        float x = vUv.x;
        float pulse = pow(0.5 + 0.5 * sin(x * 58.0 - t * 2.4), 6.0);
        pulse += 0.6 * pow(0.5 + 0.5 * sin(x * 23.0 - t * 1.3 + 1.7), 10.0);

        // Slow breathing of the whole light, never a flicker.
        float breathe = 0.92 + 0.08 * sin(t * 0.7);

        // Haze: drifting noise, only where there is light.
        vec2 p = vUv * vec2(24.0, 14.0);
        float dust = fbm(p * 1.4 + vec2(t * 0.05, -t * 0.025));

        // Motes: sparse round specks of dust catching the light, twinkling.
        vec2 g = p * 5.0 + vec2(t * 0.12, t * 0.04);
        vec2 id = floor(g);
        vec2 f = fract(g) - vec2(hash(id), hash(id + 7.31));
        float mote = smoothstep(0.07, 0.0, length(f)) * step(0.94, hash(id + 3.17));
        mote *= 0.35 + 0.65 * (0.5 + 0.5 * sin(t * 1.1 + hash(id + 1.9) * 6.283));

        float near = aura * aura;
        vec3 col = base * breathe;
        col += base * lit * pulse * 0.7;
        col += halo * near * (0.3 + 0.7 * dust) * 0.28;
        col += vec3(0.82, 0.76, 1.0) * mote * near * 0.4;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    toneMapped: false,
  });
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
  /** Phone-sized stage: lighter bloom and antialiasing. */
  small: boolean;
  /** Yield between setup steps (main-thread fallback only). */
  cooperative: boolean;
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
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.45;

  await pause();
  const camera = new PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0, 9);

  const rig = new Group();
  scene.add(rig);

  const BW = 24;
  const BH = 14;
  const backdropTex = backdropTexture(BW, BH);
  const backdropMat = backdropMaterial(backdropTex);
  backdropMat.uniforms.motion.value = reduced ? 0 : 1;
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

  // Coloured lights where the beams enter and leave: their highlights slide
  // along the bevels as the prism turns, the way a real prism catches light.
  const entryLight = new PointLight("#8a5cff", 4, 5, 1.8);
  entryLight.position.set(-1.6, 0.05, 0.15);
  const exitLight = new PointLight("#e3d9ff", 2.5, 5, 1.8);
  // Beside and slightly behind the glass: it lights the bevels without
  // mirroring back to the viewer as a hot spot.
  exitLight.position.set(1.75, -0.1, -0.35);
  const rimLight = new PointLight("#b9a4ff", 1.4, 7, 2);
  rimLight.position.set(0.2, 2.2, -0.6);
  rig.add(entryLight, exitLight, rimLight);

  // A soft point of light where the beams meet the glass.
  const flareTex = flareTexture();
  const flare = (x: number, y: number, size: number) => {
    const s = new Sprite(
      new SpriteMaterial({ map: flareTex, blending: AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false }),
    );
    s.position.set(x, y, 0.7);
    s.scale.setScalar(size);
    rig.add(s);
    return s;
  };
  const entryFlare = flare(-0.62, 0.02, 0.4);

  // ------------------------------------------------------------ post: bloom
  // The composer draws into its own buffers, which have no antialiasing
  // unless asked: multisample them so the glass edges stay crisp.
  // Some GPUs cannot draw into half-float buffers, or cap multisampling:
  // ask for what this one supports instead of failing silently.
  const ext = renderer.extensions;
  const halfFloat = ext.has("EXT_color_buffer_half_float") || ext.has("EXT_color_buffer_float");
  const samples = Math.min(opts.small ? 2 : 4, renderer.capabilities.maxSamples || 0);
  const target = new WebGLRenderTarget(1, 1, { type: halfFloat ? HalfFloatType : UnsignedByteType, samples });
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(
    new Vector2(opts.width, opts.height),
    opts.small ? 0.2 : 0.34,
    opts.small ? 0.28 : 0.4,
    opts.small ? 0.86 : 0.8,
  );
  if (halfFloat) composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // ------------------------------------------------------------ sizing
  const resize = (w: number, h: number) => {
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    composer.setPixelRatio(opts.dpr);
    composer.setSize(w, h);
    // On phones the glow is computed at half resolution: it is blurred anyway.
    if (opts.small) bloom.setSize((w * opts.dpr) / 2, (h * opts.dpr) / 2);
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

    backdropMat.uniforms.time.value = t;

    // The light breathes with the beams: slow, out of phase, never a flicker.
    const a = Math.sin(idle * 1.1);
    const b = Math.sin(idle * 0.8 + 1.3);
    entryLight.intensity = 3 + a * 0.8;
    exitLight.intensity = 1.8 + b * 0.5;
    entryLight.position.y = 0.05 + Math.sin(idle * 0.5) * 0.25;
    exitLight.position.y = -0.1 + Math.cos(idle * 0.45) * 0.3;
    entryFlare.scale.setScalar(0.4 + a * 0.04);
    entryFlare.material.opacity = 0.3 + a * 0.08;

    composer.render();
  };

  // ------------------------------------------------------------ loop
  let frame = 0;
  let on = false;
  const loop = (now: number) => {
    render(now);
    frame = raf(loop);
  };
  const play = () => {
    if (!frame && !reduced && on) frame = raf(loop);
  };
  const stop = () => {
    caf(frame);
    frame = 0;
  };

  await pause();
  await renderer.compileAsync(scene, camera);
  await pause();
  render(performance.now());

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
        if (o instanceof Mesh || o instanceof Sprite) {
          if (o instanceof Mesh) o.geometry.dispose();
          (o.material as { dispose: () => void }).dispose();
        }
      });
      backdropTex.dispose();
      flareTex.dispose();
      envRT.dispose();
      pmrem.dispose();
      composer.dispose();
      target.dispose();
      renderer.dispose();
    },
  };
}
