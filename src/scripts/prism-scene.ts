// The hero's signature: a glass prism that three light beams pass through
// (marketing, commerce, AI). Real refraction, no texture or model files.
//
// This module touches no DOM, so it runs the same in a Web Worker (on an
// OffscreenCanvas, off the main thread) and on the page as a fallback.
import {
  ACESFilmicToneMapping,
  Color,
  ExtrudeGeometry,
  Group,
  MathUtils,
  Mesh,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  Shape,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

const BEAMS = ["#7c4dff", "#b9a4ff", "#f1ecff"];
const INK = "#0b0a12";

type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;

/** Light pulses: speed in world units per second, then length and offset per beam. */
const PULSE_SPEED = 2.7;
const PULSE_GAP = [8.2, 9.7, 11.3];
const PULSE_START = [0.15, 0.5, 0.85];

/** A pulse seen at distance `u` past the prism: sharp front, long tail. Mirrors `comet` in the shader. */
const comet = (q: number) => Math.exp(-q * 7) * MathUtils.smoothstep(q, 0, 0.05);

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
  // Smooth the rounded corners (they showed as facets), keep the real edges.
  return toCreasedNormals(geo, 0.5);
}

/**
 * Ink background and living light, computed per pixel. There is no texture on
 * purpose: Safari on iOS 16 cannot upload an OffscreenCanvas to WebGL, which
 * left the prism alone in the dark.
 *
 * - Three beams (marketing, commerce, AI) meet at the glass. Each carries its
 *   own pulses; a pulse that enters the prism comes out in its own colour.
 * - The exit ray swings with the glass, and its colours spread as it turns.
 * - A slow haze drifts through the glow, so the light looks like it is in air.
 *
 * Coordinates are world units centred on the prism.
 */
