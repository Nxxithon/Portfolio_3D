export interface ButterflySeed {
  baseX: number;
  baseY: number;
  baseZ: number;
  speedY: number;
  driftFreq: number;
  phase: number;
  scale: number;
  flapSpeed: number;
}

export interface ButterflyTransform {
  x: number;
  y: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
}

function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function createButterflySeeds(count: number): ButterflySeed[] {
  const safeCount = Math.max(1, Math.floor(count));
  const list: ButterflySeed[] = [];
  for (let i = 0; i < safeCount; i++) {
    list.push({
      baseX: (hash(i * 3.1) - 0.5) * 6.8,
      baseY: hash(i * 7.3) * 4.6,
      baseZ: -0.5 - hash(i * 5.7) * 9.5,
      speedY: 0.22 + hash(i * 11.9) * 0.36,
      driftFreq: 0.45 + hash(i * 13.7) * 0.65,
      phase: hash(i * 17.3) * Math.PI * 2,
      scale: 0.042 + hash(i * 19.1) * 0.045,
      flapSpeed: 8.5 + hash(i * 23.4) * 5.5,
    });
  }
  return list;
}

/**
 * Computes seamless upward-looping flight coordinates and banking angles
 * for Unseen-style fluttering hall butterflies.
 */
export function evaluateButterflyFlight(
  seed: ButterflySeed,
  timeSeconds: number
): ButterflyTransform {
  const t = Number.isFinite(timeSeconds) ? timeSeconds : 0;
  const minY = 0.25;
  const spanY = 4.8;

  const rawY = (seed.baseY + t * seed.speedY) % spanY;
  const wrappedY = rawY < 0 ? rawY + spanY : rawY;
  const y = minY + wrappedY;

  const swayX = Math.sin(t * seed.driftFreq + seed.phase) * 0.48;
  const swayZ = Math.cos(t * seed.driftFreq * 0.8 + seed.phase) * 0.35;

  const dx = Math.cos(t * seed.driftFreq + seed.phase) * seed.driftFreq * 0.48;
  const rotZ = Math.max(-0.45, Math.min(0.45, -dx * 0.55));
  const rotY = Math.sin(t * 0.35 + seed.phase) * 0.65;

  return {
    x: seed.baseX + swayX,
    y,
    z: seed.baseZ + swayZ,
    rotX: 0.28,
    rotY,
    rotZ,
  };
}
