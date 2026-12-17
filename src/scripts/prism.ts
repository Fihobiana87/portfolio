// The hero's signature: a glass prism that three light beams pass through
// (marketing, commerce, AI). Real refraction, no texture or model files.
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
  Shape,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const BEAMS = ["#7c4dff", "#b9a4ff", "#f1ecff"];
const OUT_BEAM = "#d6c9ff";

const INK = "#0b0a12";

/**
 * Ink background, a faint violet glow, three incoming beams converging on the
 * prism's left face and one wider beam leaving on the right. Drawn in world
 * units (1 unit = PX pixels), centred on the prism.
 */
function backdropTexture(bw: number, bh: number) {
  const PX = 48;
  const c = document.createElement("canvas");
  c.width = bw * PX;
  c.height = bh * PX;
  const ctx = c.getContext("2d")!;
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

  const tex = new CanvasTexture(c);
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

export type PrismHandle = { dispose: () => void };

/** Give the main thread back between setup steps so input stays responsive. */
const yieldToMain = () =>
  new Promise<void>((resolve) => {
    const s = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
    if (s?.yield) s.yield().then(resolve);
    else setTimeout(resolve, 0);
  });

export async function mountPrism(canvas: HTMLCanvasElement, stage: HTMLElement): Promise<PrismHandle> {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = matchMedia("(max-width: 900px)").matches;

  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  scene.background = new Color(INK);
  await yieldToMain();
  const pmrem = new PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.45;

  await yieldToMain();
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
  const backdropMat = new MeshBasicMaterial({ map: backdropTex, toneMapped: false });
  const backdrop = new Mesh(new PlaneGeometry(BW, BH), backdropMat);
  backdrop.position.z = -1.6;
  rig.add(backdrop);

  renderer.initTexture(backdropTex);
  await yieldToMain();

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
  let halfW = 2.4;
  const resize = () => {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const halfH = Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    halfW = halfH * camera.aspect;
    // Keep the prism comfortably inside the frame on narrow stages.
    rig.scale.setScalar(Math.min(0.82, halfW / 3.1, halfH / 2.5));
  };
  resize();

  // ------------------------------------------------------------ input
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    pointer.tx = (e.clientX / innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / innerHeight) * 2 - 1;
  };
  let scroll = 0;
  const onScroll = () => {
    scroll = MathUtils.clamp(scrollY / (innerHeight * 0.9), 0, 1);
    if (reduced) render(performance.now());
  };

  // ------------------------------------------------------------ frame
  const start = performance.now();
  const render = (now: number) => {
    const t = (now - start) / 1000;
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;

    const idle = reduced ? 0 : t;
    prism.rotation.y = Math.sin(idle * 0.22) * 0.55 + pointer.x * 0.35 + scroll * 1.1;
    prism.rotation.x = Math.sin(idle * 0.17) * 0.12 + pointer.y * 0.2;
    prism.rotation.z = scroll * 0.35;
    rig.position.y = scroll * 0.9;

    renderer.render(scene, camera);
  };

  // ------------------------------------------------------------ loop, paused when unseen
  let raf = 0;
  let visible = true;
  const loop = (now: number) => {
    render(now);
    raf = requestAnimationFrame(loop);
  };
  const play = () => {
    if (!raf && !reduced && visible && !document.hidden) raf = requestAnimationFrame(loop);
  };
  const pause = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) play();
    else pause();
  });
  io.observe(stage);

  const onVisibility = () => (document.hidden ? pause() : play());
  const ro = new ResizeObserver(() => {
    resize();
    if (reduced || !raf) render(performance.now());
  });
  ro.observe(stage);

  addEventListener("pointermove", onPointer, { passive: true });
  addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  onScroll();

  // Compile shaders off the main thread where supported, then show.
  await yieldToMain();
  await renderer.compileAsync(scene, camera);
  await yieldToMain();
  render(performance.now());
  requestAnimationFrame(() => stage.classList.add("is-live"));
  play();

  return {
    dispose() {
      pause();
      io.disconnect();
      ro.disconnect();
      removeEventListener("pointermove", onPointer);
      removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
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
