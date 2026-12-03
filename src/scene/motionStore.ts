/**
 * Render-free shared motion state. Lenis writes scroll velocity here on every
 * scroll tick; WebGL components read it inside useFrame without causing React
 * re-renders.
 */

/** Raw Lenis velocity (px/frame) that maps to full intensity 1.0. */
const VELOCITY_FULL_SCALE = 60;

const state = {
  scrollVelocity: 0,
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function setScrollVelocity(rawVelocity: number): void {
  if (!Number.isFinite(rawVelocity)) return;
  state.scrollVelocity = clamp(rawVelocity / VELOCITY_FULL_SCALE, -1, 1);
}

/** Smoothed velocity in [-1, 1]. */
export function getScrollVelocity(): number {
  return state.scrollVelocity;
}

/** Exponential decay toward rest; call once per frame with frame delta (s). */
export function decayScrollVelocity(delta: number): void {
  const dt = Number.isFinite(delta) ? clamp(delta, 0, 0.1) : 0;
  state.scrollVelocity *= Math.exp(-5 * dt);
  if (Math.abs(state.scrollVelocity) < 1e-4) state.scrollVelocity = 0;
}

export function resetMotionStore(): void {
  state.scrollVelocity = 0;
}
