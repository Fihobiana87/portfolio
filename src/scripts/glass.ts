// Lights the page. There is a single light: the pointer, or, on touch screens,
// a lamp whose place depends on the scroll. Every glass block reads its position
// from it, so they all agree.
//
// Moving the light repaints the glass, so it never happens during a scroll: the
// light stays on the glass while the page moves, then glides to its new place.
const root = document.documentElement;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);

// ------------------------------------------------------------ reveal, once
// The observer's first answer says what is already on screen (no forced layout);
// only then does the rest of the page get hidden, waiting to be revealed.
const seen = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) continue;
      e.target.classList.add("is-in");
      seen.unobserve(e.target);
    }
    root.classList.add("js");
  },
  { rootMargin: "0px 0px -8% 0px" },
);
all(".reveal, [data-seen]").forEach((el) => seen.observe(el));

// ------------------------------------------------------------ light
if (!still) {
  const FAR = "-9999px";
  const light = { x: innerWidth * 0.3, y: innerHeight * 0.3 };
  const dark = new WeakSet<HTMLElement>();
  let pointer: { x: number; y: number } | null = null;
  let frame = 0;
  let last = 0;
  let skip = false;
  let scrolling = 0;
  let scrollFrom = scrollY;

  const onScreen = new Set<HTMLElement>();
  const watch = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) onScreen.add(e.target as HTMLElement);
      else onScreen.delete(e.target as HTMLElement);
      e.target.classList.toggle("is-on", e.isIntersecting);
    }
    wake();
  });

  const aim = () => pointer ?? { x: innerWidth * (0.5 + 0.42 * Math.sin(scrollY / 380)), y: innerHeight * 0.36 };

  const draw = (now: number) => {
    frame = 0;
    // Phones repaint the glass every other frame: no visible difference, half the work.
    skip = !mouse && !skip;
    if (skip) return wake();

    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
    last = now;
    const to = aim();
    const ease = 1 - Math.exp(-dt * 11);
    light.x += (to.x - light.x) * ease;
    light.y += (to.y - light.y) * ease;

    // Read everything, then write everything: one layout per frame.
    const vh = innerHeight;
    const reads = [...onScreen].map((el) => ({ el, r: el.getBoundingClientRect() }));
    for (const { el, r } of reads) {
      const { style, dataset } = el;
      if (dataset.swing !== undefined) {
        style.setProperty("--swing", clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1).toFixed(2));
      } else if (dataset.tilt !== undefined) {
        // Mouse: lean towards the pointer when it is over the block.
        // Touch: lean with the block's place on the screen.
        const over =
          pointer && pointer.x > r.left && pointer.x < r.right && pointer.y > r.top && pointer.y < r.bottom;
        let tx = 0;
        let ty = 0;
        if (over) {
          tx = (light.x - r.left) / r.width - 0.5;
          ty = (light.y - r.top) / r.height - 0.5;
        } else if (!mouse) {
          ty = ((r.top + r.height / 2) / vh - 0.5) * -0.8;
        }
        style.setProperty("--tx", clamp(tx, -0.5, 0.5).toFixed(3));
        style.setProperty("--ty", clamp(ty, -0.5, 0.5).toFixed(3));
      } else {
        // Out of reach: switch the block off once, then leave it alone.
        const dx = Math.max(r.left - light.x, light.x - r.right, 0);
        const dy = Math.max(r.top - light.y, light.y - r.bottom, 0);
        const near = dx * dx + dy * dy < 420 * 420;
        if (!near && dark.has(el)) continue;
        if (near) dark.delete(el);
        else dark.add(el);
        style.setProperty("--lx", near ? `${(light.x - r.left).toFixed(0)}px` : FAR);
        style.setProperty("--ly", near ? `${(light.y - r.top).toFixed(0)}px` : FAR);
      }
    }

    if (Math.abs(to.x - light.x) + Math.abs(to.y - light.y) < 0.5) last = 0;
    else wake();
  };
  const wake = () => {
    if (!frame && !scrolling) frame = requestAnimationFrame(draw);
  };

  all(".glass, .btn, [data-tilt], [data-swing]").forEach((el) => watch.observe(el));

  if (mouse) {
    addEventListener(
      "pointermove",
      (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        pointer = { x: e.clientX, y: e.clientY };
        wake();
      },
      { passive: true },
    );
    root.addEventListener("pointerleave", () => {
      pointer = null;
      wake();
    });
  }

  // The timeline beam is the one thing that follows the scroll live: it is a
  // single transform on its own layer, so it costs no painting.
  const track = document.querySelector<HTMLElement>("[data-track]");
  const beam = track?.querySelector<HTMLElement>("[data-beam]");
  let beamFrame = 0;
  const drawBeam = () => {
    beamFrame = 0;
    if (!track || !beam) return;
    const r = track.getBoundingClientRect();
    if (r.bottom > -innerHeight && r.top < innerHeight * 2) {
      beam.style.transform = `scaleY(${clamp((innerHeight * 0.62 - r.top) / r.height, 0, 1).toFixed(4)})`;
    }
  };
  beamFrame = requestAnimationFrame(drawBeam);

  addEventListener(
    "scroll",
    () => {
      if (!scrolling) scrollFrom = scrollY;
      clearTimeout(scrolling);
      scrolling = window.setTimeout(() => {
        scrolling = 0;
        // The light travelled with the page: start from there and glide back.
        light.y -= clamp(scrollY - scrollFrom, -500, 500);
        wake();
      }, 100);
      if (!beamFrame) beamFrame = requestAnimationFrame(drawBeam);
    },
    { passive: true },
  );
  addEventListener("resize", wake, { passive: true });
}
