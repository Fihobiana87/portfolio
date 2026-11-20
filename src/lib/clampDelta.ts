/**
 * Caps the per-frame delta used for animation. R3F's useFrame delta is the
 * real elapsed time since the last frame — after a GPU/CPU hitch (texture
 * upload, GC pause, tab briefly losing focus) that can be a full second or
 * more. Feeding a huge delta into an exponential damp (or any `+= delta *
 * speed`) makes the animation jump almost instantly to its target in that
 * one frame instead of easing — visually a glitch/snap — then resume
 * smoothly. Clamping keeps every stretch of real time appearing as a
 * bounded step, spreading the catch-up over subsequent frames instead.
 */
export const MAX_DELTA = 1 / 24;

export function clampDelta(delta: number): number {
  return Math.min(delta, MAX_DELTA);
}
