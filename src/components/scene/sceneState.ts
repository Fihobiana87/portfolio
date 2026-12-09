// Mutable, frame-loop-friendly state shared between the DOM (scroll, pointer)
// and the WebGL scene. Never put this in React state: it changes every frame.

export const sceneState = {
  /** 0 when the hero is fully in view, 1 when it has scrolled out. */
  scroll: 0,
  /** Normalised pointer position, -1..1 on both axes. */
  pointerX: 0,
  pointerY: 0,
};

export const SUN_DIRECTION: [number, number, number] = [-0.72, 0.42, 0.32];