function lightMaterial(size: Vector2) {
  return new ShaderMaterial({
    uniforms: {
      uSize: { value: size },
      uInk: { value: new Color(INK) },
      uColors: { value: BEAMS.map((c) => new Color(c)) },
      uGaps: { value: new Vector3(...PULSE_GAP) },
      uPhase: { value: new Vector3() },
      uLive: { value: 1 },
      uTime: { value: 0 },
      uSlope: { value: 0 },
      uSpread: { value: 0 },
      uExit: { value: 1 },
      uHit: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform vec2 uSize;
      varying vec2 vPos;
      void main() {
        vPos = (uv - 0.5) * uSize;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk;
      uniform vec3 uColors[3];
      uniform vec3 uGaps;
      uniform vec3 uPhase;
      uniform float uLive, uTime, uSlope, uSpread, uExit, uHit;
      varying vec2 vPos;

      float comet(float u, float gap, float phase) {
        float q = fract(phase - u / gap);
        return uLive * exp(-q * 7.0) * smoothstep(0.0, 0.05, q);
      }

      // Uneven flow along a ray, so it never looks like a flat stroke.
      float flow(float u, float seed) {
        float a = sin(u * 2.3 - uTime * 3.1 + seed);
        float b = sin(u * 5.1 - uTime * 4.7 + seed * 2.7);
        return 1.0 + uLive * (0.13 * a + 0.09 * b);
      }

      // d: distance to the axis, w: core width, p: pulse strength here.
      vec3 ray(vec3 color, float d, float w, float p, float haze) {
        float wide = w * (1.0 + 0.45 * p);
        float core = exp(-(d * d) / (wide * wide));
        float glow = 0.2 * exp(-d / (w * 2.2)) * (1.0 + 2.2 * p);
        // The wide glow ignores the pulses: lit by them it would sweep the hero as a curtain.
        float air = 0.022 * exp(-(d * d) / (w * w * 130.0)) * haze;
        vec3 hot = mix(color, vec3(1.0), 0.5 * p * core);
        vec3 halo = mix(color, uColors[0], 0.65); // every beam glows violet in the air
        return hot * core * (0.8 + 1.5 * p) + halo * (glow * 1.3 + air * 1.5);
      }

      // In: from a point on the left to the face of the glass.
      vec3 beamIn(vec3 color, float y, float gap, float phase, float seed, float haze) {
        vec2 a = vec2(-5.2, y * 3.0);
        vec2 b = vec2(-0.3, y * 0.08);
        float len = distance(a, b);
        vec2 dir = (b - a) / len;
        vec2 r = vPos - a;
        float s = dot(r, dir);
        float d = abs(r.x * dir.y - r.y * dir.x);
        float fade = smoothstep(0.0, 0.75, s / len) * (1.0 - smoothstep(len - 0.25, len + 0.15, s));
        float u = s - len;
        return ray(color, d, 0.032, comet(u, gap, phase), haze) * fade * flow(u, seed);
      }

      // Out: one strand per beam, fused near the glass, spreading with distance.
      vec3 beamOut(vec3 color, float i, float gap, float phase, float seed, float haze) {
        float x = vPos.x;
        float slope = -0.024 + uSlope + i * uSpread;
        float d = abs(vPos.y - x * slope);
        float fade = smoothstep(0.0, 0.8, x) * (1.0 - smoothstep(2.6, 9.0, x));
        return ray(color, d, 0.034 + 0.003 * x, comet(x, gap, phase), haze) * fade * flow(x, seed);
      }

      void main() {
        float haze = 1.0 + 0.55
          * sin(vPos.x * 1.1 - uTime * 0.35 + 1.6 * sin(vPos.y * 1.3 + uTime * 0.21))
          * sin(vPos.y * 1.9 + uTime * 0.17 + 1.2 * sin(vPos.x * 0.8 - uTime * 0.13));

        vec3 light = vec3(0.0);
        if (vPos.x < 0.2) {
          light += beamIn(uColors[0], 0.6, uGaps.x, uPhase.x, 0.0, haze);
          light += beamIn(uColors[1], 0.0, uGaps.y, uPhase.y, 2.1, haze);
          light += beamIn(uColors[2], -0.6, uGaps.z, uPhase.z, 4.2, haze);
        }
        if (vPos.x > 0.0) {
          light += uExit * (
            beamOut(uColors[0], -1.0, uGaps.x, uPhase.x, 0.0, haze) +
            beamOut(uColors[1], 0.0, uGaps.y, uPhase.y, 2.1, haze) +
            beamOut(uColors[2], 1.0, uGaps.z, uPhase.z, 4.2, haze));
        }

        // The air around the glass, and the glass lit from inside by each pulse.
        float r2 = dot(vPos, vPos);
        light += uColors[0] * (0.028 * exp(-r2 / 5.0) * haze + (0.01 + 0.09 * uHit) * exp(-r2 / 0.5));

        // Soft shoulder: bright spots roll off to white instead of clipping.
        light = 1.0 - exp(-light * 1.35);
        gl_FragColor = vec4(uInk + light, 1.0);
        #include <colorspace_fragment>
        // Half a step of noise hides the banding dark gradients get on 8-bit screens.
        gl_FragColor.rgb += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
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
  /** Mouse or finger position, -1..1 on both axes. */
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

  // The light lives on an opaque backdrop behind the prism. Opaque matters:
  // three.js only refracts opaque objects through transmissive glass, so this
  // is what lets the prism visibly bend the beams.
  const size = new Vector2(24, 14);
  const lightMat = lightMaterial(size);
  const light = lightMat.uniforms;
  light.uLive.value = reduced ? 0 : 1;
  const backdrop = new Mesh(new PlaneGeometry(size.x, size.y), lightMat);
  backdrop.position.z = -1.6;
  rig.add(backdrop);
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
  // Own clock: it stops with the loop, so the prism resumes where it was
  // instead of jumping when the visitor scrolls back or reopens the tab.
  let time = 0;
  let last = 0;
  const render = (now: number) => {
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
    last = now;
    if (!reduced) time += dt;
    // Same easing at 30, 60 or 120 Hz.
    const ease = 1 - Math.exp(-dt * 3.1);
    input.x += (input.tx - input.x) * ease;
    input.y += (input.ty - input.y) * ease;

    prism.rotation.y = Math.sin(time * 0.3) * 0.55 + input.x * 0.4 + input.scroll * 1.1;
    prism.rotation.x = Math.sin(time * 0.23) * 0.12 + input.y * 0.14;
    prism.rotation.z = input.scroll * 0.35;
    rig.position.y = input.scroll * 0.9;

    // The exit ray follows the glass: it swings with both angles, its colours
    // spread as the face turns away, and it is brightest seen head on.
    const turn = MathUtils.clamp(prism.rotation.y, -1.2, 1.2);
    light.uTime.value = time;
    light.uSlope.value = turn * 0.13 - prism.rotation.x * 0.3;
    light.uSpread.value = 0.016 + 0.04 * Math.abs(turn);
    light.uExit.value = 0.7 + 0.35 * Math.cos(turn) ** 2;

    // Where each pulse is, and how much light is inside the glass right now.
    const phase = PULSE_GAP.map((gap, i) => ((time * PULSE_SPEED) / gap + PULSE_START[i]) % 1);
    const hit = reduced ? 0 : phase.reduce((sum, q) => sum + comet(q), 0);
    light.uPhase.value.fromArray(phase);
    light.uHit.value = hit;
    scene.environmentIntensity = 0.45 + 0.08 * hit;

    renderer.render(scene, camera);
  };

  // ------------------------------------------------------------ loop
  let frame = 0;
  let on = false;
  let lost = false;
  let dpr = opts.dpr;
  let slow = 0;
  const loop = (now: number) => {
    // Below 25 fps for a while, trade a little sharpness for smooth light.
    slow = last && now - last > 40 ? slow + 1 : Math.max(0, slow - 2);
    if (slow > 24 && dpr > 1) {
      dpr = Math.max(1, dpr * 0.8);
      slow = 0;
      renderer.setPixelRatio(dpr);
    }
    render(now);
    frame = raf(loop);
  };
  const play = () => {
    if (!frame && !reduced && on && !lost) frame = raf(loop);
  };
  const stop = () => {
    caf(frame);
    frame = 0;
    last = 0;
  };

  // Phones drop the WebGL context when memory runs short or the app goes to
  // the background. three.js restores its own state; the environment map is
  // a render target, so it has to be drawn again.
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

  await pause();
  await renderer.compileAsync(scene, camera);
  await pause();
  render(performance.now());

  return {
    resize(w, h) {
      resize(w, h);
      // Resizing wipes the canvas: draw at once, or it blinks for a frame.
      if (!lost) render(performance.now());
    },
    pointer(x, y) {
      input.tx = x;
      input.ty = y;
    },
    scroll(p) {
      input.scroll = p;
      if (reduced && !lost) render(performance.now());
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
          (o.material as ShaderMaterial | MeshPhysicalMaterial).dispose();
        }
      });
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
